// src/services/ContinuePlayingService.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StoryMetadata } from '../engine/types';
import StoryStorageService from './StoryStorageService';

const SAVE_KEY_PREFIX = 'story-save:';

export interface ContinueEntry {
  storyId: string;
  metadata: StoryMetadata;
  progressPercent: number;
  lastPlayed: string;
}

class ContinuePlayingService {
  private static instance: ContinuePlayingService;
  private continueEntries: ContinueEntry[] = [];
  private isInitialized: boolean = false;

  private constructor() {}

  static getInstance(): ContinuePlayingService {
    if (!ContinuePlayingService.instance) {
      ContinuePlayingService.instance = new ContinuePlayingService();
    }
    return ContinuePlayingService.instance;
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) return;
    await this.loadInProgressStories();
    this.isInitialized = true;
  }

  async loadInProgressStories(): Promise<ContinueEntry[]> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const saveKeys = keys.filter((k) => k.startsWith(SAVE_KEY_PREFIX));

      const entries: ContinueEntry[] = [];

      for (const key of saveKeys) {
        const raw = await AsyncStorage.getItem(key);
        if (!raw) continue;

        try {
          const data = JSON.parse(raw);
          
          // Only include if story is NOT completed and has some progress
          if (!data.completed) {
            const storyId = data.storyId;
            const metadata = StoryStorageService.getMetadata(storyId);
            
            if (metadata) {
              // Calculate if there's meaningful progress
              const hasHistory = data.history && data.history.length > 1;
              const hasChoices = data.choicesMade && data.choicesMade.length > 0;
              const hasStats = data.stats && Object.keys(data.stats).some(
                (stat) => data.stats[stat] !== 0
              );
              
              const hasProgress = hasHistory || hasChoices || hasStats;

              if (hasProgress) {
                // Calculate progress based on history and choices
                const historyLength = data.history?.length || 1;
                const choicesMade = data.choicesMade?.length || 0;
                
                // Estimate: each scene is ~3%, each choice is ~8%
                let progressPercent = Math.min(
                  (historyLength * 3) + (choicesMade * 8),
                  95
                );
                
                // Ensure minimum progress if they've made any choice
                if (choicesMade > 0 && progressPercent < 10) {
                  progressPercent = 10;
                }

                entries.push({
                  storyId: storyId,
                  metadata: metadata,
                  progressPercent: Math.min(progressPercent, 95),
                  lastPlayed: data.lastPlayed || new Date().toISOString(),
                });
              }
            }
          }
        } catch (e) {
          // Skip malformed entries
          console.warn('Skipping malformed save entry:', key);
        }
      }

      // Sort by last played (most recent first)
      entries.sort((a, b) => 
        new Date(b.lastPlayed).getTime() - new Date(a.lastPlayed).getTime()
      );

      this.continueEntries = entries;
      return entries;
    } catch (error) {
      console.warn('Failed to load in-progress stories:', error);
      return [];
    }
  }

  async getInProgressStories(): Promise<ContinueEntry[]> {
    if (!this.isInitialized) {
      await this.initialize();
    }
    return this.continueEntries;
  }

  async refresh(): Promise<ContinueEntry[]> {
    this.isInitialized = false;
    await this.initialize();
    return this.continueEntries;
  }

  async hasInProgressStories(): Promise<boolean> {
    const entries = await this.getInProgressStories();
    return entries.length > 0;
  }

  // Helper to force refresh from HomeScreen
  async forceRefresh(): Promise<ContinueEntry[]> {
    this.isInitialized = false;
    await this.initialize();
    return this.continueEntries;
  }
}

export default ContinuePlayingService.getInstance();