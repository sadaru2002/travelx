import mongoose, { Schema, Document } from 'mongoose';
import { TourCategory, TOUR_CATEGORIES, TourImageDataUrlSchema } from '@travelx/contracts';

export interface ITour extends Document {
  operatorId: string;
  title: string;
  destination: string;
  meetingLocation: string;
  description: string;
  imageDataUrl: string | null;
  category: TourCategory;
  durationHours: number;
  price: number;
  currency: string;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TourSchema = new Schema<ITour>(
  {
    operatorId: {
      type: String,
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    destination: {
      type: String,
      required: true,
      trim: true,
      index: true,
      maxlength: 100
    },
    meetingLocation: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    },
    imageDataUrl: {
      type: String,
      default: null,
      validate: (value: string | null) => value === null || TourImageDataUrlSchema.safeParse(value).success
    },
    category: {
      type: String,
      enum: TOUR_CATEGORIES,
      required: true,
      index: true
    },
    durationHours: {
      type: Number,
      required: true,
      min: 0.5,
      max: 240
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    currency: {
      type: String,
      default: 'LKR'
    },
    published: {
      type: Boolean,
      default: false,
      index: true
    }
  },
  {
    timestamps: true
  }
);

export const TourModel = mongoose.model<ITour>('Tour', TourSchema);

