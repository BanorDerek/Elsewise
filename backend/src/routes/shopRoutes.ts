import { Router } from 'express';
import { ShopController } from '../controllers/shopController';
import { rateLimit } from '../middleware/rateLimit';

const router = Router();

router.get('/packs', ShopController.packs);
router.get('/player/:playerId', rateLimit(30), ShopController.player);
router.post('/checkout', rateLimit(10), ShopController.checkout);
router.get('/orders/:reference', rateLimit(60), ShopController.order);
router.post('/paystack/webhook', ShopController.webhook);

export default router;
