import type { UserRole, BookingStatus, HoldStatus, DepartureStatus, TourCategory } from './domain.js';

export interface Principal {
  sub: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  operatorApproved: boolean;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface TourDTO {
  id: string;
  operatorId: string;
  title: string;
  destination: string;
  meetingLocation: string;
  description: string;
  imageDataUrl?: string | null;
  category: TourCategory;
  durationHours: number;
  price: number;
  currency: string;
  published: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface DepartureDTO {
  id: string;
  tourId: string;
  operatorId: string;
  startsAt: string;
  capacity: number;
  heldSeats: number;
  confirmedSeats: number;
  availableSeats: number;
  status: DepartureStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface HoldDTO {
  id: string;
  bookingId: string;
  departureId: string;
  seats: number;
  status: HoldStatus;
  expiresAt: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface BookingDTO {
  id: string;
  travelerId: string;
  operatorId: string;
  tourId: string;
  departureId: string;
  seats: number;
  totalPrice: number;
  tourTitle: string;
  departureDate: string;
  status: BookingStatus;
  idempotencyKey: string;
  expiresAt?: string;
  lastError?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface NotificationDTO {
  id: string;
  eventId: string;
  userId: string;
  type: string;
  message: string;
  bookingId: string;
  readAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

