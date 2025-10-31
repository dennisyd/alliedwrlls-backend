import createHttpError from 'http-errors';
import { FilterQuery, Types } from 'mongoose';

import { CounterModel } from '../../models/counter.model.js';
import {
  PurchaseOrderModel,
  PurchaseOrder,
  PurchaseOrderStatus
} from '../../models/purchase-order.model.js';
import { CompanyModel } from '../../models/company.model.js';
import { VendorModel } from '../../models/vendor.model.js';
import { ActivityModel } from '../../models/activity.model.js';
import { computeTotals } from '../../utils/purchase-order.js';
import { buildPagination, createPaginatedResult } from '../../utils/pagination.js';
import { generatePurchaseOrderPdf } from '../../utils/pdf/generator.js';
import { buildDrivePath } from '../../utils/drive/path-builder.js';
import {
  deleteDriveFile,
  ensureFolderTree,
  uploadPdfToDrive
} from '../drive/drive.service.js';

const COUNTER_ID = 'poNumber';

const formatPoNumber = (seq: number) =>
  `PO-${new Date().getUTCFullYear()}-${seq.toString().padStart(5, '0')}`;

const getNextPoNumber = async () => {
  const counter = await CounterModel.findByIdAndUpdate(
    COUNTER_ID,
    { $inc: { seq: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  return formatPoNumber(counter.seq);
};

const appendAudit = async (
  purchaseOrderId: Types.ObjectId,
  entry: { byUserId?: string; action: string; payload?: Record<string, unknown> }
) => {
  await PurchaseOrderModel.findByIdAndUpdate(purchaseOrderId, {
    $push: {
      audit: {
        at: new Date(),
        byUserId: entry.byUserId,
        action: entry.action,
        payload: entry.payload
      }
    }
  });

  await ActivityModel.create({
    type: entry.action,
    entity: { type: 'purchaseOrder', id: purchaseOrderId },
    actorUserId: entry.byUserId,
    metadata: entry.payload,
    at: new Date()
  });
};

const recalcTotals = (
  payload: Partial<PurchaseOrder> & {
    lineItems?: PurchaseOrder['lineItems'];
    discount?: number;
    shipping?: number;
    taxes?: PurchaseOrder['taxes'];
  }
) => {
  if (!payload.lineItems) return payload;
  const totals = computeTotals({
    lineItems: payload.lineItems,
    discount: payload.discount,
    shipping: payload.shipping,
    taxes: payload.taxes?.map((tax) => ({ name: tax.name, rate: tax.rate }))
  });
  return {
    ...payload,
    lineItems: totals.lineItems,
    subTotal: totals.subTotal,
    discount: totals.discount,
    shipping: totals.shipping,
    taxes: totals.taxes,
    grandTotal: totals.grandTotal
  };
};

export const createPurchaseOrder = async (
  payload: Omit<PurchaseOrder, 'poNumber' | 'status' | 'audit' | 'pdf'> & {
    status?: PurchaseOrderStatus;
  },
  userId?: string
) => {
  const poNumber = await getNextPoNumber();
  const totals = recalcTotals(payload);
  const purchaseOrder = await PurchaseOrderModel.create({
    ...totals,
    poNumber,
    status: payload.status ?? 'DRAFT',
    pdf: {},
    audit: [
      {
        at: new Date(),
        byUserId: userId ? new Types.ObjectId(userId) : undefined,
        action: 'PO_CREATED'
      }
    ],
    createdBy: userId,
    updatedBy: userId
  });

  await ActivityModel.create({
    type: 'PO_CREATED',
    entity: { type: 'purchaseOrder', id: purchaseOrder._id },
    actorUserId: userId,
    metadata: { poNumber },
    at: new Date()
  });

  return purchaseOrder;
};

export const updatePurchaseOrder = async (
  purchaseOrderId: string,
  updates: Partial<PurchaseOrder>,
  userId?: string
) => {
  const existing = await PurchaseOrderModel.findById(purchaseOrderId);
  if (!existing) throw createHttpError(404, 'PO not found');

  const recalculated = recalcTotals({
    ...existing.toObject(),
    ...updates
  });

  existing.set({
    ...recalculated,
    updatedBy: userId
  });
  await existing.save();

  await appendAudit(existing._id, {
    byUserId: userId,
    action: 'PO_UPDATED',
    payload: { updates }
  });

  return existing;
};

export const listPurchaseOrders = async ({
  status,
  vendorId,
  companyId,
  dateFrom,
  dateTo,
  q,
  page,
  limit
}: {
  status?: PurchaseOrderStatus;
  vendorId?: string;
  companyId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  q?: string;
  page?: number;
  limit?: number;
}) => {
  const pagination = buildPagination({ page, limit });
  const filter: FilterQuery<PurchaseOrder> = {};
  if (status) filter.status = status;
  if (vendorId) filter.vendorId = new Types.ObjectId(vendorId);
  if (companyId) filter.companyId = new Types.ObjectId(companyId);
  if (dateFrom || dateTo) {
    filter.issueDate = {};
    if (dateFrom) filter.issueDate.$gte = dateFrom;
    if (dateTo) filter.issueDate.$lte = dateTo;
  }
  if (q) {
    filter.$or = [
      { poNumber: new RegExp(q, 'i') },
      { notes: new RegExp(q, 'i') },
      { terms: new RegExp(q, 'i') }
    ];
  }

  const [data, total] = await Promise.all([
    PurchaseOrderModel.find(filter)
      .sort({ issueDate: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .populate('vendorId', 'name email')
      .populate('companyId', 'name')
      .lean({ virtuals: true }),
    PurchaseOrderModel.countDocuments(filter)
  ]);

  return createPaginatedResult(data, total, pagination.page, pagination.limit);
};

export const getPurchaseOrder = async (id: string) => {
  const purchaseOrder = await PurchaseOrderModel.findById(id)
    .populate('vendorId', 'name email')
    .populate('companyId', 'name')
    .lean({ virtuals: true });
  if (!purchaseOrder) throw createHttpError(404, 'PO not found');
  return purchaseOrder;
};

export const clonePurchaseOrder = async (id: string, userId?: string) => {
  const existing = await PurchaseOrderModel.findById(id).lean();
  if (!existing) throw createHttpError(404, 'PO not found');

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { _id, createdAt, updatedAt, pdf, audit, ...rest } = existing;

  const payload = {
    ...rest,
    issueDate: new Date(),
    status: 'DRAFT' as PurchaseOrderStatus,
    sourcePoId: existing._id,
    createdAt: undefined,
    updatedAt: undefined,
    pdf: {},
    audit: []
  };

  const cloned = await createPurchaseOrder(payload as any, userId);
  await appendAudit(cloned._id, {
    byUserId: userId,
    action: 'PO_CLONED',
    payload: { from: id }
  });
  return cloned;
};

export const ensurePdfForPurchaseOrder = async (id: string, userId?: string) => {
  const purchaseOrder = await PurchaseOrderModel.findById(id);
  if (!purchaseOrder) throw createHttpError(404, 'PO not found');

  const [company, vendor] = await Promise.all([
    CompanyModel.findById(purchaseOrder.companyId).lean(),
    VendorModel.findById(purchaseOrder.vendorId).lean()
  ]);

  if (!company) throw createHttpError(400, 'Company missing');
  if (!vendor) throw createHttpError(400, 'Vendor missing');

  const buffer = await generatePurchaseOrderPdf({
    purchaseOrder: purchaseOrder.toObject(),
    company,
    vendor
  });

  const { segments, filename, fullPath } = buildDrivePath({
    issueDate: purchaseOrder.issueDate,
    vendorName: vendor.name,
    poNumber: purchaseOrder.poNumber
  });

  const folderId = await ensureFolderTree(segments);

  let uploaded;
  try {
    uploaded = await uploadPdfToDrive({
      buffer,
      name: filename,
      folderId
    });
  } catch (error) {
    throw createHttpError(500, `Drive upload failed: ${String(error)}`);
  }

  purchaseOrder.pdf = {
    driveFileId: uploaded.id ?? purchaseOrder.pdf.driveFileId,
    driveWebViewLink: uploaded.webViewLink ?? purchaseOrder.pdf.driveWebViewLink,
    drivePath: fullPath
  };
  try {
    await purchaseOrder.save();
  } catch (error) {
    await deleteDriveFile(uploaded.id ?? undefined);
    throw error;
  }

  await appendAudit(purchaseOrder._id, {
    byUserId: userId,
    action: 'PO_PDF_GENERATED',
    payload: { driveFileId: uploaded.id }
  });

  return purchaseOrder;
};
