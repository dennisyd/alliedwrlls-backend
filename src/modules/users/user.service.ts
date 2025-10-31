import createHttpError from 'http-errors';

import { UserModel } from '../../models/user.model.js';
import { buildPagination, createPaginatedResult } from '../../utils/pagination.js';

export const listUsers = async ({
  page,
  limit,
  status,
  role
}: {
  page?: number;
  limit?: number;
  status?: string;
  role?: string;
}) => {
  const pagination = buildPagination({ page, limit });
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (role) filter.role = role;

  const [users, total] = await Promise.all([
    UserModel.find(filter)
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),
    UserModel.countDocuments(filter)
  ]);

  return createPaginatedResult(
    users,
    total,
    pagination.page,
    pagination.limit
  );
};

export const updateUser = async ({
  userId,
  updates
}: {
  userId: string;
  updates: { role?: string; status?: string; emailVerified?: boolean };
}) => {
  const user = await UserModel.findByIdAndUpdate(userId, updates, { new: true });
  if (!user) throw createHttpError(404, 'User not found');
  return user;
};
