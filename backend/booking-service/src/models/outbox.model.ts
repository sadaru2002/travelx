import mongoose, { Schema, Document } from 'mongoose';

export interface IOutbox extends Document {
  eventId: string;
  userId: string;
  type: string;
  message: string;
  bookingId: string;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const OutboxSchema = new Schema<IOutbox>(
  {
    eventId: {
      type: String,
      unique: true,
      required: true,
      index: true
    },
    userId: {
      type: String,
      required: true,
      index: true
    },
    type: {
      type: String,
      required: true
    },
    message: {
      type: String,
      required: true
    },
    bookingId: {
      type: String,
      required: true
    },
    publishedAt: {
      type: Date,
      index: true
    }
  },
  {
    timestamps: true
  }
);

export const OutboxModel = mongoose.model<IOutbox>('Outbox', OutboxSchema);

