import type { PurchaseOrder } from '../../models/purchase-order.model.js';

const serializeRef = (doc: any) => {
  if (!doc) return undefined;
  if (typeof doc === 'string') return { id: doc };
  return {
    id: doc._id?.toString?.(),
    name: doc.name,
    email: doc.email
  };
};

export const serializePurchaseOrder = (po: PurchaseOrder | any) => ({
  id: po._id?.toString?.(),
  poNumber: po.poNumber,
  companyId: po.companyId?._id ? po.companyId._id.toString() : po.companyId?.toString?.(),
  vendorId: po.vendorId?._id ? po.vendorId._id.toString() : po.vendorId?.toString?.(),
  company: serializeRef(po.companyId),
  vendor: serializeRef(po.vendorId),
  issueDate: po.issueDate,
  dueDate: po.dueDate,
  currency: po.currency,
  shipTo: po.shipTo,
  billTo: po.billTo,
  terms: po.terms,
  notes: po.notes,
  lineItems: po.lineItems,
  subTotal: po.subTotal,
  discount: po.discount,
  shipping: po.shipping,
  taxes: po.taxes,
  grandTotal: po.grandTotal,
  status: po.status,
  pdf: po.pdf,
  sourcePoId: po.sourcePoId?.toString?.(),
  audit: po.audit,
  createdAt: po.createdAt,
  updatedAt: po.updatedAt
});
