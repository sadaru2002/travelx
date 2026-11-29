import mongoose from 'mongoose';
import { config } from './environment.js';

export async function connectDatabase(dbName: string = 'travelx_booking'): Promise<void> {
  if (mongoose.connection.readyState >= 1) return;

  try {
    await mongoose.connect(config.mongoUri, {
      dbName,
      family: 4,
      serverSelectionTimeoutMS: 15000
    });
    console.log(`[booking-service] Connected to MongoDB database: ${dbName}`);
  } catch (error) {
    console.error(`[booking-service] Database connection error:`, error);
    throw error;
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

