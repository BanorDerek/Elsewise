// src/routes/purchaseRoutes.ts
import { Router } from 'express';
import { PurchaseController } from '../controllers/purchaseController';
import { authenticate } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';
import { CatalogController } from '../controllers/catalogController';

const router = Router();

// Older apps sent { storyId }; unlocking now goes through the catalog's gem price.
router.post('/story', authenticate, (req, res) => {
  (req.params as Record<string, string>).id = String(req.body?.storyId ?? '');
  return CatalogController.unlockWithGems(req, res);
});
router.post('/gems', authenticate, rateLimit(30), PurchaseController.verifyGemPurchase);
router.get('/', authenticate, PurchaseController.getPurchases);
router.get('/:storyId/check', authenticate, PurchaseController.checkPurchase);

export default router;