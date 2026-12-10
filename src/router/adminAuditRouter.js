import { Router } from 'express';
import { listAuditLogs } from '../controllers/adminAuditController.js';
import { requireRole } from '../middlewares/auth.js';

export const adminAuditRouter = Router();

// Vista exclusiva para el rol admin (Issue #29).
adminAuditRouter.get('/admin/audit', requireRole('admin'), listAuditLogs);