# Notification Service (notification-service) API Documentation

**Port:** 4005 | **Database:** `travelx_notification`

### 1. Get User Notifications
- **GET** `/notifications`
- **Access:** Authenticated (Traveler / Operator / Admin)
- **Response (200 OK):**
```json
{
  "notifications": [
    {
      "id": "6732e5...",
      "eventId": "6732e1...",
      "userId": "6732a1...",
      "type": "booking.confirmed",
      "message": "Your reservation for Yala National Park Morning Safari has been CONFIRMED by the operator!",
      "bookingId": "6732d4...",
      "readAt": null,
      "createdAt": "2026-11-09T12:05:00.000Z"
    }
  ]
}
```

### 2. Mark Notification as Read
- **POST** `/notifications/:id/read`
- **Access:** Authenticated user

### 3. Ingest Domain Event (Internal Event Bus)
- **POST** `/internal/events`
- **Access:** Internal Service Key
- **Body:**
```json
{
  "eventId": "6732e1...",
  "userId": "6732a1...",
  "type": "booking.pending",
  "message": "We received your booking request for Sigiriya Cultural Trek.",
  "bookingId": "6732d4..."
}
```
- **Response (202 Accepted):** Processed idempotently via unique index on `eventId`.

