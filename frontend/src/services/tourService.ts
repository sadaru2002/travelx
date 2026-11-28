import { apiClient } from './apiClient.js';
import type { TourDTO, DepartureDTO, CreateTourInput } from '@travelx/contracts';

export const tourService = {
  async searchTours(params: { q?: string; destination?: string; category?: string } = {}): Promise<{ tours: TourDTO[] }> {
    const searchParams = new URLSearchParams();
    if (params.q) searchParams.set('q', params.q);
    if (params.destination) searchParams.set('destination', params.destination);
    if (params.category && params.category !== 'All experiences') searchParams.set('category', params.category);

    const query = searchParams.toString();
    return apiClient<{ tours: TourDTO[] }>(`/tours${query ? `?${query}` : ''}`);
  },

  async getTourById(id: string): Promise<{ tour: TourDTO }> {
    return apiClient<{ tour: TourDTO }>(`/tours/${id}`);
  },

  async getDepartures(tourId: string): Promise<{ departures: DepartureDTO[] }> {
    return apiClient<{ departures: DepartureDTO[] }>(`/departures?tourId=${encodeURIComponent(tourId)}`);
  },

  async getOperatorTours(): Promise<{ tours: TourDTO[] }> {
    return apiClient<{ tours: TourDTO[] }>('/operator/tours');
  },

  async createTour(data: CreateTourInput): Promise<{ tour: TourDTO }> {
    return apiClient<{ tour: TourDTO }>('/operator/tours', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  async publishTour(id: string): Promise<{ tour: TourDTO }> {
    return apiClient<{ tour: TourDTO }>(`/operator/tours/${id}/publish`, {
      method: 'POST'
    });
  },

  async createDeparture(data: { tourId: string; startsAt: string; capacity: number }): Promise<{ departure: DepartureDTO }> {
    return apiClient<{ departure: DepartureDTO }>('/operator/departures', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  async getOperatorDepartures(tourId: string): Promise<{ departures: DepartureDTO[] }> {
    return apiClient<{ departures: DepartureDTO[] }>(`/operator/departures?tourId=${encodeURIComponent(tourId)}`);
  }
};

