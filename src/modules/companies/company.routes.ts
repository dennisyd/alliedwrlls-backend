import { Router } from 'express';

import { asyncHandler } from '../../middleware/async-handler.js';
import { requireRole } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/validate-request.js';
import {
  createCompany,
  listCompanies,
  updateCompany
} from './company.service.js';
import {
  createCompanySchema,
  listCompaniesQuerySchema,
  updateCompanySchema
} from './company.validators.js';

const serializeCompany = (company: any) => ({
  id: company._id?.toString?.(),
  name: company.name,
  address: company.address,
  phone: company.phone,
  email: company.email,
  taxId: company.taxId,
  logoUrl: company.logoUrl,
  isActive: company.isActive,
  createdAt: company.createdAt,
  updatedAt: company.updatedAt
});

export const companyRouter = Router();

companyRouter.use(requireRole(['ADMIN']));

companyRouter.get(
  '/',
  validateRequest({ query: listCompaniesQuerySchema }),
  asyncHandler(async (req, res) => {
    const companies = await listCompanies(req.query);
    res.json({ companies: companies.map(serializeCompany) });
  })
);

companyRouter.post(
  '/',
  validateRequest({ body: createCompanySchema }),
  asyncHandler(async (req, res) => {
    const company = await createCompany(req.body, req.authUser?.sub);
    res.status(201).json({ company: serializeCompany(company) });
  })
);

companyRouter.patch(
  '/:id',
  validateRequest({ body: updateCompanySchema }),
  asyncHandler(async (req, res) => {
    const company = await updateCompany(req.params.id, req.body, req.authUser?.sub);
    res.json({ company: serializeCompany(company) });
  })
);
