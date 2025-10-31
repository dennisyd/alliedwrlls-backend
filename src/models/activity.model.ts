import { Schema, Types, model } from 'mongoose';

export interface Activity {
  type: string;
  entity: { type: string; id: Types.ObjectId };
  actorUserId?: Types.ObjectId;
  metadata?: Record<string, unknown>;
  at: Date;
}

const activitySchema = new Schema<Activity>(
  {
    type: { type: String, required: true },
    entity: {
      type: {
        type: String,
        required: true
      },
      id: { type: Schema.Types.ObjectId, required: true }
    },
    actorUserId: { type: Schema.Types.ObjectId, ref: 'User' },
    metadata: Schema.Types.Mixed,
    at: { type: Date, default: Date.now }
  },
  { timestamps: false }
);

activitySchema.index({ 'entity.type': 1, 'entity.id': 1, at: -1 });

export const ActivityModel = model<Activity>('Activity', activitySchema);
