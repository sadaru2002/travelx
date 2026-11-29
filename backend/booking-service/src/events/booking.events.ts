import mongoose from 'mongoose';
import { BookingStatus } from '@travelx/contracts';

export function createOutboxEvent(
  booking: { _id: unknown; travelerId: string; tourTitle: string },
  status: BookingStatus,
  message: string
) {
  return {
    eventId: new mongoose.Types.ObjectId().toString(),
    userId: booking.travelerId,
    type: `booking.${status.toLowerCase()}`,
    message,
    bookingId: String(booking._id)
  };
}

