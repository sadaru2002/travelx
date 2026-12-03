import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
  eventId: string;
  userId: string;
  type: string;
  message: string;
  bookingId: string;
  readAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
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
      required: true,
      maxlength: 1000
    },
    bookingId: {
      type: String,
      required: true,
      index: true
    },
    readAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

export const NotificationModel = mongoose.model<INotification>('Notification', NotificationSchema);

