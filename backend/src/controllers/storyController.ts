// src/controllers/storyController.ts
import { Request, Response } from 'express';
import { StoryModel } from '../models/Story';
import { PurchaseModel } from '../models/Purchase';
import { SubscriptionModel } from '../models/Subscription';
import { AuthRequest } from '../middleware/auth';
import { HTTP_STATUS, ERROR_CODES, STORY_ACCESS_TYPES } from '../utils/constants';
import fs from 'fs';
import path from 'path';

export class StoryController {
  static async getAll(_req: Request, res: Response) {
    try {
      const stories = await StoryModel.findAll();
      
      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: { stories },
      });
    } catch (error: any) {
      console.error('Get all stories error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }

  static async getMetadata(_req: Request, res: Response) {
    try {
      const stories = await StoryModel.findAll();
      
      // Return only metadata, not full story content
      const metadata = stories.map(story => ({
        id: story.id,
        title: story.title,
        tagline: story.tagline,
        cover_image: story.cover_image,
        access_type: story.access_type,
        price: story.price,
        subscription_tier: story.subscription_tier,
        version: story.version,
        file_size: story.file_size,
        chapters: story.chapters,
        genre: story.genre,
        mature_content: story.mature_content,
        estimated_play_time: story.estimated_play_time,
        requires_internet: story.requires_internet,
        downloadable: story.downloadable,
        offline_capable: story.offline_capable,
        update_type: story.update_type,
        updated_at: story.updated_at,
      }));

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: { stories: metadata },
      });
    } catch (error: any) {
      console.error('Get metadata error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }

  static async getById(req: Request, res: Response) {
    try {
      const id = String(req.params.id);
      
      const story = await StoryModel.findById(id);
      if (!story) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          error: {
            code: 'STORY_001',
            message: ERROR_CODES.STORY_001,
          },
        });
      }

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: { story },
      });
    } catch (error: any) {
      console.error('Get story error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }

  static async getFullStory(req: AuthRequest, res: Response) {
    try {
      const id = String(req.params.id);
      
      // Check if story exists
      const story = await StoryModel.findById(id);
      if (!story) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          error: {
            code: 'STORY_001',
            message: ERROR_CODES.STORY_001,
          },
        });
      }

      // Check if user has access
      if (req.user) {
        const hasAccess = await StoryController.checkAccess(req.user.id, id);
        if (!hasAccess) {
          return res.status(HTTP_STATUS.FORBIDDEN).json({
            success: false,
            error: {
              code: 'STORY_002',
              message: ERROR_CODES.STORY_002,
            },
          });
        }
      }

      // Load story JSON from file
      if (!/^[a-z0-9-]+$/.test(id)) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, error: { message: 'Invalid story id' } });
      }
      const storyPath = path.join(__dirname, '../../stories', `${id}.json`);
      if (!fs.existsSync(storyPath)) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          error: {
            code: 'STORY_001',
            message: ERROR_CODES.STORY_001,
          },
        });
      }

      const storyData = JSON.parse(fs.readFileSync(storyPath, 'utf8'));

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: storyData,
      });
    } catch (error: any) {
      console.error('Get full story error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }

  static async checkAccess(userId: string, storyId: string): Promise<boolean> {
    try {
      const story = await StoryModel.findById(storyId);
      if (!story) return false;

      // Base stories are always accessible
      if (story.access_type === STORY_ACCESS_TYPES.BASE) return true;

      // Live stories require internet but are accessible
      if (story.access_type === STORY_ACCESS_TYPES.LIVE) return true;

      // Free stories are accessible
      if (story.access_type === STORY_ACCESS_TYPES.FREE) return true;

      // Check if story is purchased
      if (story.access_type === STORY_ACCESS_TYPES.PREMIUM) {
        const purchase = await PurchaseModel.findByUserAndStory(userId, storyId);
        if (purchase) return true;
      }

      // Check subscription
      if (story.access_type === STORY_ACCESS_TYPES.SUBSCRIPTION) {
        const hasSubscription = await SubscriptionModel.hasAccess(
          userId,
          story.subscription_tier
        );
        if (hasSubscription) return true;
      }

      return false;
    } catch (error) {
      console.error('Check access error:', error);
      return false;
    }
  }

  static async getAccessible(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: { message: 'Not authenticated' },
        });
      }

      const allStories = await StoryModel.findAll();
      const accessible: any[] = [];

      for (const story of allStories) {
        const hasAccess = await StoryController.checkAccess(req.user.id, story.id);
        if (hasAccess) {
          accessible.push({
            id: story.id,
            title: story.title,
            tagline: story.tagline,
            cover_image: story.cover_image,
            access_type: story.access_type,
            version: story.version,
            chapters: story.chapters,
            genre: story.genre,
            estimated_play_time: story.estimated_play_time,
          });
        }
      }

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: { stories: accessible },
      });
    } catch (error: any) {
      console.error('Get accessible stories error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }
}