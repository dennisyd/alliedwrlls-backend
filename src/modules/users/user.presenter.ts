import type { User } from '../../models/user.model.js';

export const serializeUser = (user: User | (User & { _id: unknown })) => ({
  id: user._id?.toString?.() ?? '',
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  status: user.status,
  emailVerified: user.emailVerified,
  lastLoginAt: user.lastLoginAt,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt
});
