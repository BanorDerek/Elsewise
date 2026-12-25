// src/services/RemoteArtService.ts
//
// Story art lives on Cloudflare R2 and is served from ASSETS_URL
// (https://assets.banorinc.com). This service:
//
//  1. Reads manifest.json from the art server (and keeps the last copy, so
//     it still knows the art list offline).
//  2. Saves images on the phone the first time they are needed, and saves a
//     whole story's art when the reader opens that story, so it plays
//     offline afterwards.
//  3. Answers "where is this picture?" instantly: a saved file, else the
//     web address while online, else null so the caller falls back to the
//     art bundled inside the app.
//
// Image names on the server include a fingerprint of the picture, so a
// saved file never needs checking for updates: new art means a new name.

import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { Dirs, FileSystem } from 'react-native-file-access';
import { ASSETS_URL } from '../config';
import { ArtFile, ArtManifest, isArtManifest, storyFiles } from '../assets/manifest';

const MANIFEST_KEY = '@elsewise:art_manifest';
const AUTO_DOWNLOAD_KEY = '@elsewise:autoDownload';
const MANIFEST_MAX_AGE_MS = 5 * 60 * 1000;
const FETCH_TIMEOUT_MS = 10000;
const PARALLEL_DOWNLOADS = 3;

export interface RemoteImage {
  uri: string;
  cutout: boolean;
}

export interface DownloadProgress {
  done: number;
  total: number;
}

type Listener = () => void;

