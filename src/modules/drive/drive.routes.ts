import { Router } from 'express';

import { asyncHandler } from '../../middleware/async-handler.js';
import { requireRole } from '../../middleware/auth.js';
import { getDriveStatus } from './drive.service.js';

export const driveRouter = Router();

driveRouter.use(requireRole(['ADMIN']));

driveRouter.get(
  '/status',
  asyncHandler(async (_req, res) => {
    const status = await getDriveStatus();
    res.json({ status });
  })
);
