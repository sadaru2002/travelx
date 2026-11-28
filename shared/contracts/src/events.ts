import type { BookingStatus } from './domain.js';

export interface BaseDomainEvent {
  eventId: string;
  eventType: string;
  occurredAt: string;
  version: string;
}

export interface BookingEventPayload {
  bookingId: string;
  travelerId: string;
  operatorId: string;
  tourId: string;
  departureId: string;
  tourTitle: string;
  departureDate: string;
  seats: number;
  totalPrice: number;
  status: BookingStatus;
  message: string;
}

export interface BookingStatusChangedEvent extends BaseDomainEvent {
  eventType:
    | 'booking.created'
    | 'booking.pending'
    | 'booking.confirmed'
    | 'booking.declined'
    | 'booking.cancelled'
    | 'booking.expired';
  payload: BookingEventPayload;
}

export interface NotificationIngestDTO {
  eventId: string;
  userId: string;
  type: string;
  message: string;
  bookingId: string;
}

