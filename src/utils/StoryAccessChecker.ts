// src/utils/StoryAccessChecker.ts

import StoryStorageService from '../services/StoryStorageService';
import UserDataService from '../services/UserDataService';
import NetInfo from '@react-native-community/netinfo';
import { StoryMetadata } from '../engine/types';

export enum StoryAccessStatus {
  AVAILABLE_OFFLINE = 'available_offline',
  AVAILABLE_ONLINE = 'available_online',
  NEEDS_DOWNLOAD = 'needs_download',
  NEEDS_PURCHASE = 'needs_purchase',
  NEEDS_SUBSCRIPTION = 'needs_subscription',
  NOT_AVAILABLE = 'not_available',
}

export interface StoryAccessInfo {
  status: StoryAccessStatus;
  canPlay: boolean;
  needsInternet: boolean;
  needsDownload: boolean;
  needsPurchase: boolean;
  needsSubscription: boolean;
  downloadSize?: number;
  price?: number;
  subscriptionTier?: string;
  reason: string;
}

export class StoryAccessChecker {
  static async checkAccess(storyId: string): Promise<StoryAccessInfo> {
    const storage = StoryStorageService;
    const userData = UserDataService;
    const metadata = storage.getMetadata(storyId);
    
    if (!metadata) {
      return {
        status: StoryAccessStatus.NOT_AVAILABLE,
        canPlay: false,
        needsInternet: false,
        needsDownload: false,
        needsPurchase: false,
        needsSubscription: false,
        reason: 'Story not found',
      };
    }

    // Check if story is in bundle (always available)
    if (storage.isBundleStory(storyId)) {
      return {
        status: StoryAccessStatus.AVAILABLE_OFFLINE,
        canPlay: true,
        needsInternet: false,
        needsDownload: false,
        needsPurchase: false,
        needsSubscription: false,
        reason: 'Base story - always available',
      };
    }

    // Check if story is downloaded
    if (metadata.isDownloaded) {
      if (metadata.offlineCapable) {
        return {
          status: StoryAccessStatus.AVAILABLE_OFFLINE,
          canPlay: true,
          needsInternet: false,
          needsDownload: false,
          needsPurchase: false,
          needsSubscription: false,
          reason: 'Downloaded - play offline',
        };
      } else {
        const netInfo = await NetInfo.fetch();
        if (netInfo.isConnected) {
          return {
            status: StoryAccessStatus.AVAILABLE_ONLINE,
            canPlay: true,
            needsInternet: true,
            needsDownload: false,
            needsPurchase: false,
            needsSubscription: false,
            reason: 'Live story - internet required',
          };
        } else {
          return {
            status: StoryAccessStatus.NOT_AVAILABLE,
            canPlay: false,
            needsInternet: true,
            needsDownload: false,
            needsPurchase: false,
            needsSubscription: false,
            reason: 'Live story - needs internet connection',
          };
        }
      }
    }

    // Check if story is a live story (always requires internet)
    if (metadata.accessType === 'live') {
      const netInfo = await NetInfo.fetch();
      if (netInfo.isConnected) {
        return {
          status: StoryAccessStatus.AVAILABLE_ONLINE,
          canPlay: true,
          needsInternet: true,
          needsDownload: false,
          needsPurchase: false,
          needsSubscription: false,
          reason: 'Live story - internet required',
        };
      } else {
        return {
          status: StoryAccessStatus.NOT_AVAILABLE,
          canPlay: false,
          needsInternet: true,
          needsDownload: false,
          needsPurchase: false,
          needsSubscription: false,
          reason: 'Live story - needs internet connection',
        };
      }
    }

    // Check if story needs purchase
    if (metadata.accessType === 'premium') {
      const isPurchased = userData.isStoryPurchased(storyId);
      if (!isPurchased) {
        return {
          status: StoryAccessStatus.NEEDS_PURCHASE,
          canPlay: false,
          needsInternet: true,
          needsDownload: true,
          needsPurchase: true,
          needsSubscription: false,
          price: metadata.price,
          downloadSize: metadata.downloadSize,
          reason: `Purchase required - ${metadata.price} gems`,
        };
      }
    }

    // Check if story needs subscription
    if (metadata.accessType === 'subscription') {
      const isOwned = userData.isStoryOwned(storyId);
      if (!isOwned) {
        return {
          status: StoryAccessStatus.NEEDS_SUBSCRIPTION,
          canPlay: false,
          needsInternet: true,
          needsDownload: true,
          needsPurchase: false,
          needsSubscription: true,
          subscriptionTier: metadata.subscriptionTier,
          downloadSize: metadata.downloadSize,
          reason: `${metadata.subscriptionTier} subscription required`,
        };
      }
    }

    // Free downloadable story
    if (metadata.downloadable) {
      return {
        status: StoryAccessStatus.NEEDS_DOWNLOAD,
        canPlay: false,
        needsInternet: true,
        needsDownload: true,
        needsPurchase: false,
        needsSubscription: false,
        downloadSize: metadata.downloadSize,
        reason: `Download required - ${metadata.downloadSize}MB`,
      };
    }

    return {
      status: StoryAccessStatus.NOT_AVAILABLE,
      canPlay: false,
      needsInternet: false,
      needsDownload: false,
      needsPurchase: false,
      needsSubscription: false,
      reason: 'Story not available',
    };
  }

  static async getAccessibleStories(): Promise<StoryMetadata[]> {
    const storage = StoryStorageService;
    const allMetadata = storage.getAllMetadata();
    const accessible: StoryMetadata[] = [];
    
    for (const metadata of allMetadata) {
      const access = await this.checkAccess(metadata.id);
      if (access.canPlay) {
        accessible.push(metadata);
      }
    }
    
    return accessible;
  }

  static getAccessStatusText(status: StoryAccessStatus): string {
    switch (status) {
      case StoryAccessStatus.AVAILABLE_OFFLINE:
        return '✓ Available Offline';
      case StoryAccessStatus.AVAILABLE_ONLINE:
        return '✓ Available Online';
      case StoryAccessStatus.NEEDS_DOWNLOAD:
        return '📥 Download Required';
      case StoryAccessStatus.NEEDS_PURCHASE:
        return '💎 Purchase Required';
      case StoryAccessStatus.NEEDS_SUBSCRIPTION:
        return '⭐ Subscription Required';
      case StoryAccessStatus.NOT_AVAILABLE:
        return '✕ Not Available';
      default:
        return 'Unknown';
    }
  }

  static getAccessStatusColor(status: StoryAccessStatus): string {
    switch (status) {
      case StoryAccessStatus.AVAILABLE_OFFLINE:
      case StoryAccessStatus.AVAILABLE_ONLINE:
        return '#4CAF50';
      case StoryAccessStatus.NEEDS_DOWNLOAD:
        return '#FF9800';
      case StoryAccessStatus.NEEDS_PURCHASE:
      case StoryAccessStatus.NEEDS_SUBSCRIPTION:
        return '#C9A66B';
      case StoryAccessStatus.NOT_AVAILABLE:
        return '#F44336';
      default:
        return '#7A7086';
    }
  }
}