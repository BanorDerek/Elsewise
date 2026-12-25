// src/routes/storyRoutes.ts
import { Router } from 'express';
import { StoryController } from '../controllers/storyController';
import { authenticate, optionalAuth } from '../middleware/auth';
import { CatalogController } from '../controllers/catalogController';

const router = Router();

// Public routes
router.get('/', StoryController.getAll);
router.get('/metadata', StoryController.getMetadata);
// '/accessible' must come before '/:id' or Express treats it as a story id.
router.get('/accessible', authenticate, StoryController.getAccessible);
// The story itself, with the same rules as /api/catalog (hidden: not found; paid: owners only).
router.get('/:id', optionalAuth, CatalogController.content);
// Older apps: same access rules as /api/catalog/:id/content.
router.get('/:id/full', optionalAuth, CatalogController.content);

export default router;