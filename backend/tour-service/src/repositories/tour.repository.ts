import { TourModel, ITour } from '../models/tour.model.js';
import type { TourCategory } from '@travelx/contracts';

function escapeRegex(text: string): string {
  return text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
}

export interface TourFilterOptions {
  q?: string;
  destination?: string;
  category?: string;
}

export class TourRepository {
  async findPublishedTours(filters: TourFilterOptions = {}): Promise<ITour[]> {
    const query: Record<string, unknown> = { published: true };

    if (filters.destination) {
      query.destination = { $regex: escapeRegex(filters.destination), $options: 'i' };
    }

    if (filters.category && filters.category !== 'All experiences') {
      query.category = filters.category;
    }

    if (filters.q) {
      const reg = { $regex: escapeRegex(filters.q), $options: 'i' };
      query.$or = [{ title: reg }, { description: reg }, { destination: reg }];
    }

    return TourModel.find(query).sort({ createdAt: -1 }).limit(60).exec();
  }

  async findById(id: string): Promise<ITour | null> {
    return TourModel.findById(id).exec();
  }

  async findPublishedById(id: string): Promise<ITour | null> {
    return TourModel.findOne({ _id: id, published: true }).exec();
  }

  async findByOperator(operatorId: string): Promise<ITour[]> {
    return TourModel.find({ operatorId }).sort({ createdAt: -1 }).exec();
  }

  async create(data: Partial<ITour>): Promise<ITour> {
    return TourModel.create(data);
  }

  async updateByOperator(
    tourId: string,
    operatorId: string,
    updates: Partial<ITour>
  ): Promise<ITour | null> {
    return TourModel.findOneAndUpdate(
      { _id: tourId, operatorId },
      { $set: updates },
      { new: true, runValidators: true }
    ).exec();
  }

  async publish(tourId: string, operatorId: string): Promise<ITour | null> {
    return TourModel.findOneAndUpdate(
      { _id: tourId, operatorId },
      { $set: { published: true } },
      { new: true }
    ).exec();
  }
}

export const tourRepository = new TourRepository();

