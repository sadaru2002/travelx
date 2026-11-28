import { apiClient } from './apiClient.js';
import type { BookingDTO } from '@travelx/contracts';

export const bookingService = {
  async createBooking(data: {
    tourId: string;
    departureId: string;
    seats: number;
    idempotencyKey: string;
  }): Promise<{ booking: BookingDTO; isDuplicate: boolean }> {
    return apiClient<{ booking: BookingDTO; isDuplicate: boolean }>('/bookings', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  async getMyBookings(): Promise<{ bookings: BookingDTO[] }> {
    return apiClient<{ bookings: BookingDTO[] }>('/bookings/mine');
  },

  async getOperatorBookings(): Promise<{ bookings: BookingDTO[] }> {
    return apiClient<{ bookings: BookingDTO[] }>('/bookings/operator');
  },

  async operatorDecision(bookingId: string, decision: 'CONFIRM' | 'DECLINE'): Promise<{ booking: BookingDTO }> {
    return apiClient<{ booking: BookingDTO }>(`/bookings/${bookingId}/decision`, {
      method: 'POST',
      body: JSON.stringify({ decision })
    });
  },

  async cancelBooking(bookingId: string): Promise<{ booking: BookingDTO }> {
    return apiClient<{ booking: BookingDTO }>(`/bookings/${bookingId}/cancel`, {
      method: 'POST'
    });
  }
};

