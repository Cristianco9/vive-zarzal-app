import { Router } from 'express';
import {
  downloadSupport,
  listDocuments,
  revokeDocument,
  verifyDocument,
} from '../controllers/adminDocumentController.js';
import { requirePermission } from '../middlewares/auth.js';

export const adminDocumentsRouter = Router();

// "documents:verify" solo lo tiene el rol admin (ver docs/PERMISSIONS.md).
const verifyDocuments = requirePermission('documents:verify');

adminDocumentsRouter.get('/admin/documents', verifyDocuments, listDocuments);
adminDocumentsRouter.get(
  '/admin/documents/:id/support',
  verifyDocuments,
  downloadSupport
);
adminDocumentsRouter.post(
  '/admin/documents/:id/verify',
  verifyDocuments,
  verifyDocument
);
adminDocumentsRouter.post(
  '/admin/documents/:id/revoke',
  verifyDocuments,
  revokeDocument
);
