// src/routes/adRoutes.ts
import { Router } from 'express';
import { AdController } from '../controllers/adController';
import { authenticate } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';

const router = Router();

// No rate limit: callbacks come from a few Google servers, and the signature check refuses fakes.
router.get('/ssv', AdController.ssv);
router.get('/status', authenticate, AdController.status);
router.post('/dev-reward', authenticate, rateLimit(20), AdController.devReward);

export default router;
