import { Schema, Types, model } from 'mongoose';

export type PurchaseOrderStatus = 'DRAFT' | 'APPROVED' | 'SENT' | 'ARCHIVED';

interface AddressSnapshot {
  name?: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone?: string;
  email?: string;
}

interface LineItem {
  sku?: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  lineTotal: number;
}

interface TaxLine {
  name: string;
  rate: number;
  amount: number;
}

interface PdfInfo {
  driveFileId?: string;
  driveWebViewLink?: string;
  drivePath?: string;
}

interface AuditEntry {
  at: Date;
  byUserId: Types.ObjectId;
  action: string;
  payload?: Record<string, unknown>;
}

export interface PurchaseOrder {
  poNumber: string;
  companyId: Types.ObjectId;
  vendorId: Types.ObjectId;
  issueDate: Date;
  dueDate?: Date;
  currency: string;
  shipTo: AddressSnapshot;
  billTo?: AddressSnapshot;
  terms?: string;
  notes?: string;
  lineItems: LineItem[];
  subTotal: number;
  discount: number;
  shipping: number;
  taxes: TaxLine[];
  grandTotal: number;
  status: PurchaseOrderStatus;
  pdf: PdfInfo;
  sourcePoId?: Types.ObjectId;
  audit: AuditEntry[];
  createdAt: Date;
  updatedAt: Date;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
}

const addressSchema = new Schema<AddressSnapshot>(
  {
    name: String,
    line1: { type: String, required: true },
    line2: String,
    city: { type: String, required: true },
    state: { type: String, required: true },
    zip: { type: String, required: true },
    country: { type: String, required: true },
    phone: String,
    email: String
  },
  { _id: false }
);

const lineItemSchema = new Schema<LineItem>(
  {
    sku: String,
    description: { type: String, required: true },
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const taxSchema = new Schema<TaxLine>(
  {
    name: { type: String, required: true },
    rate: { type: Number, required: true },
    amount: { type: Number, required: true }
  },
  { _id: false }
);

const pdfSchema = new Schema<PdfInfo>(
  {
    driveFileId: String,
    driveWebViewLink: String,
    drivePath: String
  },
  { _id: false }
);

const auditSchema = new Schema<AuditEntry>(
  {
    at: { type: Date, default: Date.now },
    byUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true },
    payload: Schema.Types.Mixed
  },
  { _id: false }
);

const purchaseOrderSchema = new Schema<PurchaseOrder>(
  {
    poNumber: { type: String, required: true, unique: true },
    companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    vendorId: { type: Schema.Types.ObjectId, ref: 'Vendor', required: true },
    issueDate: { type: Date, required: true },
    dueDate: Date,
    currency: { type: String, default: 'USD' },
    shipTo: { type: addressSchema, required: true },
    billTo: addressSchema,
    terms: String,
    notes: String,
    lineItems: { type: [lineItemSchema], required: true, default: [] },
    subTotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    shipping: { type: Number, default: 0, min: 0 },
    taxes: { type: [taxSchema], default: [] },
    grandTotal: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['DRAFT', 'APPROVED', 'SENT', 'ARCHIVED'],
      default: 'DRAFT'
    },
    pdf: { type: pdfSchema, default: {} },
    sourcePoId: { type: Schema.Types.ObjectId, ref: 'PurchaseOrder' },
    audit: { type: [auditSchema], default: [] },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

purchaseOrderSchema.index({ poNumber: 1 }, { unique: true });
purchaseOrderSchema.index({ vendorId: 1 });
purchaseOrderSchema.index({ issueDate: -1 });
purchaseOrderSchema.index({ status: 1, issueDate: -1 });
purchaseOrderSchema.index({ vendorId: 1, issueDate: -1 });
purchaseOrderSchema.index({ 'lineItems.description': 'text' });

export const PurchaseOrderModel = model<PurchaseOrder>(
  'PurchaseOrder',
  purchaseOrderSchema
);
