# TravelX — Entity Relationship Diagrams

```mermaid
erDiagram
    %% Auth Service DB
    USER {
        string id PK
        string name
        string email UK
        string passwordHash
        string role
        boolean operatorApproved
        boolean active
        date createdAt
    }

    %% Tour Catalog Service DB
    TOUR {
        string id PK
        string operatorId FK
        string title
        string destination
        string meetingLocation
        string description
        string category
        number durationHours
        number price
        string currency
        boolean published
    }

    %% Availability Service DB
    DEPARTURE {
        string id PK
        string tourId FK
        string operatorId FK
        date startsAt
        number capacity
        number heldSeats
        number confirmedSeats
        string status
    }

    HOLD {
        string id PK
        string bookingId UK
        string departureId FK
        number seats
        string status
        date expiresAt
    }

    %% Booking Service DB
    BOOKING {
        string id PK
        string travelerId FK
        string operatorId FK
        string tourId FK
        string departureId FK
        number seats
        number totalPrice
        string tourTitle
        date departureDate
        string status
        string idempotencyKey UK
        date expiresAt
    }

    OUTBOX {
        string id PK
        string eventId UK
        string userId FK
        string type
        string message
        string bookingId FK
        date publishedAt
    }

    %% Notification Service DB
    NOTIFICATION {
        string id PK
        string eventId UK
        string userId FK
        string type
        string message
        string bookingId FK
        date readAt
    }

    USER ||--o{ TOUR : "operates (cross-service)"
    TOUR ||--o{ DEPARTURE : "schedules (cross-service)"
    DEPARTURE ||--o{ HOLD : "holds capacity"
    BOOKING ||--|| HOLD : "references hold"
    BOOKING ||--o{ OUTBOX : "produces transactional event"
    OUTBOX ||..|| NOTIFICATION : "dispatches to"
```

