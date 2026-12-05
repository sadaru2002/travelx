import { z } from 'zod';
import { TOUR_CATEGORIES } from './domain.js';

export const RegisterSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Invalid email address').toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
  role: z.enum(['traveler', 'operator'] as const)
});

export const LoginSchema = z.object({
  email: z.string().trim().email('Invalid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required')
});

export const MAX_TOUR_IMAGE_BYTES = 512 * 1024;
export const TOUR_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

function isTourImageDataUrl(value: string): boolean {
  if (value.length > 4 * Math.ceil(MAX_TOUR_IMAGE_BYTES / 3) + 'data:image/jpeg;base64,'.length) return false;

  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) return false;

  const [, format, base64] = match;
  const padding = base64.length - base64.replace(/=+$/, '').length;
  if (base64.length % 4 !== 0 || base64.length * 3 / 4 - padding > MAX_TOUR_IMAGE_BYTES) return false;

  const header = atob(base64.slice(0, 16));
  if (format === 'jpeg') return header.startsWith('\xff\xd8\xff');
  if (format === 'png') return header.startsWith('\x89PNG\r\n\x1a\n');
  return header.startsWith('RIFF') && header.slice(8, 12) === 'WEBP';
}

export const TourImageDataUrlSchema = z.string().refine(isTourImageDataUrl, {
  message: 'Use a valid JPEG, PNG, or WebP image up to 512 KB'
});

export const CreateTourSchema = z.object({
  title: z.string().trim().min(5, 'Title must be at least 5 characters').max(120),
  destination: z.string().trim().min(2, 'Destination must be at least 2 characters').max(100),
  meetingLocation: z.string().trim().min(2, 'Meeting location must be at least 2 characters').max(160),
  description: z.string().trim().min(20, 'Description must be at least 20 characters').max(2000),
  imageDataUrl: TourImageDataUrlSchema.nullable().optional(),
  category: z.enum(TOUR_CATEGORIES),
  durationHours: z.number().min(0.5, 'Duration must be at least 30 minutes').max(240),
  price: z.number().min(0, 'Price cannot be negative'),
  currency: z.string().default('LKR')
});

export const UpdateTourSchema = CreateTourSchema.partial();

export const CreateDepartureSchema = z.object({
  tourId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid tour ID'),
  startsAt: z.string().datetime({ offset: true }),
  capacity: z.number().int().min(1, 'Capacity must be at least 1').max(500)
});

export const CreateBookingSchema = z.object({
  tourId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid tour ID'),
  departureId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid departure ID'),
  seats: z.number().int().min(1, 'Seats must be at least 1').max(30),
  idempotencyKey: z.string().uuid('Idempotency key must be a valid UUID')
});

export const OperatorDecisionSchema = z.object({
  decision: z.enum(['CONFIRM', 'DECLINE'] as const)
});

export const CreateHoldSchema = z.object({
  bookingId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid booking ID'),
  departureId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid departure ID'),
  seats: z.number().int().min(1).max(30)
});

export const ReleaseHoldSchema = z.object({
  reason: z.enum(['RELEASED', 'EXPIRED'] as const).default('RELEASED')
});

export const NotificationIngestSchema = z.object({
  eventId: z.string().min(5),
  userId: z.string().min(5),
  type: z.string().max(50),
  message: z.string().max(1000),
  bookingId: z.string().min(5)
});


export type CreateTourInput = z.input<typeof CreateTourSchema>;
export type UpdateTourInput = z.input<typeof UpdateTourSchema>;
