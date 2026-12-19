// src/routes/purchaseRoutes.ts
import { Router } from 'express';
import { PurchaseController } from '../controllers/purchaseController';
import { authenticate } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';

const router = Router();

router.post('/story', authenticate, PurchaseController.purchaseStory);
router.post('/gems', authenticate, rateLimit(30), PurchaseController.verifyGemPurchase);
router.get('/', authenticate, PurchaseController.getPurchases);
router.get('/:storyId/check', authenticate, PurchaseController.checkPurchase);

export default router;