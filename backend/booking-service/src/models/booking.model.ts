import mongoose, { Schema, Document } from 'mongoose';
import { BookingStatus } from '@travelx/contracts';

export interface IBooking extends Document {
  travelerId: string;
  operatorId: string;
  tourId: string;
  departureId: string;
  seats: number;
  totalPrice: number;
  tourTitle: string;
  departureDate: Date;
  status: BookingStatus;
  idempotencyKey: string;
  expiresAt?: Date;
  lastError?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    travelerId: {
      type: String,
      required: true,
      index: true
    },
    operatorId: {
      type: String,
      required: true,
      index: true
    },
    tourId: {
      type: String,
      required: true
    },
    departureId: {
      type: String,
      required: true
    },
    seats: {
      type: Number,
      required: true,
      min: 1
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0
    },
    tourTitle: {
      type: String,
      required: true
    },
    departureDate: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      enum: [
        'CREATING',
        'PENDING',
        'CONFIRMING',
        'CONFIRMED',
        'DECLINING',
        'DECLINED',
        'CANCELLING',
        'CANCELLED',
        'EXPIRED',
        'FAILED',
        'NEEDS_REVIEW'
      ],
      required: true,
      index: true
    },
    idempotencyKey: {
      type: String,
      required: true
    },
    expiresAt: {
      type: Date
    },
    lastError: {
      type: String
    }
  },
  {
    timestamps: true
  }
);

// Idempotent submission: enforce uniqueness per traveler and idempotency key
BookingSchema.index({ travelerId: 1, idempotencyKey: 1 }, { unique: true });

export const BookingModel = mongoose.model<IBooking>('Booking', BookingSchema);

