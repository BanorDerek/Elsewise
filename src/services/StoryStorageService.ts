// src/services/StoryStorageService.ts
//
// The library: which stories exist, which this reader owns, and which are
// saved on the phone.
//
//   - The list of stories comes from the server (GET /catalog) whenever the
//     phone is online, and is remembered so the library still shows offline.
//   - Built-in stories ship inside the app. Everything else is downloaded on
//     request (GET /catalog/:id/content), saved as a file, and from then on
//     plays offline, pictures and music included.
//   - Paid stories are unlocked first, with gems or a store purchase.
//   - When the server has a newer version of a saved story, it updates quietly
//     in the background. Progress carries over.

import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { Dirs, FileSystem } from 'react-native-file-access';
import { Story, StoryMetadata } from '../engine/types';
import { ENGINE_VERSION } from '../engine/version';
import { BUILTIN_BY_ID, BUILTIN_STORIES, builtinMetadata } from '../stories';
import { SHARED_ART } from '../assets/shared';
import RemoteArt from './RemoteArtService';
import UserDataService from './UserDataService';

const CATALOG_KEY = 'elsewise:catalog';
const SAVED_KEY = 'elsewise:stories:saved';
const storiesDir = () => `${Dirs.DocumentDir}/elsewise-stories`;
const storyFile = (id: string) => `${storiesDir()}/${id}.json`;

/** What the server sends for each story in the catalog. */
interface CatalogEntry {
  id: string;
  title: string;
  tagline: string | null;
  synopsis: string | null;
  coverImage: string | null;
  group: 'builtin' | 'free' | 'paid';
  gemPrice: number | null;
  productId: string | null;
  version: number;
  sizeBytes: number;
  chapters: number;
  estimatedPlayTime: number;
  genre: string[];
  matureContent: boolean;
  featured: boolean;
  sortOrder: number;
  continuesFrom: string | null;
  minEngine: number;
  owned: boolean;
}

interface SavedStory {
  version: number;
  savedAt: string;
  size: number;
}

/** What the library should offer for a story right now. */
export type LibraryAction =
  | { kind: 'play' }
  | { kind: 'download'; size: number }
  | { kind: 'unlock'; gemPrice: number | null; productId: string | null }
  | { kind: 'update-app' }
  | { kind: 'offline' };

export interface DownloadState {
  /** 0–1 */
  progress: number;
  stage: 'story' | 'art';
}

export type DownloadResult = { ok: true } | { ok: false; message: string };

type Listener = () => void;

function toMetadata(e: CatalogEntry, saved?: SavedStory): StoryMetadata {
  return {
    id: e.id,
    title: e.title,
    tagline: e.tagline ?? '',
    synopsis: e.synopsis ?? undefined,
    coverImage: e.coverImage ?? '',
    accessType:
      e.group === 'builtin' ? 'base' : e.group === 'free' ? 'free' : 'premium',
    group: e.group,
    owned: e.owned,
    gemPrice: e.gemPrice,
    productId: e.productId,
    offlineCapable: true,
    downloadable: e.group !== 'builtin',
    downloadSize: e.sizeBytes,
    requiresInternetOnPlay: false,
    price: e.gemPrice ?? 0,
    subscriptionTier: 'none',
    version: String(e.version),
    contentVersion: e.version,
    downloadedVersion: saved?.version,
    lastUpdated: '',
    updateType: 'optional',
    chapters: e.chapters,
    estimatedPlayTime: e.estimatedPlayTime,
    genre: e.genre ?? [],
    matureContent: e.matureContent,
    featured: e.featured,
    sortOrder: e.sortOrder,
    isDownloaded: e.group === 'builtin' || !!saved,
  };
}

async function online(): Promise<boolean> {
  try {
    const net = await NetInfo.fetch();
    return !!net.isConnected && net.isInternetReachable !== false;
  } catch {
    return false;
  }
}

