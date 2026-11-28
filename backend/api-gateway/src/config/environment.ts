import { configuredSecret } from '@travelx/contracts';
import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export const config = {
  port: Number(process.env.GATEWAY_PORT || process.env.PORT || 4000),
  jwtSecret: configuredSecret('JWT_SECRET', 'fallback_secret_must_be_overridden_in_env_32_chars'),
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  allowedOrigins: (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://localhost:3000')
    .split(',').map((origin) => origin.trim()).filter(Boolean),
  services: {
    auth: process.env.AUTH_URL || 'http://localhost:4001',
    tour: process.env.TOUR_URL || 'http://localhost:4002',
    availability: process.env.AVAILABILITY_URL || 'http://localhost:4003',
    booking: process.env.BOOKING_URL || 'http://localhost:4004',
    notification: process.env.NOTIFICATION_URL || 'http://localhost:4005'
  }
};

