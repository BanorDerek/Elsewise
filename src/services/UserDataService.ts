// src/services/UserDataService.ts

import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import Config from 'react-native-config';
import { UserData, StoryProgress, GemTransaction, GemChoiceTransaction, ChoicePoint, Stats } from '../engine/types';

const API_URL = Config.API_URL || 'http://localhost:3000/api';
const USER_DATA_KEY = 'storyloom:user:data';
const PENDING_TRANSACTIONS_KEY = 'storyloom:user:pending';
const PROGRESS_PREFIX = 'storyloom:progress:';
const SAVE_KEY_PREFIX = 'story-save:';

// Define response types
interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: { message: string };
}

interface SyncResponse {
  user?: { gems?: number };
  purchases?: string[];
  progress?: any[];
  transactions?: any[];
}

interface ProgressResponse {
  sceneId?: string;
  beatIndex?: number;
  stats?: Record<string, number>;
  choices?: ChoicePoint[];
  gemChoices?: GemChoiceTransaction[];
  unlockedCharacters?: string[];
  completed?: boolean;
  completedAt?: string | null;
  lastPlayedAt?: string;
}

interface SpendResponse {
  newBalance?: number;
  transaction?: GemTransaction;
}

interface DailyRewardResponse {
  reward?: number;
  newBalance?: number;
}

interface PurchaseResponse {
  newBalance?: number;
  purchase?: any;
}

class UserDataService {
  private static instance: UserDataService;
  private userData: UserData | null = null;
  private pendingTransactions: GemTransaction[] = [];
  private isInitialized: boolean = false;
  private authToken: string | null = null;

  private constructor() {}

  static getInstance(): UserDataService {
    if (!UserDataService.instance) {
      UserDataService.instance = new UserDataService();
    }
    return UserDataService.instance;
  }

  // ============ INITIALIZATION ============

  async initialize(): Promise<void> {
    if (this.isInitialized) return;
    
    await this.loadUserData();
    await this.loadPendingTransactions();
    await this.loadAuthToken();
    
    this.isInitialized = true;
  }

  // ============ AUTH TOKEN ============

  private async loadAuthToken(): Promise<void> {
    try {
      const token = await AsyncStorage.getItem('storyloom:auth:token');
      this.authToken = token;
    } catch (e) {
      console.warn('Failed to load auth token', e);
    }
  }

  async setAuthToken(token: string): Promise<void> {
    this.authToken = token;
    await AsyncStorage.setItem('storyloom:auth:token', token);
  }

  async clearAuthToken(): Promise<void> {
    this.authToken = null;
    await AsyncStorage.removeItem('storyloom:auth:token');
  }