const artDir = () => `${Dirs.CacheDir}/elsewise-art`;
/** stories/x/characters/amaka/normal.ab12.webp → stories__x__characters__amaka__normal.ab12.webp */
const localName = (remotePath: string) => remotePath.replace(/\//g, '__');
const localPath = (remotePath: string) => `${artDir()}/${localName(remotePath)}`;

class RemoteArtServiceImpl {
  private manifest: ArtManifest | null = null;
  private manifestFetchedAt = 0;
  private saved = new Set<string>(); // local file names that are complete
  private inFlight = new Map<string, Promise<boolean>>();
  private online = true;
  private version = 0;
  private listeners = new Set<Listener>();
  private started: Promise<void> | null = null;

  // ------------------------------------------------------------ setup

  /** Call once at app start. Safe to call again. */
  initialize(): Promise<void> {
    if (!this.started) this.started = this.start();
    return this.started;
  }

  private async start() {
    if (!ASSETS_URL) return;
    try {
      const raw = await AsyncStorage.getItem(MANIFEST_KEY);
      const cached = raw ? JSON.parse(raw) : null;
      if (isArtManifest(cached)) this.setManifest(cached);
    } catch {
      // A damaged copy is replaced by the next download.
    }
    await this.scanSaved();

    try {
      const net = await NetInfo.fetch();
      this.online = net.isConnected !== false;
    } catch {
      this.online = true;
    }
    NetInfo.addEventListener((state) => {
      const online = state.isConnected !== false;
      if (online === this.online) return;
      this.online = online;
      this.bump();
      if (online) void this.refreshManifest();
    });

    await this.refreshManifest();
    void this.removeOldFiles();
    void this.autoDownloadIfWanted();
  }

  private async scanSaved() {
    try {
      if (!(await FileSystem.exists(artDir()))) {
        await FileSystem.mkdir(artDir());
        return;
      }
      const names = await FileSystem.ls(artDir());
      this.saved = new Set(names.filter((n) => !n.endsWith('.part')));
    } catch {
      this.saved = new Set();
    }
  }

  // ------------------------------------------------------------ manifest

  /** Fetch manifest.json if ours is more than a few minutes old. */
  async refreshManifest(force = false): Promise<ArtManifest | null> {
    if (!ASSETS_URL || !this.online) return this.manifest;
    if (!force && this.manifest && Date.now() - this.manifestFetchedAt < MANIFEST_MAX_AGE_MS) return this.manifest;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), FETCH_TIMEOUT_MS);
    });
    try {
      const res = await Promise.race([fetch(`${ASSETS_URL}/manifest.json`), timeout]);
      if (!res || !res.ok) return this.manifest; // slow, or 404 until the first upload
      const next = await res.json();
      if (!isArtManifest(next)) return this.manifest;
      this.manifestFetchedAt = Date.now();
      if (JSON.stringify(next) !== JSON.stringify(this.manifest)) {
        this.setManifest(next);
        await AsyncStorage.setItem(MANIFEST_KEY, JSON.stringify(next));
      }
    } catch {
      // Offline: keep the copy we have.
    } finally {
      clearTimeout(timer);
    }
    return this.manifest;
  }

  private setManifest(m: ArtManifest) {
    this.manifest = m;
    this.bump();
  }

  // ------------------------------------------------------------ lookups (instant)

  background(storyId: string, key: string): RemoteImage | null {
    return this.resolve(this.manifest?.stories[storyId]?.backgrounds[key]);
  }

  /** setId is "<characterId>" or "<characterId>/<outfit>". */
  face(storyId: string, setId: string, expression: string): RemoteImage | null {
    return this.resolve(this.manifest?.stories[storyId]?.faces[setId]?.[expression]);
  }

  /**
   * A music or ambience file: the saved copy if there is one, else the web
   * address while online (and it starts saving), else null (silence).
   */
  sound(storyId: string, kind: 'music' | 'ambience', key: string): string | null {
    const file = this.manifest?.stories[storyId]?.[kind]?.[key];
    return this.resolve(file)?.uri ?? null;
  }

  hasStory(storyId: string): boolean {
    return storyFiles(this.manifest?.stories[storyId]).length > 0;
  }

  private resolve(file: ArtFile | undefined): RemoteImage | null {
    if (!file) return null;
    const cutout = !!file.cutout;
    if (this.saved.has(localName(file.path))) return { uri: `file://${localPath(file.path)}`, cutout };
    if (!this.online) return null;
    // Show it straight from the server now, and save it for next time.
    void this.download(file);
    return { uri: `${ASSETS_URL}/${file.path}`, cutout };
  }

  // ------------------------------------------------------------ downloads

  private download(file: ArtFile): Promise<boolean> {
    const name = localName(file.path);
    if (this.saved.has(name)) return Promise.resolve(true);
    const running = this.inFlight.get(name);
    if (running) return running;
    const job = (async () => {
      const target = localPath(file.path);
      const part = `${target}.part`;
      try {
        if (!(await FileSystem.exists(artDir()))) await FileSystem.mkdir(artDir());
        const res = await FileSystem.fetch(`${ASSETS_URL}/${file.path}`, { path: part });
        if (!res.ok) {
          await FileSystem.unlink(part).catch(() => {});
          return false;
        }
        await FileSystem.mv(part, target);
        this.saved.add(name);
        return true;
      } catch {
        await FileSystem.unlink(part).catch(() => {});
        return false;
      } finally {
        this.inFlight.delete(name);
      }
    })();
    this.inFlight.set(name, job);
    return job;
  }

  /**
   * Save every picture in a story so it plays offline. Called when the
   * reader opens a story; quick when it is already saved.
   */
  async downloadStory(storyId: string, onProgress?: (p: DownloadProgress) => void): Promise<DownloadProgress> {
    await this.initialize();
    await this.refreshManifest();
    const files = storyFiles(this.manifest?.stories[storyId]);
    const todo = files.filter((f) => !this.saved.has(localName(f.path)));
    const progress = { done: files.length - todo.length, total: files.length };
    onProgress?.({ ...progress });
    if (!todo.length || !this.online) return progress;

    let next = 0;
    const worker = async () => {
      while (next < todo.length && this.online) {
        const file = todo[next++];
        if (await this.download(file)) {
          progress.done++;
          onProgress?.({ ...progress });
        }
      }
    };
    await Promise.all(Array.from({ length: Math.min(PARALLEL_DOWNLOADS, todo.length) }, worker));
    return progress;
  }

  /** Settings → Auto-Download: save every story's art, on Wi-Fi only. */
  /** The stories whose art Auto-Download saves: the library sets this to the stories on the phone. */
  autoDownloadStories: (() => string[]) | null = null;

  private async autoDownloadIfWanted() {
    try {
      if ((await AsyncStorage.getItem(AUTO_DOWNLOAD_KEY)) !== 'true') return;
      const net = await NetInfo.fetch();
      if (net.type !== 'wifi') return;
      const ids = this.autoDownloadStories?.() ?? Object.keys(this.manifest?.stories ?? {});
      for (const storyId of ids) await this.downloadStory(storyId);
    } catch {
      // Best effort; stories still download when opened.
    }
  }

  /** Delete saved pictures the art server no longer lists (replaced art). */
  private async removeOldFiles() {
    if (!this.manifest) return;
    const wanted = new Set(
      Object.values(this.manifest.stories).flatMap((s) => storyFiles(s).map((f) => localName(f.path))),
    );
    try {
      for (const name of await FileSystem.ls(artDir())) {
        if (wanted.has(name)) continue;
        if (name.endsWith('.part') && this.inFlight.has(name.slice(0, -'.part'.length))) continue;
        await FileSystem.unlink(`${artDir()}/${name}`).catch(() => {});
        this.saved.delete(name);
      }
    } catch {
      // Nothing saved yet.
    }
  }

  /** Space used by saved art, in bytes. */
  async savedBytes(): Promise<number> {
    try {
      const stats = await FileSystem.statDir(artDir());
      return stats.reduce((sum, s) => sum + (s.type === 'file' ? s.size : 0), 0);
    } catch {
      return 0;
    }
  }

  /** Settings → Clear downloaded art. Pictures download again when needed. */
  async clearSaved(): Promise<void> {
    try {
      await FileSystem.unlink(artDir());
    } catch {
      // Already empty.
    }
    this.saved.clear();
    try {
      await FileSystem.mkdir(artDir());
    } catch {
      // Recreated on the next download.
    }
    this.bump();
  }

  // ------------------------------------------------------------ change notices

  /** Lets screens redraw when the art list arrives or the phone goes on/offline. */
  subscribe = (listener: Listener) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getVersion = () => this.version;

  private bump() {
    this.version++;
    this.listeners.forEach((l) => l());
  }

  /** Tests only. */
  _reset() {
    this.manifest = null;
    this.manifestFetchedAt = 0;
    this.saved = new Set();
    this.inFlight.clear();
    this.online = true;
    this.started = null;
    this.version = 0;
  }
}

const RemoteArtService = new RemoteArtServiceImpl();
export default RemoteArtService;
