export interface AvailabilityEvent {
  type: 'departure.created' | 'hold.created' | 'hold.committed' | 'hold.released' | 'hold.expired';
  departureId: string;
  bookingId?: string;
  seats?: number;
  timestamp: string;
}

export class AvailabilityEventEmitter {
  emit(event: AvailabilityEvent): void {
    console.log(
      `[availability-service:event] ${event.type} -> Dep: ${event.departureId}` +
        (event.bookingId ? ` Booking: ${event.bookingId} Seats: ${event.seats}` : '')
    );
  }
}

export const availabilityEventEmitter = new AvailabilityEventEmitter();

