// src/services/StoryStorageService.ts

import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import Config from 'react-native-config';
import { Story, StoryMetadata } from '../engine/types';
import { BUNDLED_METADATA, STORIES_BY_ID } from '../stories';

const API_URL = Config.API_URL || 'http://localhost:3000/api';

const STORY_METADATA_KEY = 'storyloom:stories:metadata';
const DOWNLOADED_STORIES_KEY = 'storyloom:stories:downloaded';

/**
 * Bundled stories always appear, whatever is cached or returned by the API.
 * Server entries can add stories or override price/access for bundled ones.
 */
function mergeWithBundled(list: StoryMetadata[]): StoryMetadata[] {
  const byId = new Map<string, StoryMetadata>();
  for (const meta of BUNDLED_METADATA) byId.set(meta.id, { ...meta });
  for (const meta of list) {
    const bundled = byId.get(meta.id);
    byId.set(meta.id, bundled ? { ...bundled, accessType: meta.accessType, price: meta.price } : meta);
  }
  return Array.from(byId.values());
}

// Define API response types
interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: { message: string };
}

interface ApiMetadataResponse {
  stories: ApiStoryMetadata[];
}

// Raw shape returned by the API (snake_case)
interface ApiStoryMetadata {
  id: string;
  title: string;
  tagline: string;
  cover_image: string;
  access_type: string;
  price: number;
  subscription_tier: string;
  version: string;
  chapters: number;
  genre: string[];
  estimated_play_time: number;
  downloadable: boolean;
  offline_capable: boolean;
  requires_internet: boolean;
  updated_at: string;
  mature_content?: boolean;
  download_url?: string | null;
  file_size?: number;
  update_type?: string;
}

// Downloaded story shape
interface DownloadedStory {
  storyId: string;
  storyData: Story;
  metadata: StoryMetadata;
  downloadedAt: string;
  version: string;
  size: number;
}

class StoryStorageService {
  private static instance: StoryStorageService;
  private metadataCache: Map<string, StoryMetadata> = new Map();
  private downloadedCache: Map<string, DownloadedStory> = new Map();
  private isInitialized: boolean = false;
  private authToken: string | null = null;

  private constructor() {
    mergeWithBundled([]).forEach((m) => this.metadataCache.set(m.id, m));
  }

  static getInstance(): StoryStorageService {
    if (!StoryStorageService.instance) {
      StoryStorageService.instance = new StoryStorageService();
    }
    return StoryStorageService.instance;
  }

  // ============ INITIALIZATION ============

  async initialize(): Promise<void> {
    if (this.isInitialized) return;
    
    await this.loadMetadata();
    await this.loadDownloadedStoriesInfo();
    await this.loadAuthToken();
    await this.refreshMetadata();
    
    this.isInitialized = true;
  }

  private async loadAuthToken(): Promise<void> {
    try {
      const token = await AsyncStorage.getItem('storyloom:auth:token');
      this.authToken = token;
    } catch (e) {
      console.warn('Failed to load auth token', e);
    }
  }

