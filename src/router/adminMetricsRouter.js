import { Router } from 'express';
import { showMetrics } from '../controllers/adminMetricsController.js';
import { requireRole } from '../middlewares/auth.js';

export const adminMetricsRouter = Router();

// Las métricas son solo para administradores (rol admin).
adminMetricsRouter.get('/admin/metrics', requireRole('admin'), showMetrics);
