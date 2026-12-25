// src/routes/catalogRoutes.ts
import { Router } from 'express';
import { CatalogController } from '../controllers/catalogController';
import { authenticate, optionalAuth } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';

const router = Router();

router.get('/', optionalAuth, CatalogController.list);
router.post('/purchase', authenticate, rateLimit(30), CatalogController.unlockWithStorePurchase);
router.get('/:id/content', optionalAuth, rateLimit(60), CatalogController.content);
router.post('/:id/unlock', authenticate, rateLimit(30), CatalogController.unlockWithGems);

export default router;
