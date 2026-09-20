// src/routes/syncRoutes.ts
import { Router } from 'express';
import { SyncController } from '../controllers/syncController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/', authenticate, SyncController.fullSync);
router.post('/progress', authenticate, SyncController.syncProgress);
router.post('/transactions', authenticate, SyncController.syncTransactions);

export default router;