// src/routes/purchaseRoutes.ts
import { Router } from 'express';
import { PurchaseController } from '../controllers/purchaseController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/story', authenticate, PurchaseController.purchaseStory);
router.get('/', authenticate, PurchaseController.getPurchases);
router.get('/:storyId/check', authenticate, PurchaseController.checkPurchase);

export default router;