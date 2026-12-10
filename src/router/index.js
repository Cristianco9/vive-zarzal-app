import { Router } from 'express';
import { authRouter } from './authRouter.js';
import { userRouter } from './userRouter.js';
import { documentRouter } from './documentRouter.js';
import { locationRouter } from './locationRouter.js';
import { publicationRouter } from './publicationRouter.js';
import { interactionRouter } from './interactionRouter.js';
import { adminRouter } from './adminRouter.js';
import { adminUsersRouter } from './adminUsersRouter.js';
import { adminReportsRouter } from './adminReportsRouter.js';
import { adminDocumentsRouter } from './adminDocumentsRouter.js';
import { addressRouter } from './addressRouter.js';
import { adminMetricsRouter } from './adminMetricsRouter.js';
import { adminAuditRouter } from './adminAuditRouter.js';

const router = Router();

router.use(authRouter);
router.use(userRouter);
router.use(documentRouter);
router.use(locationRouter);
router.use(publicationRouter);
router.use(interactionRouter);
router.use(adminRouter);
router.use(adminUsersRouter);
router.use(adminReportsRouter);
router.use(adminDocumentsRouter);
router.use(addressRouter);
router.use(adminMetricsRouter);
router.use(adminAuditRouter);

export default router;