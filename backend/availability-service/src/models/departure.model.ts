import mongoose, { Schema, Document } from 'mongoose';
import { DepartureStatus } from '@travelx/contracts';

export interface IDeparture extends Document {
  tourId: string;
  operatorId: string;
  startsAt: Date;
  capacity: number;
  heldSeats: number;
  confirmedSeats: number;
  status: DepartureStatus;
  createdAt: Date;
  updatedAt: Date;
}

const DepartureSchema = new Schema<IDeparture>(
  {
    tourId: {
      type: String,
      required: true,
      index: true
    },
    operatorId: {
      type: String,
      required: true,
      index: true
    },
    startsAt: {
      type: Date,
      required: true
    },
    capacity: {
      type: Number,
      required: true,
      min: 1
    },
    heldSeats: {
      type: Number,
      default: 0,
      min: 0
    },
    confirmedSeats: {
      type: Number,
      default: 0,
      min: 0
    },
    status: {
      type: String,
      enum: ['OPEN', 'CLOSED'],
      default: 'OPEN'
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate departures at identical times for the same tour
DepartureSchema.index({ tourId: 1, startsAt: 1 }, { unique: true });

export const DepartureModel = mongoose.model<IDeparture>('Departure', DepartureSchema);

