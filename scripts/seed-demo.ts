import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { CreateDepartureSchema, CreateTourSchema } from '@travelx/contracts';
import { UserModel } from '../backend/auth-service/src/models/user.model.js';
import { TourModel } from '../backend/tour-service/src/models/tour.model.js';
import { DepartureModel } from '../backend/availability-service/src/models/departure.model.js';
import { HoldModel } from '../backend/availability-service/src/models/hold.model.js';
import { createOutboxEvent } from '../backend/booking-service/src/events/booking.events.js';
import { BookingModel } from '../backend/booking-service/src/models/booking.model.js';
import { OutboxModel } from '../backend/booking-service/src/models/outbox.model.js';
import { NotificationModel } from '../backend/notification-service/src/models/notification.model.js';

dotenv.config();

const accounts = [
  { key: 'highlands', name: 'Maya Perera', email: 'maya.operator@travelx.example', role: 'operator', operatorApproved: true, password: 'MayaDemo-Tours7!' },
  { key: 'coast', name: 'Kavindu Silva', email: 'kavindu.operator@travelx.example', role: 'operator', operatorApproved: true, password: 'KavinduDemo-Coast8!' },
  { key: 'pending', name: 'Nethmi Fernando', email: 'nethmi.operator@travelx.example', role: 'operator', operatorApproved: false, password: 'NethmiDemo-Guide9!' },
  { key: 'amal', name: 'Amal Jayasinghe', email: 'amal.traveler@travelx.example', role: 'traveler', operatorApproved: false, password: 'AmalDemo-Trips4!' },
  { key: 'isuri', name: 'Isuri Herath', email: 'isuri.traveler@travelx.example', role: 'traveler', operatorApproved: false, password: 'IsuriDemo-Travel5!' }
] as const;

const experiences = [
  {
    key: 'ella', photo: 'hiking', operator: 'highlands', category: 'Hiking',
    title: 'Ella Tea Country and Nine Arch Bridge', destination: 'Ella', meetingLocation: 'Ella Railway Station entrance',
    description: 'Walk through tea country with a local guide, stop at a viewpoint above Nine Arch Bridge, and finish with a cup of Ceylon tea.',
    durationHours: 4, price: 6500
  },
  {
    key: 'minneriya', photo: 'safari', operator: 'highlands', category: 'Safari',
    title: 'Minneriya Elephant Safari', destination: 'Minneriya', meetingLocation: 'Minneriya National Park main entrance',
    description: 'Explore the park by jeep with a wildlife guide and look for elephants and water birds near the reservoir.',
    durationHours: 3.5, price: 14500
  },
  {
    key: 'sigiriya', photo: 'culture', operator: 'highlands', category: 'Culture',
    title: 'Sigiriya Rock Fortress and Gardens', destination: 'Sigiriya', meetingLocation: 'Sigiriya Museum ticket office',
    description: 'Explore the royal water gardens and climb Lion Rock with a guide who explains the history of the fortress.',
    durationHours: 3, price: 9500
  },
  {
    key: 'colombo', photo: 'city', operator: 'coast', category: 'City Tour',
    title: 'Colombo Markets and Waterfront Walk', destination: 'Colombo', meetingLocation: 'Colombo Fort Railway Station main entrance',
    description: 'Walk through the streets of Pettah and Fort, stop for a local snack, and finish by the waterfront at Galle Face.',
    durationHours: 3, price: 5200
  },
  {
    key: 'mirissa', photo: 'water', operator: 'coast', category: 'Water Activity',
    title: 'Mirissa Bay Guided Snorkeling', destination: 'Mirissa', meetingLocation: 'Mirissa Beach lifeguard tower',
    description: 'Meet a local guide for a snorkeling session in Mirissa Bay. Equipment and a safety briefing are included.',
    durationHours: 2.5, price: 8800
  },
  {
    key: 'kitulgala', photo: 'adventure', operator: 'coast', category: 'Adventure',
    title: 'Kitulgala Whitewater Rafting', destination: 'Kitulgala', meetingLocation: 'Kitulgala town bus stop',
    description: 'Raft the Kelani River with a guide after a safety briefing. The trip includes helmets and flotation vests.',
    durationHours: 3, price: 9900
  }
] as const;

// Stable IDs let reruns insert missing fixtures while preserving existing documents.
function demoId(key: string) {
  const hex = createHash('sha256').update('travelx-demo-v1/' + key).digest('hex').slice(0, 24);
  return new mongoose.Types.ObjectId(hex);
}

function departureDate(now: Date, daysAhead: number) {
  // 03:30 UTC is 09:00 in Sri Lanka.
  const date = new Date(now);
  date.setUTCHours(3, 30, 0, 0);
  date.setUTCDate(date.getUTCDate() + daysAhead);
  return date;
}