export class StoryStorageService {
  private catalog: CatalogEntry[] = [];
  /** True once a story list has come from the server (now or on an earlier launch). */
  private catalogKnown = false;
  private saved: Record<string, SavedStory> = {};
  /** Built-in stories plus every downloaded story, ready to play. */
  private loaded = new Map<string, Story>(BUILTIN_STORIES.map(s => [s.id, s]));
  private downloads = new Map<string, DownloadState>();
  private listeners = new Set<Listener>();
  private initPromise: Promise<void> | null = null;
  private refreshing: Promise<void> | null = null;

  // ── lifecycle ─────────────────────────────────────────────────────────────

  /** Loads what's on the phone, then checks the server without holding up the screen for long. */
  initialize(): Promise<void> {
    this.initPromise ??= (async () => {
      // Auto-Download saves pictures for the stories on this phone (and the parts they share art with).
      RemoteArt.autoDownloadStories = () => [
        ...new Set(
          [...this.loaded.keys()].flatMap(id =>
            [id, SHARED_ART[id]].filter((x): x is string => !!x),
          ),
        ),
      ];
      try {
        const [catalog, saved] = await Promise.all([
          AsyncStorage.getItem(CATALOG_KEY),
          AsyncStorage.getItem(SAVED_KEY),
        ]);
        this.catalog = catalog ? JSON.parse(catalog) : [];
        this.catalogKnown = !!catalog;
        this.saved = saved ? JSON.parse(saved) : {};
      } catch (e) {
        console.warn('[Library] could not read the saved library', e);
      }
      await Promise.all(
        Object.keys(this.saved).map(id => this.loadSavedStory(id)),
      );
      // A quick server check, but never more than a few seconds before the library shows.
      let timer: ReturnType<typeof setTimeout> | undefined;
      await Promise.race([
        this.refresh(),
        new Promise<void>(r => {
          timer = setTimeout(r, 4000);
        }),
      ]);
      clearTimeout(timer);
    })();
    return this.initPromise;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit() {
    for (const l of this.listeners) l();
  }

  /** Fetches the story list. Offline, the last list is kept. Then updates saved stories in the background. */
  refresh(): Promise<void> {
    this.refreshing ??= (async () => {
      try {
        if (!(await online())) return;
        const res = await UserDataService.authedFetch<{
          stories: CatalogEntry[];
        }>('/catalog');
        if (!res.ok || !res.body?.data?.stories) return;
        this.catalog = res.body.data.stories;
        this.catalogKnown = true;
        await AsyncStorage.setItem(CATALOG_KEY, JSON.stringify(this.catalog));
        this.emit();
        void this.updateSavedStories();
      } catch (e) {
        console.warn('[Library] could not refresh the catalog', e);
      } finally {
        this.refreshing = null;
      }
    })();
    return this.refreshing;
  }

  // ── reading the library ───────────────────────────────────────────────────

  /**
   * Every story to show, in library order: the server's list, plus built-in
   * stories and saved stories it doesn't list (a reader keeps what they
   * downloaded, even if it's later taken off the shelf).
   */
  getAllMetadata(): StoryMetadata[] {
    const byId = new Map<string, StoryMetadata>();
    for (const e of this.catalog)
      byId.set(e.id, toMetadata(e, this.saved[e.id]));
    for (const s of BUILTIN_STORIES)
      if (!byId.has(s.id)) byId.set(s.id, builtinMetadata(s));
    // A downloaded story the server no longer lists (you hid it) disappears too.
    // Its file stays, so it comes back without a new download if you show it again.
    // Only before any list has ever arrived do downloads show on their own.
    for (const id of Object.keys(this.saved)) {
      const story = this.loaded.get(id);
      if (!byId.has(id) && story && !this.catalogKnown) {
        byId.set(id, {
          ...builtinMetadata(story),
          accessType: 'free',
          group: 'free',
          featured: false,
          sortOrder: 999,
          downloadedVersion: this.saved[id].version,
        });
      }
    }
    return [...byId.values()].sort(
      (a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title),
    );
  }

  getMetadata(storyId: string): StoryMetadata | undefined {
    return this.getAllMetadata().find(m => m.id === storyId);
  }

  featuredStoryId(): string | null {
    const all = this.getAllMetadata();
    return (all.find(m => m.featured) ?? all[0])?.id ?? null;
  }

  /** A story that's ready to play (built in or downloaded), or null. */
  getLoadedStory(storyId: string): Story | null {
    if (!this.isListed(storyId)) return null;
    return this.loaded.get(storyId) ?? null;
  }

  /** Built in, on the server's list, or downloaded before any list arrived. */
  private isListed(storyId: string): boolean {
    return (
      BUILTIN_STORIES.some(s => s.id === storyId) ||
      !this.catalogKnown ||
      this.catalog.some(e => e.id === storyId)
    );
  }

  /** Same, for callers that already wait: makes sure the library has loaded first. */
  async getStory(storyId: string): Promise<Story | null> {
    await this.initialize();
    return this.getLoadedStory(storyId);
  }

  isBuiltin(storyId: string): boolean {
    return !!BUILTIN_BY_ID[storyId];
  }

  isSaved(storyId: string): boolean {
    return this.isBuiltin(storyId) || !!this.saved[storyId];
  }

  downloadState(storyId: string): DownloadState | null {
    return this.downloads.get(storyId) ?? null;
  }

  savedStoryIds(): string[] {
    return Object.keys(this.saved);
  }

  savedSize(storyId: string): number {
    return this.saved[storyId]?.size ?? 0;
  }

  async action(storyId: string): Promise<LibraryAction> {
    const m = this.getMetadata(storyId);
    if (this.loaded.has(storyId)) return { kind: 'play' };
    const entry = this.catalog.find(e => e.id === storyId);
    if (!m || !entry) return { kind: 'offline' };
    if ((entry.minEngine ?? 1) > ENGINE_VERSION) return { kind: 'update-app' };
    if (m.group === 'paid' && !m.owned)
      return { kind: 'unlock', gemPrice: m.gemPrice, productId: m.productId };
    if (!(await online())) return { kind: 'offline' };
    return { kind: 'download', size: m.downloadSize };
  }

  // ── unlocking ─────────────────────────────────────────────────────────────

  /** Unlock a paid story with gems. The server sets the price and takes the gems. */
  async unlockWithGems(storyId: string): Promise<DownloadResult> {
    if (!(await online()))
      return {
        ok: false,
        message: 'Connect to the internet to unlock this story.',
      };
    const res = await UserDataService.authedFetch<{
      owned: boolean;
      newBalance?: number;
    }>(`/catalog/${storyId}/unlock`, {
      method: 'POST',
      body: '{}',
    });
    if (!res.ok) {
      const message =
        res.body?.error?.message === 'Not enough gems'
          ? "You don't have enough gems yet."
          : res.body?.error?.message ??
            'Could not unlock this story. Try again.';
      return { ok: false, message };
    }
    if (typeof res.body?.data?.newBalance === 'number')
      await UserDataService.setBalanceFromServer(res.body.data.newBalance);
    await this.markOwned(storyId);
    return { ok: true };
  }

  /** After a verified store purchase (or a restored one). */
  async markOwned(storyId: string): Promise<void> {
    this.catalog = this.catalog.map(e =>
      e.id === storyId ? { ...e, owned: true } : e,
    );
    await AsyncStorage.setItem(CATALOG_KEY, JSON.stringify(this.catalog));
    this.emit();
  }

  storyIdForProduct(productId: string): string | null {
    return this.catalog.find(e => e.productId === productId)?.id ?? null;
  }

  paidProductIds(): string[] {
    return this.catalog
      .filter(e => e.group === 'paid' && e.productId)
      .map(e => e.productId!);
  }

  // ── downloading ───────────────────────────────────────────────────────────

  /**
   * Downloads the story and every picture and sound it uses, so it plays
   * offline. Safe to call again: anything already saved is skipped.
   */
  async download(
    storyId: string,
    onProgress?: (s: DownloadState) => void,
  ): Promise<DownloadResult> {
    const set = (s: DownloadState) => {
      this.downloads.set(storyId, s);
      onProgress?.(s);
      this.emit();
    };
    try {
      if (!(await online()))
        return {
          ok: false,
          message: 'Connect to the internet to download this story.',
        };
      set({ progress: 0.02, stage: 'story' });
      const saved = await this.fetchAndSave(storyId);
      if (!saved.ok) return saved;
      set({ progress: 0.15, stage: 'art' });
      // Pictures and music: this story's own, plus the earlier part's if it shares them.
      const artIds = [storyId, SHARED_ART[storyId]].filter(
        (x): x is string => !!x,
      );
      for (const [i, id] of artIds.entries()) {
        await RemoteArt.downloadStory(id, ({ done, total }) => {
          const share = total ? done / total : 1;
          set({
            progress: 0.15 + 0.85 * ((i + share) / artIds.length),
            stage: 'art',
          });
        });
      }
      return { ok: true };
    } catch (e) {
      console.warn('[Library] download failed', e);
      return {
        ok: false,
        message: 'The download stopped. Check your connection and try again.',
      };
    } finally {
      this.downloads.delete(storyId);
      this.emit();
    }
  }

  /** Gets the newest version of the story text and saves it. */
  private async fetchAndSave(storyId: string): Promise<DownloadResult> {
    const res = await UserDataService.authedFetch<{
      version: number;
      story: Story;
    }>(`/catalog/${storyId}/content`);
    if (!res.ok || !res.body?.data?.story) {
      if (res.status === 403)
        return { ok: false, message: 'Unlock this story first.' };
      return {
        ok: false,
        message:
          res.body?.error?.message ??
          'Could not download this story. Try again.',
      };
    }
    const { version, story } = res.body.data;
    if ((story.engine ?? 1) > ENGINE_VERSION)
      return { ok: false, message: 'Update the app to read this story.' };
    const json = JSON.stringify(story);
    if (!(await FileSystem.exists(storiesDir())))
      await FileSystem.mkdir(storiesDir());
    await FileSystem.writeFile(storyFile(storyId), json, 'utf8');
    this.saved[storyId] = {
      version,
      savedAt: new Date().toISOString(),
      size: json.length,
    };
    await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(this.saved));
    this.loaded.set(storyId, story);
    this.emit();
    return { ok: true };
  }