  private getHeaders(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      'Authorization': this.authToken ? `Bearer ${this.authToken}` : '',
    };
  }

  // ============ USER DATA ============

  async loadUserData(): Promise<UserData> {
    try {
      const stored = await AsyncStorage.getItem(USER_DATA_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as UserData;
        this.userData = parsed;
        await this.pullCloudData();
        return parsed;
      }
    } catch (e) {
      console.warn('Failed to load user data', e);
    }
    
    return this.createNewUser();
  }

  private createNewUser(): UserData {
    const newUser: UserData = {
      userId: `user_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      gems: 100,
      totalGemsEarned: 100,
      totalGemsSpent: 0,
      createdAt: new Date().toISOString(),
      lastActiveAt: new Date().toISOString(),
      purchasedStories: [],
      ownedStories: [],
    };
    
    this.userData = newUser;
    this.saveUserData(newUser);
    return newUser;
  }

  async saveUserData(userData: UserData): Promise<void> {
    this.userData = userData;
    await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
  }

  getUserData(): UserData {
    if (!this.userData) {
      return this.createNewUser();
    }
    return this.userData;
  }

  getGems(): number {
    return this.userData?.gems ?? 0;
  }

  // ============ GEM OPERATIONS ============

  async spendGems(amount: number, storyId: string, choiceId: string, choiceText: string): Promise<boolean> {
    const userData = this.getUserData();
    
    if (userData.gems < amount) {
      console.warn(`Insufficient gems: ${userData.gems} < ${amount}`);
      return false;
    }
    
    userData.gems -= amount;
    userData.totalGemsSpent += amount;
    userData.lastActiveAt = new Date().toISOString();
    
    const transaction: GemTransaction = {
      id: `txn_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      userId: userData.userId,
      amount: -amount,
      reason: `choice:${choiceId}`,
      storyId,
      choiceId,
      timestamp: new Date().toISOString(),
      synced: false,
    };
    
    this.pendingTransactions.push(transaction);
    this.userData = userData;
    
    await this.saveUserData(userData);
    await this.savePendingTransactions();
    await this.syncTransactions();
    
    return true;
  }

  async earnGems(amount: number, reason: string, storyId: string): Promise<void> {
    const userData = this.getUserData();
    
    userData.gems += amount;
    userData.totalGemsEarned += amount;
    userData.lastActiveAt = new Date().toISOString();
    
    const transaction: GemTransaction = {
      id: `txn_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      userId: userData.userId,
      amount: amount,
      reason,
      storyId,
      timestamp: new Date().toISOString(),
      synced: false,
    };
    
    this.pendingTransactions.push(transaction);
    this.userData = userData;
    
    await this.saveUserData(userData);
    await this.savePendingTransactions();
    await this.syncTransactions();
  }

  // ============ PENDING TRANSACTIONS ============

  private async savePendingTransactions(): Promise<void> {
    await AsyncStorage.setItem(
      PENDING_TRANSACTIONS_KEY,
      JSON.stringify(this.pendingTransactions)
    );
  }

  private async loadPendingTransactions(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem(PENDING_TRANSACTIONS_KEY);
      if (stored) {
        this.pendingTransactions = JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Failed to load pending transactions', e);
    }
  }

  async getPendingTransactions(): Promise<GemTransaction[]> {
    return this.pendingTransactions.filter(t => !t.synced);
  }

  // ============ CLOUD SYNC ============

  async syncTransactions(): Promise<void> {
    const netInfo = await NetInfo.fetch();
    if (!netInfo.isConnected || !this.userData || !this.authToken) return;
    
    const unsynced = this.pendingTransactions.filter(t => !t.synced);
    if (unsynced.length === 0) return;
    
    try {
      const response = await fetch(`${API_URL}/gems/sync`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({
          userId: this.userData.userId,
          transactions: unsynced,
        }),
      });
      
      const data = await response.json() as ApiResponse<{ balance?: number }>;
      
      if (response.ok && data.success) {
        this.pendingTransactions.forEach(t => { t.synced = true; });
        await this.savePendingTransactions();
        
        if (data.data?.balance !== undefined) {
          this.userData.gems = data.data.balance;
          await this.saveUserData(this.userData);
        }
        
        console.log(`Synced ${unsynced.length} transactions`);
      }
    } catch (e) {
      console.warn('Failed to sync transactions', e);
    }
  }

  async pullCloudData(): Promise<void> {
    const netInfo = await NetInfo.fetch();
    if (!netInfo.isConnected || !this.userData || !this.authToken) return;
    
    try {
      const response = await fetch(`${API_URL}/sync`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({
          userId: this.userData.userId,
        }),
      });
      
      const data = await response.json() as ApiResponse<SyncResponse>;
      
      if (response.ok && data.success && data.data) {
        const cloudData = data.data;
        
        if (cloudData.user?.gems !== undefined) {
          this.userData.gems = cloudData.user.gems;
        }
        
        if (cloudData.purchases) {
          this.userData.purchasedStories = cloudData.purchases;
          this.userData.ownedStories = cloudData.purchases;
        }
        
        this.userData.lastActiveAt = new Date().toISOString();
        await this.saveUserData(this.userData);
      }
    } catch (e) {
      console.warn('Failed to pull cloud data', e);
    }
  }

  // ============ STORY PROGRESS ============

  async saveProgress(storyId: string, progress: StoryProgress): Promise<void> {
    const key = `${PROGRESS_PREFIX}${storyId}`;
    await AsyncStorage.setItem(key, JSON.stringify(progress));
    
    const netInfo = await NetInfo.fetch();
    if (netInfo.isConnected && this.authToken) {
      try {
        await fetch(`${API_URL}/progress/${storyId}`, {
          method: 'POST',
          headers: this.getHeaders(),
          body: JSON.stringify({
            sceneId: progress.currentSceneId,
            beatIndex: progress.beatIndex,
            stats: progress.stats,
            choices: progress.choicesMade,
            gemChoices: progress.gemChoices,
            unlockedCharacters: progress.unlockedCharacters,
            completed: progress.completed,
          }),
        });
      } catch (e) {
        console.warn('Failed to sync progress', e);
      }
    }
  }

  async loadProgress(storyId: string): Promise<StoryProgress | null> {
    const netInfo = await NetInfo.fetch();
    if (netInfo.isConnected && this.authToken) {
      try {
        const response = await fetch(`${API_URL}/progress/${storyId}`, {
          headers: this.getHeaders(),
        });
        
        if (response.ok) {
          const data = await response.json() as ApiResponse<{ progress: ProgressResponse }>;
          if (data.success && data.data?.progress) {
            const p = data.data.progress;
            const progress: StoryProgress = {
              storyId,
              currentSceneId: p.sceneId || '',
              beatIndex: p.beatIndex || 0,
              stats: p.stats || {},
              choicesMade: p.choices || [],
              completed: p.completed || false,
              completedAt: p.completedAt || null,
              gemChoices: p.gemChoices || [],
              unlockedCharacters: p.unlockedCharacters || [],
              lastPlayedAt: p.lastPlayedAt || new Date().toISOString(),
            };
            
            await AsyncStorage.setItem(`${PROGRESS_PREFIX}${storyId}`, JSON.stringify(progress));
            return progress;
          }
        }
      } catch (e) {
        console.warn('Failed to load progress from cloud', e);
      }
    }
    
    const key = `${PROGRESS_PREFIX}${storyId}`;
    try {
      const stored = await AsyncStorage.getItem(key);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Failed to load progress from local', e);
    }
    return null;
  }

  async deleteProgress(storyId: string): Promise<void> {
    const key = `${PROGRESS_PREFIX}${storyId}`;
    await AsyncStorage.removeItem(key);
    
    const netInfo = await NetInfo.fetch();
    if (netInfo.isConnected && this.authToken) {
      try {
        await fetch(`${API_URL}/progress/${storyId}`, {
          method: 'DELETE',
          headers: this.getHeaders(),
        });
      } catch (e) {
        console.warn('Failed to delete progress from cloud', e);
      }
    }
  }

  async restartStory(storyId: string): Promise<void> {
    await this.deleteProgress(storyId);
  }

  // ============ PURCHASES ============

  async purchaseStory(storyId: string, cost: number): Promise<boolean> {
    const userData = this.getUserData();
    if (userData.gems < cost) return false;
    if (userData.purchasedStories.includes(storyId)) return true;
    
    const netInfo = await NetInfo.fetch();
    if (!netInfo.isConnected || !this.authToken) {
      console.warn('Purchase requires internet connection');
      return false;
    }
    
    try {
      const response = await fetch(`${API_URL}/purchases/story`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ storyId }),
      });
      
      const data = await response.json() as ApiResponse<PurchaseResponse>;
      
      if (response.ok && data.success && data.data) {
        if (data.data.newBalance !== undefined) {
          userData.gems = data.data.newBalance;
        }
        userData.purchasedStories.push(storyId);
        userData.ownedStories.push(storyId);
        await this.saveUserData(userData);
        return true;
      }
      
      return false;
    } catch (e) {
      console.warn('Failed to purchase story', e);
      return false;
    }
  }

  isStoryPurchased(storyId: string): boolean {
    const userData = this.getUserData();
    return userData.purchasedStories.includes(storyId);
  }

  isStoryOwned(storyId: string): boolean {
    const userData = this.getUserData();
    return userData.ownedStories.includes(storyId);
  }

  // ============ COMPLETED STORIES ============

  async getCompletedStoriesCount(): Promise<number> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const saveKeys = keys.filter((k) => k.startsWith(SAVE_KEY_PREFIX));

      let count = 0;
      for (const key of saveKeys) {
        const raw = await AsyncStorage.getItem(key);
        if (!raw) continue;

        try {
          const state = JSON.parse(raw);
          if (state.completed) count++;
        } catch {
          // skip malformed entries
        }
      }

      return count;
    } catch (e) {
      console.warn('Failed to count completed stories', e);
      return 0;
    }
  }

  // ============ DAILY REWARD ============

  async claimDailyReward(): Promise<{ success: boolean; reward: number; newBalance: number }> {
    const netInfo = await NetInfo.fetch();
    if (!netInfo.isConnected || !this.authToken) {
      return { success: false, reward: 0, newBalance: this.getGems() };
    }
    
    try {
      const response = await fetch(`${API_URL}/gems/daily`, {
        method: 'POST',
        headers: this.getHeaders(),
      });
      
      const data = await response.json() as ApiResponse<DailyRewardResponse>;
      
      if (response.ok && data.success && data.data) {
        if (data.data.newBalance !== undefined) {
          const userData = this.getUserData();
          userData.gems = data.data.newBalance;
          await this.saveUserData(userData);
          return {
            success: true,
            reward: data.data.reward || 5,
            newBalance: data.data.newBalance,
          };
        }
      }
      
      return { success: false, reward: 0, newBalance: this.getGems() };
    } catch (e) {
      console.warn('Failed to claim daily reward', e);
      return { success: false, reward: 0, newBalance: this.getGems() };
    }
  }

  // ============ CREATE PROGRESS ============

  createProgress(storyId: string, initialStats: Stats): StoryProgress {
    return {
      storyId,
      currentSceneId: '',
      beatIndex: 0,
      stats: { ...initialStats },
      choicesMade: [],
      completed: false,
      completedAt: null,
      gemChoices: [],
      unlockedCharacters: [],
      lastPlayedAt: new Date().toISOString(),
    };
  }
}

export default UserDataService.getInstance();