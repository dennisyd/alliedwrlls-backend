import { Schema, model } from 'mongoose';

export interface Counter {
  _id: string;
  seq: number;
  updatedAt: Date;
}

const counterSchema = new Schema<Counter>(
  {
    _id: { type: String, required: true },
    seq: { type: Number, required: true }
  },
  { timestamps: { createdAt: false, updatedAt: true } }
);

export const CounterModel = model<Counter>('Counter', counterSchema);