  private getHeaders(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      'Authorization': this.authToken ? `Bearer ${this.authToken}` : '',
    };
  }

  // ============ METADATA MAPPING ============

  private mapApiMetadata(apiStories: ApiStoryMetadata[]): StoryMetadata[] {
    return apiStories.map((s) => {
      const existing = this.metadataCache.get(s.id);
      return {
        id: s.id,
        title: s.title,
        tagline: s.tagline,
        coverImage: s.cover_image,
        accessType: s.access_type as StoryMetadata['accessType'],
        offlineCapable: s.offline_capable,
        downloadable: s.downloadable,
        downloadSize: s.file_size ?? 0,
        requiresInternetOnPlay: s.requires_internet,
        price: s.price,
        subscriptionTier: s.subscription_tier as StoryMetadata['subscriptionTier'],
        version: s.version,
        lastUpdated: s.updated_at,
        updateType: (s.update_type as StoryMetadata['updateType']) ?? 'optional',
        chapters: s.chapters,
        estimatedPlayTime: s.estimated_play_time,
        genre: s.genre,
        matureContent: s.mature_content ?? false,
        isDownloaded: existing?.isDownloaded ?? false,
      };
    });
  }

  // ============ METADATA MANAGEMENT ============

  async loadMetadata(): Promise<StoryMetadata[]> {
    try {
      const stored = await AsyncStorage.getItem(STORY_METADATA_KEY);
      if (stored) {
        const merged = mergeWithBundled(JSON.parse(stored) as StoryMetadata[]);
        this.metadataCache.clear();
        merged.forEach((meta) => this.metadataCache.set(meta.id, meta));
        return merged;
      }
    } catch (e) {
      console.warn('Failed to load metadata', e);
    }
    
    return this.setDefaultMetadata();
  }

  private async setDefaultMetadata(): Promise<StoryMetadata[]> {
    const metadata: StoryMetadata[] = mergeWithBundled([]);
    
    try {
      const downloaded = await this.loadDownloadedStoriesInfo();
      downloaded.forEach((story: DownloadedStory) => {
        const existing = metadata.find(m => m.id === story.storyId);
        if (!existing && story.metadata) {
          metadata.push({
            ...story.metadata,
            isDownloaded: true,
          });
        } else if (existing) {
          existing.isDownloaded = true;
        }
      });
    } catch (e) {
      console.warn('Failed to merge downloaded stories', e);
    }
    
    await this.saveMetadata(metadata);
    return metadata;
  }

  async saveMetadata(metadata: StoryMetadata[]): Promise<void> {
    this.metadataCache.clear();
    metadata.forEach(meta => {
      this.metadataCache.set(meta.id, meta);
    });
    await AsyncStorage.setItem(STORY_METADATA_KEY, JSON.stringify(metadata));
  }

  async refreshMetadata(): Promise<StoryMetadata[]> {
    const netInfo = await NetInfo.fetch();

    if (netInfo.isConnected) {
      try {
        const response = await fetch(`${API_URL}/stories/metadata`, {
          headers: this.getHeaders(),
        });

        if (response.ok) {
          const data = await response.json() as ApiResponse<ApiMetadataResponse>;
          if (data.success && data.data?.stories) {
            const merged = mergeWithBundled(this.mapApiMetadata(data.data.stories));
            await this.saveMetadata(merged);
            return merged;
          } else {
            console.warn('Metadata response missing expected shape', data);
          }
        } else {
          console.warn(`Metadata fetch failed with status ${response.status}`);
        }
      } catch (e) {
        console.warn('Failed to refresh metadata from cloud', e);
      }
    }

    return this.loadMetadata();
  }

  getMetadata(storyId: string): StoryMetadata | undefined {
    return this.metadataCache.get(storyId);
  }

  getAllMetadata(): StoryMetadata[] {
    return Array.from(this.metadataCache.values());
  }

  // ============ DOWNLOAD MANAGEMENT ============

  async downloadStory(storyId: string, storyData: Story): Promise<boolean> {
    const metadata = this.getMetadata(storyId);
    if (!metadata) return false;
    if (!metadata.downloadable) return false;
    
    try {
      const downloaded: DownloadedStory = {
        storyId,
        storyData,
        metadata,
        downloadedAt: new Date().toISOString(),
        version: metadata.version,
        size: metadata.downloadSize,
      };
      
      await AsyncStorage.setItem(
        `${DOWNLOADED_STORIES_KEY}:${storyId}`,
        JSON.stringify(downloaded)
      );
      
      this.downloadedCache.set(storyId, downloaded);
      
      metadata.isDownloaded = true;
      await this.updateMetadata(metadata);
      
      return true;
    } catch (e) {
      console.warn('Failed to download story', e);
      return false;
    }
  }

  async removeDownloadedStory(storyId: string): Promise<boolean> {
    try {
      await AsyncStorage.removeItem(`${DOWNLOADED_STORIES_KEY}:${storyId}`);
      this.downloadedCache.delete(storyId);
      
      const metadata = this.getMetadata(storyId);
      if (metadata) {
        metadata.isDownloaded = false;
        await this.updateMetadata(metadata);
      }
      
      return true;
    } catch (e) {
      console.warn('Failed to remove downloaded story', e);
      return false;
    }
  }

  private async loadDownloadedStoriesInfo(): Promise<DownloadedStory[]> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const storyKeys = keys.filter(k => k.startsWith(DOWNLOADED_STORIES_KEY));
      
      const stories = await Promise.all(
        storyKeys.map(async (key) => {
          const value = await AsyncStorage.getItem(key);
          return value ? JSON.parse(value) as DownloadedStory : null;
        })
      );
      
      return stories.filter((s): s is DownloadedStory => s !== null);
    } catch (e) {
      console.warn('Failed to load downloaded stories info', e);
      return [];
    }
  }

  async loadDownloadedStory(storyId: string): Promise<DownloadedStory | null> {
    if (this.downloadedCache.has(storyId)) {
      return this.downloadedCache.get(storyId) || null;
    }
    
    try {
      const stored = await AsyncStorage.getItem(`${DOWNLOADED_STORIES_KEY}:${storyId}`);
      if (stored) {
        const parsed = JSON.parse(stored) as DownloadedStory;
        this.downloadedCache.set(storyId, parsed);
        return parsed;
      }
    } catch (e) {
      console.warn('Failed to load downloaded story', e);
    }
    
    return null;
  }

  async updateMetadata(metadata: StoryMetadata): Promise<void> {
    this.metadataCache.set(metadata.id, metadata);
    const all = Array.from(this.metadataCache.values());
    await AsyncStorage.setItem(STORY_METADATA_KEY, JSON.stringify(all));
  }

  // ============ STORY RETRIEVAL ============

  isBundleStory(storyId: string): boolean {
    return !!STORIES_BY_ID[storyId];
  }

  getBundleStory(storyId: string): Story | undefined {
    return STORIES_BY_ID[storyId];
  }

  async getStory(storyId: string): Promise<Story | null> {
    if (this.isBundleStory(storyId)) {
      return this.getBundleStory(storyId) || null;
    }
    
    const downloaded = await this.loadDownloadedStory(storyId);
    if (downloaded) {
      return downloaded.storyData;
    }
    
    const netInfo = await NetInfo.fetch();
    if (netInfo.isConnected) {
      try {
        const response = await fetch(`${API_URL}/stories/${storyId}/full`, {
          headers: this.getHeaders(),
        });
        
        if (response.ok) {
          const data = await response.json() as ApiResponse<Story>;
          if (data.success) {
            return data.data || null;
          }
        } else {
          console.warn(`Story fetch failed with status ${response.status}`);
        }
      } catch (e) {
        console.warn('Failed to fetch story from cloud', e);
      }
    }
    
    return null;
  }

  async getStoryForEngine(storyId: string): Promise<Story | null> {
    return this.getStory(storyId);
  }

  // ============ STORY ACCESS CHECKS ============

  canPlayOffline(storyId: string): boolean {
    const metadata = this.getMetadata(storyId);
    if (!metadata) return false;
    
    if (this.isBundleStory(storyId)) return true;
    if (metadata.isDownloaded && metadata.offlineCapable) return true;
    
    return false;
  }

  needsDownload(storyId: string): boolean {
    const metadata = this.getMetadata(storyId);
    if (!metadata) return false;
    
    if (this.isBundleStory(storyId)) return false;
    if (metadata.isDownloaded) return false;
    if (!metadata.downloadable) return false;
    
    return true;
  }

  needsPurchase(storyId: string): boolean {
    const metadata = this.getMetadata(storyId);
    if (!metadata) return false;
    if (metadata.accessType === 'base') return false;
    if (metadata.accessType === 'free') return false;
    if (metadata.accessType === 'live') return false;
    return metadata.price > 0;
  }

  // ============ SYNC ============

  async syncStories(): Promise<void> {
    await this.refreshMetadata();
  }
}

export default StoryStorageService.getInstance();