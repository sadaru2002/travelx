import { ApiError, TourDTO, internalFetch } from '@travelx/contracts';
import { tourRepository, TourRepository, TourFilterOptions } from '../repositories/tour.repository.js';
import { ITour } from '../models/tour.model.js';
import type { CreateTourInput, UpdateTourInput } from '@travelx/contracts';
import { config } from '../config/environment.js';
import { tourEventEmitter } from '../events/tour.events.js';

export class TourService {
  constructor(private tourRepo: TourRepository = tourRepository) {}

  toTourDTO(tour: ITour): TourDTO {
    return {
      id: tour._id.toString(),
      operatorId: tour.operatorId,
      title: tour.title,
      destination: tour.destination,
      meetingLocation: tour.meetingLocation,
      description: tour.description,
      imageDataUrl: tour.imageDataUrl ?? null,
      category: tour.category,
      durationHours: tour.durationHours,
      price: tour.price,
      currency: tour.currency,
      published: tour.published,
      createdAt: tour.createdAt?.toISOString(),
      updatedAt: tour.updatedAt?.toISOString()
    };
  }

  async verifyOperatorApproval(operatorId: string): Promise<void> {
    const url = `${config.authUrl}/internal/users/${operatorId}`;
    try {
      const data = await internalFetch<{ user: { active: boolean; operatorApproved: boolean; role: string } }>(url, {
        serviceKey: config.serviceKey
      });

      if (!data.user.active || !data.user.operatorApproved || data.user.role !== 'operator') {
        throw ApiError.forbidden('Tour operator account is pending platform administrator approval.');
      }
    } catch (err: unknown) {
      if (err instanceof ApiError) throw err;
      throw ApiError.serviceUnavailable('Could not verify operator credentials with identity service');
    }
  }

  async searchPublishedTours(filters: TourFilterOptions): Promise<TourDTO[]> {
    const tours = await this.tourRepo.findPublishedTours(filters);
    return tours.map((t) => this.toTourDTO(t));
  }

  async getPublishedTourById(id: string): Promise<TourDTO> {
    const tour = await this.tourRepo.findPublishedById(id);
    if (!tour) {
      throw ApiError.notFound('Tour not found or not published');
    }
    return this.toTourDTO(tour);
  }

  async getOperatorTours(operatorId: string): Promise<TourDTO[]> {
    const tours = await this.tourRepo.findByOperator(operatorId);
    return tours.map((t) => this.toTourDTO(t));
  }

  async createTour(operatorId: string, data: CreateTourInput): Promise<TourDTO> {
    await this.verifyOperatorApproval(operatorId);

    const tour = await this.tourRepo.create({
      ...data,
      operatorId,
      currency: 'LKR',
      published: false
    });

    tourEventEmitter.emit({
      type: 'tour.created',
      tourId: tour._id.toString(),
      operatorId,
      timestamp: new Date().toISOString()
    });

    return this.toTourDTO(tour);
  }

  async updateTour(tourId: string, operatorId: string, updates: UpdateTourInput): Promise<TourDTO> {
    const tour = await this.tourRepo.updateByOperator(tourId, operatorId, updates);
    if (!tour) {
      throw ApiError.notFound('Tour not found or you are not authorized to modify it');
    }

    tourEventEmitter.emit({
      type: 'tour.updated',
      tourId: tour._id.toString(),
      operatorId,
      timestamp: new Date().toISOString()
    });

    return this.toTourDTO(tour);
  }

  async publishTour(tourId: string, operatorId: string): Promise<TourDTO> {
    await this.verifyOperatorApproval(operatorId);
    const existing = await this.tourRepo.findById(tourId);
    if (!existing || existing.operatorId !== operatorId) {
      throw ApiError.notFound('Tour not found or you do not have permission to publish it');
    }
    const schedule = await internalFetch<{ hasDepartures: boolean }>(
      `${config.availabilityUrl}/internal/tours/${tourId}/has-departures`,
      { serviceKey: config.serviceKey }
    );
    if (!schedule.hasDepartures) {
      throw ApiError.conflict('Add at least one future departure date before publishing this tour');
    }

    const tour = await this.tourRepo.publish(tourId, operatorId);
    if (!tour) {
      throw ApiError.notFound('Tour not found or you do not have permission to publish it');
    }

    tourEventEmitter.emit({
      type: 'tour.published',
      tourId: tour._id.toString(),
      operatorId,
      timestamp: new Date().toISOString()
    });

    return this.toTourDTO(tour);
  }

  async getInternalTour(tourId: string): Promise<TourDTO> {
    const tour = await this.tourRepo.findById(tourId);
    if (!tour) {
      throw ApiError.notFound('Tour not found');
    }
    return this.toTourDTO(tour);
  }
}

export const tourService = new TourService();

