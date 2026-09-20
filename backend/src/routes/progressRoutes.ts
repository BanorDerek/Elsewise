// src/routes/progressRoutes.ts
import { Router } from 'express';
import { ProgressController } from '../controllers/progressController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, ProgressController.getAll);
router.get('/:storyId', authenticate, ProgressController.getByStory);
router.post('/:storyId', authenticate, ProgressController.save);
router.delete('/:storyId', authenticate, ProgressController.delete);
router.post('/:storyId/complete', authenticate, ProgressController.complete);

export default router;