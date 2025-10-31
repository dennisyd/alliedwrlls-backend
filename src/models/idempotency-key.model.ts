import { Schema, model } from 'mongoose';

export interface IdempotencyKey {
  key: string;
  method: string;
  path: string;
  statusCode: number;
  responseBody: Record<string, unknown> | null;
  createdAt: Date;
  expiresAt: Date;
  userId?: string;
}

const idempotencyKeySchema = new Schema<IdempotencyKey>(
  {
    key: { type: String, required: true, unique: true },
    method: { type: String, required: true },
    path: { type: String, required: true },
    statusCode: { type: Number, required: true },
    responseBody: { type: Schema.Types.Mixed, default: null },
    expiresAt: { type: Date, required: true },
    userId: { type: String }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

idempotencyKeySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const IdempotencyKeyModel = model<IdempotencyKey>(
  'IdempotencyKey',
  idempotencyKeySchema
);
