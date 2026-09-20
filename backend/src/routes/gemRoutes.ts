// src/routes/gemRoutes.ts
import { Router } from 'express';
import { GemController } from '../controllers/gemController';
import { authenticate } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';

const router = Router();

router.get('/balance', authenticate, GemController.getBalance);
router.post('/spend', authenticate, rateLimit(20), GemController.spend);
router.post('/earn', authenticate, rateLimit(10), GemController.earn);
router.get('/history', authenticate, GemController.getHistory);
router.post('/sync', authenticate, GemController.sync);
router.post('/daily', authenticate, rateLimit(1), GemController.claimDailyReward);

export default router;