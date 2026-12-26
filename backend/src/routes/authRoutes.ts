// src/routes/authRoutes.ts
import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { AccountController } from '../controllers/accountController';
import { authenticate } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';

const router = Router();

// Public routes (with rate limiting)
router.post('/register', rateLimit(10), AuthController.register);
router.post('/login', rateLimit(10), AuthController.login);
router.post('/device', rateLimit(20), AccountController.device);
// Optional sign-in: link Apple / Google / Game Center to the guest account,
// or sign this device in to the player that owns one.
router.post('/link', rateLimit(20), authenticate, AccountController.link);
router.post('/signin', rateLimit(20), AccountController.signIn);
router.get('/account', authenticate, AccountController.me);
router.delete('/account', rateLimit(5), authenticate, AccountController.remove);
router.get('/save', authenticate, AccountController.getSave);
router.put('/save', rateLimit(60), authenticate, AccountController.putSave);

// Protected routes
router.get('/me', authenticate, AuthController.getMe);
router.post('/logout', authenticate, AuthController.logout);
router.post('/refresh', authenticate, AuthController.refresh);

export default router;