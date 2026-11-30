import mongoose, { Schema, Document, Types } from 'mongoose';
import { HoldStatus } from '@travelx/contracts';

export interface IHold extends Document {
  bookingId: string;
  departureId: Types.ObjectId;
  seats: number;
  status: HoldStatus;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const HoldSchema = new Schema<IHold>(
  {
    bookingId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    departureId: {
      type: Schema.Types.ObjectId,
      ref: 'Departure',
      required: true,
      index: true
    },
    seats: {
      type: Number,
      required: true,
      min: 1
    },
    status: {
      type: String,
      enum: ['HELD', 'COMMITTED', 'RELEASED', 'EXPIRED'],
      required: true,
      default: 'HELD'
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true
    }
  },
  {
    timestamps: true
  }
);

export const HoldModel = mongoose.model<IHold>('Hold', HoldSchema);

