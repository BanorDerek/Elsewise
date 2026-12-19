// src/routes/gemRoutes.ts
// There is deliberately no "earn" route: the app cannot give itself gems.
import { Router } from 'express';
import { GemController } from '../controllers/gemController';
import { authenticate } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';

const router = Router();

router.get('/balance', authenticate, GemController.getBalance);
router.post('/spend', authenticate, rateLimit(60), GemController.spend);
router.post('/sync', authenticate, rateLimit(30), GemController.sync);
router.post('/chapter-reward', authenticate, rateLimit(20), GemController.claimChapterReward);
router.get('/history', authenticate, GemController.getHistory);
router.post('/daily', authenticate, rateLimit(5), GemController.claimDailyReward);

export default router;
