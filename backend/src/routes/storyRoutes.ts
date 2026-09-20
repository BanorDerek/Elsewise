// src/routes/storyRoutes.ts
import { Router } from 'express';
import { StoryController } from '../controllers/storyController';
import { authenticate, optionalAuth } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';

const router = Router();

// Public routes
router.get('/', StoryController.getAll);
router.get('/metadata', StoryController.getMetadata);
router.get('/:id', optionalAuth, StoryController.getById);

// Protected routes
router.get('/:id/full', authenticate, StoryController.getFullStory);
router.get('/accessible', authenticate, StoryController.getAccessible);

export default router;