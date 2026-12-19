// src/routes/storyRoutes.ts
import { Router } from 'express';
import { StoryController } from '../controllers/storyController';
import { authenticate, optionalAuth } from '../middleware/auth';

const router = Router();

// Public routes
router.get('/', StoryController.getAll);
router.get('/metadata', StoryController.getMetadata);
// '/accessible' must come before '/:id' or Express treats it as a story id.
router.get('/accessible', authenticate, StoryController.getAccessible);
router.get('/:id', optionalAuth, StoryController.getById);
router.get('/:id/full', authenticate, StoryController.getFullStory);

export default router;