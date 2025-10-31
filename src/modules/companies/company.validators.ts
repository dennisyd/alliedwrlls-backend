import { z } from 'zod';

const addressSchema = z.object({
  line1: z.string().min(1),
  line2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().min(1),
  zip: z.string().min(1),
  country: z.string().min(1),
  phone: z.string().optional(),
  email: z.string().email().optional()
});

export const createCompanySchema = z.object({
  name: z.string().min(1),
  address: addressSchema,
  phone: z.string().optional(),
  email: z.string().email().optional(),
  taxId: z.string().optional(),
  logoUrl: z.string().url().optional(),
  isActive: z.boolean().optional()
});

export const updateCompanySchema = createCompanySchema.partial();

export const listCompaniesQuerySchema = z.object({
  isActive: z.coerce.boolean().optional()
});
