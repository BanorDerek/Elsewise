// src/services/ContinuePlayingService.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SaveState, StoryMetadata } from '../engine/types';
import { SAVE_KEY_PREFIX, StoryEngine } from '../engine/StoryEngine';
import StoryStorageService from './StoryStorageService';

export interface ContinueEntry {
  storyId: string;
  metadata: StoryMetadata;
  progressPercent: number;
  lastPlayed: string;
  /** The chapter the reader is in, e.g. 3 / "The Keeper's Road". */
  chapterNumber?: number;
  chapterTitle?: string;
}

class ContinuePlayingService {
  private static instance: ContinuePlayingService;
  private entries: ContinueEntry[] = [];
  private loaded = false;

  static getInstance(): ContinuePlayingService {
    if (!ContinuePlayingService.instance) ContinuePlayingService.instance = new ContinuePlayingService();
    return ContinuePlayingService.instance;
  }

  private async load(): Promise<ContinueEntry[]> {
    const entries: ContinueEntry[] = [];
    try {
      const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(SAVE_KEY_PREFIX));
      const values = keys.length ? await AsyncStorage.getMany(keys) : {};
      for (const raw of Object.values(values)) {
        if (!raw) continue;
        let save: SaveState;
        try {
          save = JSON.parse(raw);
        } catch {
          continue;
        }
        if (save.completed || (save.history?.length ?? 0) < 2) continue;
        const metadata = StoryStorageService.getMetadata(save.storyId);
        const story = StoryStorageService.getBundleStory(save.storyId);
        if (!metadata) continue;
        const engine = story ? new StoryEngine(story, save) : null;
        const progressPercent = engine ? engine.getProgressPercent() : 10;
        const chapter = engine?.getChapter();
        entries.push({
          storyId: save.storyId,
          metadata,
          progressPercent,
          chapterNumber: chapter?.number,
          chapterTitle: chapter?.title,
          lastPlayed: save.updatedAt ?? new Date(0).toISOString(),
        });
      }
    } catch (e) {
      console.warn('[ContinuePlaying] could not read saves', e);
    }
    entries.sort((a, b) => b.lastPlayed.localeCompare(a.lastPlayed));
    this.entries = entries;
    this.loaded = true;
    return entries;
  }

  async getInProgressStories(): Promise<ContinueEntry[]> {
    return this.loaded ? this.entries : this.load();
  }

  async getProgress(storyId: string): Promise<number> {
    const entries = await this.getInProgressStories();
    return entries.find((e) => e.storyId === storyId)?.progressPercent ?? 0;
  }

  refresh(): Promise<ContinueEntry[]> {
    return this.load();
  }

  forceRefresh(): Promise<ContinueEntry[]> {
    return this.load();
  }

  async hasInProgressStories(): Promise<boolean> {
    return (await this.getInProgressStories()).length > 0;
  }
}

export default ContinuePlayingService.getInstance();
