import { configuredSecret, configuredMongoUri } from '@travelx/contracts';
import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export const config = {
  port: Number(process.env.NOTIFICATION_PORT || process.env.PORT || 4005),
  mongoUri: configuredMongoUri('mongodb://localhost:27017/travelx_notification'),
  jwtSecret: configuredSecret('JWT_SECRET', 'fallback_secret_must_be_overridden_in_env_32_chars'),
  serviceKey: configuredSecret('SERVICE_KEY', 'internal_service_key_must_be_set_32_chars')
};

