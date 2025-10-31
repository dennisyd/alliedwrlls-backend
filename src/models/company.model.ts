import { Schema, model } from 'mongoose';

interface Address {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export interface Company {
  name: string;
  address: Address;
  phone?: string;
  email?: string;
  taxId?: string;
  logoUrl?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;
}

const addressSchema = new Schema<Address>(
  {
    line1: { type: String, required: true },
    line2: String,
    city: { type: String, required: true },
    state: { type: String, required: true },
    zip: { type: String, required: true },
    country: { type: String, required: true }
  },
  { _id: false }
);

const companySchema = new Schema<Company>(
  {
    name: { type: String, required: true, unique: true },
    address: { type: addressSchema, required: true },
    phone: String,
    email: String,
    taxId: String,
    logoUrl: String,
    isActive: { type: Boolean, default: true },
    createdBy: { type: String },
    updatedBy: { type: String }
  },
  { timestamps: true }
);

export const CompanyModel = model<Company>('Company', companySchema);
