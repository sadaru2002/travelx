# Availability Service (availability-service) API Documentation

**Port:** 4003 | **Database:** `travelx_availability`

### 1. Get Public Departures
- **GET** `/departures?tourId=6732b2...`
- **Access:** Public
- **Response (200 OK):**
```json
{
  "departures": [
    {
      "id": "6732c3...",
      "tourId": "6732b2...",
      "startsAt": "2026-12-10T06:00:00.000Z",
      "capacity": 20,
      "heldSeats": 2,
      "confirmedSeats": 6,
      "availableSeats": 12,
      "status": "OPEN"
    }
  ]
}
```

### 2. Operator Departures
- **GET** `/operator/departures?tourId=6732b2...`
- **Access:** Operator only

### 3. Schedule Departure
- **POST** `/operator/departures`
- **Access:** Operator only
- **Body:**
```json
{
  "tourId": "6732b2...",
  "startsAt": "2026-12-10T06:00:00.000Z",
  "capacity": 20
}
```

### 4. Internal Atomic Seat Hold
- **POST** `/internal/holds`
- **Access:** Internal Service Key
- **Body:** `{"bookingId": "...", "departureId": "...", "seats": 2}`
- **Response (201 Created):** Creates time-limited hold and conditionally increments `heldSeats`.

### 5. Internal Commit Hold
- **POST** `/internal/holds/:bookingId/commit`
- **Access:** Internal Service Key
- **Response (200 OK):** Moves seats from `heldSeats` to `confirmedSeats`.

### 6. Internal Release Hold
- **POST** `/internal/holds/:bookingId/release`
- **Access:** Internal Service Key
- **Body:** `{"reason": "RELEASED"}` // or "EXPIRED"
- **Response (200 OK):** Restores capacity to open inventory.

