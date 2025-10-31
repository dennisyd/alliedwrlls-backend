import { Schema, model } from 'mongoose';

export type UserRole = 'ADMIN' | 'STANDARD';
export type UserStatus = 'active' | 'disabled';

export interface User {
  fullName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  lastLoginAt?: Date;
  resetToken?: string;
  resetTokenExpiresAt?: Date;
  emailVerifyToken?: string;
  emailVerifyExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<User>(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['ADMIN', 'STANDARD'], default: 'STANDARD' },
    status: { type: String, enum: ['active', 'disabled'], default: 'active' },
    emailVerified: { type: Boolean, default: false },
    lastLoginAt: Date,
    resetToken: String,
    resetTokenExpiresAt: Date,
    emailVerifyToken: String,
    emailVerifyExpiresAt: Date
  },
  {
    timestamps: true
  }
);

export const UserModel = model<User>('User', userSchema);
