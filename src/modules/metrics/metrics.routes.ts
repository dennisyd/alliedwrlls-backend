import { Router } from 'express';

import { asyncHandler } from '../../middleware/async-handler.js';
import { getOverviewMetrics } from './metrics.service.js';

export const metricsRouter = Router();

metricsRouter.get(
  '/overview',
  asyncHandler(async (req, res) => {
    const range = (req.query.range as string) ?? 'last_30d';
    const metrics = await getOverviewMetrics(range);
    res.json({ metrics });
  })
);