async function seedDemo() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('Set MONGO_URI in .env or in the environment.');
  if (process.env.NODE_ENV === 'production') throw new Error('Run the demo seed against a development or demo database.');

  const now = new Date();
  const timestamps = { createdAt: now, updatedAt: now };
  const users = await Promise.all(accounts.map(async ({ key, password, ...account }) => new UserModel({
    ...account,
    ...timestamps,
    _id: demoId('account/' + key),
    active: true,
    passwordHash: await bcrypt.hash(password, 12)
  })));

  const tours = await Promise.all(experiences.map(async ({ key, photo, operator, ...experience }) => {
    const image = await readFile(path.resolve('frontend/public/photos', photo + '.jpg'));
    return new TourModel({
      ...CreateTourSchema.parse({ ...experience, imageDataUrl: 'data:image/jpeg;base64,' + image.toString('base64') }),
      ...timestamps,
      _id: demoId('tour/' + key),
      operatorId: demoId('account/' + operator).toString(),
      published: true
    });
  }));

  const departures = tours.flatMap((tour, index) => [7, 14].map((daysAhead, slot) => {
    const input = CreateDepartureSchema.parse({
      tourId: tour._id.toString(),
      startsAt: departureDate(now, daysAhead + index).toISOString(),
      capacity: 12
    });
    return new DepartureModel({
      ...input,
      ...timestamps,
      _id: demoId('departure/' + experiences[index].key + '/' + slot),
      operatorId: tour.operatorId,
      heldSeats: 0,
      confirmedSeats: 0,
      status: 'OPEN'
    });
  }));

  const reservations = [
    { key: 'ella', traveler: 'amal', status: 'CONFIRMED', seats: 2, idempotencyKey: '7dfd4ed7-477f-4930-9280-3b4dce1b22e4' },
    { key: 'mirissa', traveler: 'isuri', status: 'DECLINED', seats: 1, idempotencyKey: '273e9a87-df30-48cf-942c-5333d7a331a2' }
  ] as const;
  const bookings = [];
  const holds = [];
  const notifications = [];
  const outbox = [];

  for (const { key, traveler, status, seats, idempotencyKey } of reservations) {
    const tourIndex = experiences.findIndex(experience => experience.key === key);
    const tour = tours[tourIndex];
    const departure = departures[tourIndex * 2];
    const confirmed = status === 'CONFIRMED';
    if (confirmed) departure.confirmedSeats += seats;

    const bookingId = demoId('booking/' + key);
    const travelerId = demoId('account/' + traveler).toString();
    const expiresAt = new Date(now.getTime() + 30 * 60_000);
    bookings.push(new BookingModel({
      ...timestamps,
      _id: bookingId,
      travelerId,
      operatorId: tour.operatorId,
      tourId: tour._id.toString(),
      departureId: departure._id.toString(),
      seats,
      totalPrice: tour.price * seats,
      tourTitle: tour.title,
      departureDate: departure.startsAt,
      status,
      idempotencyKey,
      expiresAt
    }));
    holds.push(new HoldModel({
      ...timestamps,
      _id: demoId('hold/' + key),
      bookingId: bookingId.toString(),
      departureId: departure._id,
      seats,
      status: confirmed ? 'COMMITTED' : 'RELEASED',
      expiresAt
    }));

    const event = {
      ...createOutboxEvent(
        { _id: bookingId, travelerId, tourTitle: tour.title },
        status,
        `Your reservation for ${tour.title} was ${status.toLowerCase()}.`
      ),
      eventId: demoId('event/' + key).toString()
    };
    notifications.push(new NotificationModel({ ...timestamps, ...event, _id: demoId('notification/' + key) }));
    outbox.push(new OutboxModel({ ...timestamps, ...event, _id: demoId('outbox/' + key), publishedAt: now }));
  }

  const groups = [
    { db: 'travelx_auth', model: UserModel, documents: users },
    { db: 'travelx_catalog', model: TourModel, documents: tours },
    { db: 'travelx_availability', model: DepartureModel, documents: departures },
    { db: 'travelx_availability', model: HoldModel, documents: holds },
    { db: 'travelx_booking', model: BookingModel, documents: bookings },
    { db: 'travelx_booking', model: OutboxModel, documents: outbox },
    { db: 'travelx_notification', model: NotificationModel, documents: notifications }
  ];
  await Promise.all(groups.flatMap(({ documents }) => documents.map(document => document.validate())));

  const client = new mongoose.mongo.MongoClient(uri, { serverSelectionTimeoutMS: 10_000 });
  try {
    const counts = await client.withSession(session => session.withTransaction(async () => {
      const inserted = [];
      for (const { db, model, documents } of groups) {
        const collection = client.db(db).collection(model.collection.name);
        const result = await collection.bulkWrite(documents.map(document => ({
          updateOne: {
            filter: { _id: document._id },
            update: { $setOnInsert: document.toObject() },
            upsert: true
          }
        })), { session });
        inserted.push(`${db}.${collection.collectionName}: ${result.upsertedCount} inserted, ${result.matchedCount} already present`);
      }
      return inserted;
    }, { writeConcern: { w: 'majority' } }));
    console.log(counts.join('\n'));
  } finally {
    await client.close();
  }
}

seedDemo().catch(error => {
  console.error('Demo seed failed:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
