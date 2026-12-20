// src/routes/index.ts
import { Router } from 'express';
import authRoutes from './authRoutes';
import storyRoutes from './storyRoutes';
import progressRoutes from './progressRoutes';
import gemRoutes from './gemRoutes';
import purchaseRoutes from './purchaseRoutes';
import syncRoutes from './syncRoutes';
import adRoutes from './adRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/stories', storyRoutes);
router.use('/progress', progressRoutes);
router.use('/gems', gemRoutes);
router.use('/purchases', purchaseRoutes);
router.use('/sync', syncRoutes);
router.use('/ads', adRoutes);

export default router;