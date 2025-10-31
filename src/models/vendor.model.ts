import { Schema, model } from 'mongoose';

interface Address {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export interface Vendor {
  name: string;
  address?: Address;
  phone?: string;
  email?: string;
  taxId?: string;
  notes?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;
}

const addressSchema = new Schema<Address>(
  {
    line1: String,
    line2: String,
    city: String,
    state: String,
    zip: String,
    country: String
  },
  { _id: false }
);

const vendorSchema = new Schema<Vendor>(
  {
    name: { type: String, required: true, unique: true },
    address: addressSchema,
    phone: String,
    email: String,
    taxId: String,
    notes: String,
    isActive: { type: Boolean, default: true },
    createdBy: { type: String },
    updatedBy: { type: String }
  },
  { timestamps: true }
);

vendorSchema.index({ name: 1 });

export const VendorModel = model<Vendor>('Vendor', vendorSchema);
