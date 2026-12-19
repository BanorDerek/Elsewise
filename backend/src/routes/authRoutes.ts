// src/routes/authRoutes.ts
import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';

const router = Router();

// Public routes (with rate limiting)
router.post('/register', rateLimit(10), AuthController.register);
router.post('/login', rateLimit(10), AuthController.login);
router.post('/device', rateLimit(20), AuthController.device);

// Protected routes
router.get('/me', authenticate, AuthController.getMe);
router.post('/logout', authenticate, AuthController.logout);
router.post('/refresh', authenticate, AuthController.refresh);

export default router;