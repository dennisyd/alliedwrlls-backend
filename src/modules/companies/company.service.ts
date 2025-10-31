import createHttpError from 'http-errors';

import { CompanyModel } from '../../models/company.model.js';

export const listCompanies = async ({ isActive }: { isActive?: boolean }) => {
  const filter: Record<string, unknown> = {};
  if (typeof isActive === 'boolean') filter.isActive = isActive;
  return CompanyModel.find(filter).sort({ name: 1 }).lean();
};

export const createCompany = async (
  data: Record<string, unknown> & { name: string },
  userId?: string
) => {
  return CompanyModel.create({
    ...data,
    createdBy: userId
  });
};

export const updateCompany = async (
  companyId: string,
  updates: Record<string, unknown>,
  userId?: string
) => {
  const company = await CompanyModel.findByIdAndUpdate(
    companyId,
    { ...updates, updatedBy: userId },
    { new: true }
  );
  if (!company) throw createHttpError(404, 'Company not found');
  return company;
};
