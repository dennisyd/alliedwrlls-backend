import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

const lineItemSchema = z.object({
  sku: z.string().optional(),
  description: z.string().min(1),
  quantity: z.number().positive(),
  unit: z.string().min(1),
  unitPrice: z.number().nonnegative()
});

const taxSchema = z.object({
  name: z.string().min(1),
  rate: z.number().nonnegative()
});

const addressSnapshotSchema = z.object({
  name: z.string().optional(),
  line1: z.string().min(1),
  line2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().min(1),
  zip: z.string().min(1),
  country: z.string().min(1),
  phone: z.string().optional(),
  email: z.string().email().optional()
});

export const createPurchaseOrderSchema = z.object({
  companyId: objectId,
  vendorId: objectId,
  issueDate: z.coerce.date(),
  dueDate: z.coerce.date().optional(),
  currency: z.string().default('USD'),
  shipTo: addressSnapshotSchema,
  billTo: addressSnapshotSchema.optional(),
  terms: z.string().optional(),
  notes: z.string().optional(),
  lineItems: z.array(lineItemSchema).min(1),
  discount: z.number().nonnegative().optional(),
  shipping: z.number().nonnegative().optional(),
  taxes: z.array(taxSchema).optional()
});

export const updatePurchaseOrderSchema =
  createPurchaseOrderSchema.partial().extend({
    status: z.enum(['DRAFT', 'APPROVED', 'SENT', 'ARCHIVED']).optional()
  });

export const listPurchaseOrdersQuerySchema = z.object({
  status: z.enum(['DRAFT', 'APPROVED', 'SENT', 'ARCHIVED']).optional(),
  vendorId: objectId.optional(),
  companyId: objectId.optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
  q: z.string().optional(),
  page: z.coerce.number().optional(),
  limit: z.coerce.number().optional()
});