  private async loadSavedStory(storyId: string) {
    try {
      const story = JSON.parse(
        await FileSystem.readFile(storyFile(storyId), 'utf8'),
      ) as Story;
      this.loaded.set(storyId, story);
    } catch (e) {
      // The file is gone or damaged: forget it, so the library offers the download again.
      console.warn(`[Library] saved story ${storyId} could not be read`, e);
      delete this.saved[storyId];
      await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(this.saved)).catch(
        () => {},
      );
    }
  }

  /**
   * A newer version on the server replaces the saved one. Built-in stories
   * count as version 1 until they've been updated once.
   */
  private async updateSavedStories() {
    for (const e of this.catalog) {
      const have =
        this.saved[e.id]?.version ?? (this.isBuiltin(e.id) ? 1 : null);
      if (
        have === null ||
        e.version <= have ||
        !e.owned ||
        (e.minEngine ?? 1) > ENGINE_VERSION
      )
        continue;
      if (this.downloads.has(e.id)) continue;
      await this.fetchAndSave(e.id).catch(err =>
        console.warn(`[Library] update of ${e.id} failed`, err),
      );
    }
  }

  /** Frees the space. Progress is kept, and the story can be downloaded again. */
  async remove(storyId: string): Promise<void> {
    if (!this.saved[storyId]) return;
    delete this.saved[storyId];
    await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(this.saved));
    await FileSystem.unlink(storyFile(storyId)).catch(() => {});
    if (BUILTIN_BY_ID[storyId])
      this.loaded.set(storyId, BUILTIN_BY_ID[storyId]);
    else this.loaded.delete(storyId);
    this.emit();
  }
}

export default new StoryStorageService();
