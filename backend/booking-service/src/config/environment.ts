import { configuredSecret, configuredMongoUri } from '@travelx/contracts';
import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export const config = {
  port: Number(process.env.BOOKING_PORT || process.env.PORT || 4004),
  mongoUri: configuredMongoUri('mongodb://localhost:27017/travelx_booking'),
  jwtSecret: configuredSecret('JWT_SECRET', 'fallback_secret_must_be_overridden_in_env_32_chars'),
  serviceKey: configuredSecret('SERVICE_KEY', 'internal_service_key_must_be_set_32_chars'),
  tourUrl: process.env.TOUR_URL || 'http://localhost:4002',
  availabilityUrl: process.env.AVAILABILITY_URL || 'http://localhost:4003',
  notificationUrl: process.env.NOTIFICATION_URL || 'http://localhost:4005',
  recoveryIntervalMs: Number(process.env.RECOVERY_INTERVAL_MS || 10000),
  outboxIntervalMs: Number(process.env.OUTBOX_DISPATCH_INTERVAL_MS || 4000)
};

