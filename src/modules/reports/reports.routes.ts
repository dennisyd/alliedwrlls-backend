import { Router } from 'express';

import { asyncHandler } from '../../middleware/async-handler.js';
import { purchaseOrdersByMonth, spendByVendor } from './reports.service.js';

export const reportsRouter = Router();

reportsRouter.get(
  '/spend-by-vendor',
  asyncHandler(async (req, res) => {
    const from = req.query.from ? new Date(String(req.query.from)) : undefined;
    const to = req.query.to ? new Date(String(req.query.to)) : undefined;
    const vendorId = req.query.vendorId as string | undefined;
    const format = (req.query.format as 'json' | 'csv') ?? 'json';

    const result = await spendByVendor({ from, to, vendorId, format });
    res.type(result.contentType).send(result.body);
  })
);

reportsRouter.get(
  '/pos-by-month',
  asyncHandler(async (req, res) => {
    const year = Number(req.query.year ?? new Date().getFullYear());
    const format = (req.query.format as 'json' | 'csv') ?? 'json';
    const result = await purchaseOrdersByMonth({ year, format });
    res.type(result.contentType).send(result.body);
  })
);
