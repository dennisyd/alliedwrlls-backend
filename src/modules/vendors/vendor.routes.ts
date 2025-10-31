import { Router } from 'express';

import { asyncHandler } from '../../middleware/async-handler.js';
import { requireRole } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/validate-request.js';
import {
  createVendorSchema,
  importVendorsSchema,
  listVendorsQuerySchema,
  updateVendorSchema
} from './vendor.validators.js';
import {
  createVendor,
  importVendors,
  listVendors,
  updateVendor
} from './vendor.service.js';

const serializeVendor = (vendor: any) => ({
  id: vendor._id?.toString?.(),
  name: vendor.name,
  address: vendor.address,
  phone: vendor.phone,
  email: vendor.email,
  taxId: vendor.taxId,
  notes: vendor.notes,
  isActive: vendor.isActive,
  createdAt: vendor.createdAt,
  updatedAt: vendor.updatedAt
});

export const vendorRouter = Router();

vendorRouter.get(
  '/',
  validateRequest({ query: listVendorsQuerySchema }),
  asyncHandler(async (req, res) => {
    const result = await listVendors({
      ...req.query,
      active: req.query.active as unknown as boolean | undefined
    });
    res.json({
      ...result,
      data: result.data.map(serializeVendor)
    });
  })
);

vendorRouter.post(
  '/',
  requireRole(['ADMIN']),
  validateRequest({ body: createVendorSchema }),
  asyncHandler(async (req, res) => {
    const vendor = await createVendor(req.body, req.authUser?.sub);
    res.status(201).json({ vendor: serializeVendor(vendor) });
  })
);

vendorRouter.patch(
  '/:id',
  requireRole(['ADMIN']),
  validateRequest({ body: updateVendorSchema }),
  asyncHandler(async (req, res) => {
    const vendor = await updateVendor(req.params.id, req.body, req.authUser?.sub);
    res.json({ vendor: serializeVendor(vendor) });
  })
);

vendorRouter.post(
  '/import/sheets',
  requireRole(['ADMIN']),
  validateRequest({ body: importVendorsSchema }),
  asyncHandler(async (req, res) => {
    const result = await importVendors(req.body.rows, req.authUser?.sub);
    res.json({ summary: result });
  })
);
