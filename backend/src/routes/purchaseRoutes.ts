// src/routes/purchaseRoutes.ts
import { Router } from 'express';
import { PurchaseController } from '../controllers/purchaseController';
import { authenticate } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';
import { CatalogController } from '../controllers/catalogController';
import { handleAppleNotification } from '../services/refunds';
import { PurchaseVerificationError } from '../services/storeVerifier';

const router = Router();

// Older apps sent { storyId }; unlocking now goes through the catalog's gem price.
router.post('/story', authenticate, (req, res) => {
  (req.params as Record<string, string>).id = String(req.body?.storyId ?? '');
  return CatalogController.unlockWithGems(req, res);
});
router.post('/gems', authenticate, rateLimit(30), PurchaseController.verifyGemPurchase);
// App Store Server Notifications v2 (refunds). Signed by Apple; checked before use.
router.post('/apple/notifications', async (req, res) => {
  const signedPayload = req.body?.signedPayload;
  if (typeof signedPayload !== 'string') return res.sendStatus(400);
  try {
    const done = await handleAppleNotification(signedPayload);
    console.log(`[apple notification] ${done}`);
    return res.sendStatus(200);
  } catch (e) {
    if (e instanceof PurchaseVerificationError) {
      console.warn(`[apple notification] refused: ${e.message}`);
      return res.sendStatus(400);
    }
    console.error('[apple notification] error', e);
    return res.sendStatus(500); // Apple retries
  }
});
router.get('/', authenticate, PurchaseController.getPurchases);
router.get('/:storyId/check', authenticate, PurchaseController.checkPurchase);

export default router;