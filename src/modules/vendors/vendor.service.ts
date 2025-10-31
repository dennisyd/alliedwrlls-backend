import createHttpError from 'http-errors';
import { FilterQuery } from 'mongoose';

import { VendorModel } from '../../models/vendor.model.js';
import { buildPagination, createPaginatedResult } from '../../utils/pagination.js';

export const listVendors = async ({
  query,
  active,
  page,
  limit
}: {
  query?: string;
  active?: boolean;
  page?: number;
  limit?: number;
}) => {
  const pagination = buildPagination({ page, limit });
  const filter: FilterQuery<unknown> = {};
  if (typeof active === 'boolean') filter.isActive = active;
  if (query) {
    filter.$or = [
      { name: new RegExp(query, 'i') },
      { 'address.city': new RegExp(query, 'i') },
      { notes: new RegExp(query, 'i') }
    ];
  }

  const [vendors, total] = await Promise.all([
    VendorModel.find(filter)
      .sort({ name: 1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),
    VendorModel.countDocuments(filter)
  ]);

  return createPaginatedResult(vendors, total, pagination.page, pagination.limit);
};

export const createVendor = async (
  data: Record<string, unknown> & { name: string },
  userId?: string
) => {
  return VendorModel.create({
    ...data,
    createdBy: userId
  });
};

export const updateVendor = async (
  vendorId: string,
  updates: Record<string, unknown>,
  userId?: string
) => {
  const vendor = await VendorModel.findByIdAndUpdate(
    vendorId,
    { ...updates, updatedBy: userId },
    { new: true }
  );
  if (!vendor) throw createHttpError(404, 'Vendor not found');
  return vendor;
};

export const importVendors = async (
  rows: Array<Record<string, unknown>>,
  userId?: string
) => {
  const deduped = rows.filter((row, index, self) => {
    const name = String(row.name).toLowerCase();
    return self.findIndex((r) => String(r.name).toLowerCase() === name) === index;
  });

  const payload = deduped.map((row) => ({
    ...row,
    isActive: true,
    createdBy: userId
  }));

  const result = await VendorModel.insertMany(payload, { ordered: false });
  return { inserted: result.length };
};
