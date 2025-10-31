import { Router } from 'express';

import { authenticate } from '../middleware/auth.js';
import { healthRouter } from './routes.health.js';
import { authRouter } from '../modules/auth/auth.routes.js';
import { userRouter } from '../modules/users/user.routes.js';
import { companyRouter } from '../modules/companies/company.routes.js';
import { vendorRouter } from '../modules/vendors/vendor.routes.js';
import { purchaseOrderRouter } from '../modules/purchase-orders/purchase-order.routes.js';
import { metricsRouter } from '../modules/metrics/metrics.routes.js';
import { reportsRouter } from '../modules/reports/reports.routes.js';
import { driveRouter } from '../modules/drive/drive.routes.js';

export const router = Router();

router.use('/health', healthRouter);
router.use('/auth', authRouter);
router.use('/users', authenticate(), userRouter);
router.use('/companies', authenticate(), companyRouter);
router.use('/vendors', authenticate(), vendorRouter);
router.use('/pos', authenticate(), purchaseOrderRouter);
router.use('/metrics', authenticate(), metricsRouter);
router.use('/reports', authenticate(), reportsRouter);
router.use('/drive', authenticate(), driveRouter);
