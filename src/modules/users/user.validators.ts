import { z } from 'zod';

export const listUsersQuerySchema = z.object({
  page: z.coerce.number().optional(),
  limit: z.coerce.number().optional(),
  status: z.enum(['active', 'disabled']).optional(),
  role: z.enum(['ADMIN', 'STANDARD']).optional()
});

export const updateUserSchema = z.object({
  role: z.enum(['ADMIN', 'STANDARD']).optional(),
  status: z.enum(['active', 'disabled']).optional(),
  emailVerified: z.boolean().optional()
});
