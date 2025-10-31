import { z } from 'zod';

const addressSchema = z
  .object({
    line1: z.string().optional(),
    line2: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zip: z.string().optional(),
    country: z.string().optional(),
    phone: z.string().optional(),
    email: z.string().email().optional()
  })
  .optional();

export const createVendorSchema = z.object({
  name: z.string().min(1),
  address: addressSchema,
  phone: z.string().optional(),
  email: z.string().email().optional(),
  taxId: z.string().optional(),
  notes: z.string().optional(),
  isActive: z.boolean().optional()
});

export const updateVendorSchema = createVendorSchema.partial();

export const listVendorsQuerySchema = z.object({
  query: z.string().optional(),
  active: z.coerce.boolean().optional(),
  page: z.coerce.number().optional(),
  limit: z.coerce.number().optional()
});

export const importVendorsSchema = z.object({
  rows: z
    .array(
      z.object({
        name: z.string().min(1),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        taxId: z.string().optional(),
        address: addressSchema,
        notes: z.string().optional()
      })
    )
    .max(5000)
});
