# TravelX — Database Design & Consistency Models

## 1. Database-Per-Service Architecture
In accordance with microservice isolation principles, each backend service connects to its own independent MongoDB database:

```
MongoDB Cluster
├── travelx_auth           (Users, Operator Approvals, Roles)
├── travelx_catalog        (Tours, Categories, Prices, Descriptions)
├── travelx_availability   (Departures, Capacities, Seat Holds)
├── travelx_booking        (Bookings, Outbox Events)
└── travelx_notification   (In-App Alerts, Delivered Messages)
```

No microservice ever performs cross-database joins or queries another service's collections directly. All cross-boundary state coordination is conducted through synchronous internal HTTP APIs or asynchronous transactional outbox events.

---

## 2. Collection Schemas & Indexing Strategies

### 2.1 Database: `travelx_auth`
- **Collection:** `users`
  - `_id`: ObjectId
  - `name`: String (trim, max 100)
  - `email`: String (lowercase, unique index)
  - `passwordHash`: String (bcrypt, select: false)
  - `role`: Enum [`traveler`, `operator`, `admin`]
  - `operatorApproved`: Boolean (default: false)
  - `active`: Boolean (default: true)
  - `createdAt`, `updatedAt`: Date
  - **Indexes:** `{ email: 1 }` (unique), `{ role: 1, operatorApproved: 1 }`

---

### 2.2 Database: `travelx_catalog`
- **Collection:** `tours`
  - `_id`: ObjectId
  - `operatorId`: String (indexed)
  - `title`: String (max 120)
  - `destination`: String (indexed)
  - `meetingLocation`: String
  - `description`: String (max 2000)
  - `category`: Enum (indexed)
  - `durationHours`: Number (0.5 to 240)
  - `price`: Number (min: 0)
  - `currency`: String (default: 'LKR')
  - `published`: Boolean (indexed, default: false)
  - **Indexes:** `{ published: 1, destination: 1 }`, `{ published: 1, category: 1 }`, `{ operatorId: 1 }`

---

### 2.3 Database: `travelx_availability`
- **Collection:** `departures`
  - `_id`: ObjectId
  - `tourId`: String (indexed)
  - `operatorId`: String (indexed)
  - `startsAt`: Date
  - `capacity`: Number (min: 1)
  - `heldSeats`: Number (default: 0)
  - `confirmedSeats`: Number (default: 0)
  - `status`: Enum [`OPEN`, `CLOSED`]
  - **Compound Unique Index:** `{ tourId: 1, startsAt: 1 }` (prevents double scheduling)

- **Collection:** `holds`
  - `_id`: ObjectId
  - `bookingId`: String (unique index)
  - `departureId`: ObjectId (ref: `departures`, indexed)
  - `seats`: Number (min: 1)
  - `status`: Enum [`HELD`, `COMMITTED`, `RELEASED`, `EXPIRED`]
  - `expiresAt`: Date (indexed)
  - **Indexes:** `{ bookingId: 1 }` (unique), `{ status: 1, expiresAt: 1 }`

---

### 2.4 Database: `travelx_booking`
- **Collection:** `bookings`
  - `_id`: ObjectId
  - `travelerId`: String (indexed)
  - `operatorId`: String (indexed)
  - `tourId`: String
  - `departureId`: String
  - `seats`: Number
  - `totalPrice`: Number
  - `tourTitle`: String
  - `departureDate`: Date
  - `status`: Enum [`CREATING`, `PENDING`, `CONFIRMING`, `CONFIRMED`, `DECLINING`, `DECLINED`, `CANCELLING`, `CANCELLED`, `EXPIRED`, `FAILED`]
  - `idempotencyKey`: String
  - `expiresAt`: Date
  - `lastError`: String
  - **Compound Unique Index:** `{ travelerId: 1, idempotencyKey: 1 }` (guarantees idempotency)

- **Collection:** `outboxes`
  - `_id`: ObjectId
  - `eventId`: String (unique index)
  - `userId`: String (indexed)
  - `type`: String
  - `message`: String
  - `bookingId`: String
  - `publishedAt`: Date (indexed, nullable)
  - **Indexes:** `{ eventId: 1 }` (unique), `{ publishedAt: 1 }`

---

### 2.5 Database: `travelx_notification`
- **Collection:** `notifications`
  - `_id`: ObjectId
  - `eventId`: String (unique index)
  - `userId`: String (indexed)
  - `type`: String
  - `message`: String
  - `bookingId`: String
  - `readAt`: Date (nullable)
  - **Indexes:** `{ userId: 1, createdAt: -1 }`, `{ eventId: 1 }` (unique for idempotency)

---

## 3. Transactional Integrity & Concurrency Controls
1. **Atomic Capacity Condition:** In `availability-service`, seat reservation uses:
   ```javascript
   $expr: {
     $gte: [
       { $subtract: ['$capacity', { $add: ['$heldSeats', '$confirmedSeats'] }] },
       requestedSeats
     ]
   }
   ```
2. **Transactional Outbox Commit:** In `booking-service`, both the `Booking` state and the `Outbox` event are saved in the same MongoDB session transaction (`session.withTransaction`).

