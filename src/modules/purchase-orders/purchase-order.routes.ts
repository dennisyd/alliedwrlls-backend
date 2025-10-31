import { Router } from 'express';

import { asyncHandler } from '../../middleware/async-handler.js';
import { validateRequest } from '../../middleware/validate-request.js';
import {
  createPurchaseOrderSchema,
  listPurchaseOrdersQuerySchema,
  updatePurchaseOrderSchema
} from './purchase-order.validators.js';
import {
  clonePurchaseOrder,
  createPurchaseOrder,
  ensurePdfForPurchaseOrder,
  getPurchaseOrder,
  listPurchaseOrders,
  updatePurchaseOrder
} from './purchase-order.service.js';
import { serializePurchaseOrder } from './purchase-order.presenter.js';
import {
  idempotencyMiddleware,
  persistIdempotentResponse
} from '../../middleware/idempotency.js';

export const purchaseOrderRouter = Router();

purchaseOrderRouter.get(
  '/',
  validateRequest({ query: listPurchaseOrdersQuerySchema }),
  asyncHandler(async (req, res) => {
    const {
      status,
      vendorId,
      companyId,
      dateFrom,
      dateTo,
      page,
      limit,
      q
    } = req.query as unknown as {
      status?: 'DRAFT' | 'APPROVED' | 'SENT' | 'ARCHIVED';
      vendorId?: string;
      companyId?: string;
      dateFrom?: Date;
      dateTo?: Date;
      page?: number;
      limit?: number;
      q?: string;
    };

    const result = await listPurchaseOrders({
      status,
      vendorId,
      companyId,
      dateFrom,
      dateTo,
      page,
      limit,
      q
    });
    res.json({
      ...result,
      data: result.data.map(serializePurchaseOrder)
    });
  })
);

purchaseOrderRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const po = await getPurchaseOrder(req.params.id);
    res.json({ purchaseOrder: serializePurchaseOrder(po) });
  })
);

purchaseOrderRouter.post(
  '/',
  validateRequest({ body: createPurchaseOrderSchema }),
  asyncHandler(async (req, res) => {
    const po = await createPurchaseOrder(req.body, req.authUser?.sub);
    res.status(201).json({ purchaseOrder: serializePurchaseOrder(po) });
  })
);

purchaseOrderRouter.patch(
  '/:id',
  validateRequest({ body: updatePurchaseOrderSchema }),
  asyncHandler(async (req, res) => {
    const po = await updatePurchaseOrder(req.params.id, req.body, req.authUser?.sub);
    res.json({ purchaseOrder: serializePurchaseOrder(po) });
  })
);

purchaseOrderRouter.post(
  '/:id/clone',
  asyncHandler(async (req, res) => {
    const po = await clonePurchaseOrder(req.params.id, req.authUser?.sub);
    res.status(201).json({ purchaseOrder: serializePurchaseOrder(po) });
  })
);

purchaseOrderRouter.post(
  '/:id/generate-pdf',
  idempotencyMiddleware,
  asyncHandler(async (req, res) => {
    const po = await ensurePdfForPurchaseOrder(req.params.id, req.authUser?.sub);
    const response = { purchaseOrder: serializePurchaseOrder(po) };
    await persistIdempotentResponse(req, 200, response);
    res.json(response);
  })
);
