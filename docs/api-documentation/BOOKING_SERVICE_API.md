# Booking Service (booking-service) API Documentation

**Port:** 4004 | **Database:** `travelx_booking`

### 1. Request Capacity-Aware Booking
- **POST** `/bookings`
- **Access:** Traveler only
- **Body:**
```json
{
  "tourId": "6732b2...",
  "departureId": "6732c3...",
  "seats": 2,
  "idempotencyKey": "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11"
}
```
- **Response (201 Created):**
```json
{
  "booking": {
    "id": "6732d4...",
    "travelerId": "6732a1...",
    "operatorId": "6732a9...",
    "tourId": "6732b2...",
    "departureId": "6732c3...",
    "seats": 2,
    "totalPrice": 30000,
    "tourTitle": "Yala National Park Morning Safari",
    "departureDate": "2026-12-10T06:00:00.000Z",
    "status": "PENDING",
    "expiresAt": "2026-12-09T12:30:00.000Z"
  },
  "isDuplicate": false
}
```

### 2. My Bookings
- **GET** `/bookings/mine`
- **Access:** Traveler only

### 3. Operator Bookings
- **GET** `/bookings/operator`
- **Access:** Operator only

### 4. Operator Review (Confirm / Decline)
- **POST** `/bookings/:id/decision`
- **Access:** Operator only
- **Body:** `{"decision": "CONFIRM"}` or `{"decision": "DECLINE"}`

### 5. Cancel Booking
- **POST** `/bookings/:id/cancel`
- **Access:** Traveler or Operator

