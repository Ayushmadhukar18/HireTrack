import { Router } from 'express';
import mongoose from 'mongoose';
import { getStats } from '../controllers/stats.controller.js';
import { requireAuth } from '../middleware/auth.js';
import applicationRoutes from './application.routes.js';
import authRoutes from './auth.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res
    .status(dbUp ? 200 : 503)
    .json({ status: dbUp ? 'ok' : 'degraded', db: dbUp ? 'up' : 'down', uptime: process.uptime() });
});

router.use('/auth', authRoutes);
router.use('/applications', applicationRoutes);
router.get('/stats', requireAuth, getStats);

export default router;
