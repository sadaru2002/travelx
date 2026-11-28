# TravelX — System Architecture (Microservices & Cloud Computing)

## 1. Domain & Academic Context
- **Course:** ITS4243 Microservices and Cloud Computing
- **Project Title:** TravelX — Multi-Operator Tour Booking Platform
- **Authors:**
  - A.T.L. Sandaruwan (`ICT/22/919`)
  - R.A.H.G. Ranasingha (`ICT/22/905`)
  - P.L.C. Madhushan (`ICT/22/877`)

---

## 2. High-Level Architecture Diagram

The system adheres to the layered microservices architecture defined in Assignment 01:

```mermaid
graph TD
    subgraph Users ["Users (Actors)"]
        Traveler["Traveler (Customer)"]
        Operator["Tour Operator (Provider)"]
        Admin["Platform Administrator (Staff)"]
    end

    subgraph Presentation ["Presentation Layer"]
        WebUI["TravelX Web Application (React + Vite, Responsive UI)"]
    end

    subgraph Gateway ["API Gateway (Port 4000)"]
        APIGateway["Reverse Proxy, Security (Helmet/CSRF), Rate Limiter, Auth Translation"]
    end

    subgraph Services ["Microservices (Business Capabilities)"]
        AuthSvc["Identity Service (auth-service :4001)"]
        TourSvc["Tour Catalog Service (tour-service :4002)"]
        AvailSvc["Availability Service (availability-service :4003)"]
        BookingSvc["Booking Service (booking-service :4004)"]
        NotifySvc["Notification Service (notification-service :4005)"]
    end

    subgraph Data ["Data Layer (Database-per-Service)"]
        UserDB[("User DB (travelx_auth)")]
        TourDB[("Tour DB (travelx_catalog)")]
        AvailDB[("Availability DB (travelx_availability)")]
        BookingDB[("Booking DB (travelx_booking)")]
        NotifyDB[("Notification DB (travelx_notification)")]
    end

    subgraph Messaging ["Message Broker & Outbox Event Bus"]
        OutboxWorker["Booking Outbox Dispatcher (Durable Event Bus)"]
        Events["Events: booking.created, booking.confirmed, booking.declined, booking.cancelled"]
    end

    subgraph Cloud ["Cloud Deployment"]
        Containers["Containers (Docker & Docker Compose)"]
        K8s["Orchestration Ready (Kubernetes)"]
    end

    Traveler --> WebUI
    Operator --> WebUI
    Admin --> WebUI

    WebUI --> APIGateway

    APIGateway --> AuthSvc
    APIGateway --> TourSvc
    APIGateway --> AvailSvc
    APIGateway --> BookingSvc
    APIGateway --> NotifySvc

    AuthSvc --> UserDB
    TourSvc --> TourDB
    AvailSvc --> AvailDB
    BookingSvc --> BookingDB
    NotifySvc --> NotifyDB

    BookingSvc --> OutboxWorker
    OutboxWorker --> Events
    Events --> NotifySvc

    Services -.-> Containers
    Data -.-> Containers
```

---

## 3. Microservice Decomposition & Responsibilities

### 3.1 API Gateway (`backend/api-gateway` — Port 4000)
- Single public entry point for all frontend traffic.
- Terminates HTTP requests, handles CORS with allowed origins, and applies Helmet HTTP security headers.
- Enforces Rate Limiting (120 req/min per IP) to mitigate denial-of-service attempts.
- Performs session token translation: reads secure HTTP-only cookie (`travelx_access`) and passes an internal `Authorization: Bearer <jwt>` to downstream microservices.

### 3.2 Identity Service (`backend/auth-service` — Port 4001)
- User registration, BCrypt password hashing, and JWT token issuance.
- Role-based authorization (`traveler`, `operator`, `admin`).
- Platform administrator governance: provides endpoints to inspect and approve pending tour operator accounts.

### 3.3 Tour Catalog Service (`backend/tour-service` — Port 4002)
- Tour listing lifecycle: title, category, destination, duration, price, and meeting instructions.
- Public search index with destination and category filtering.
- Operator listing ownership: verifies operator credentials and approval before permitting publication.

### 3.4 Availability Service (`backend/availability-service` — Port 4003)
- Temporal departure schedules and participant capacity management.
- Dynamic available seat calculation: `availableSeats = capacity - heldSeats - confirmedSeats`.
- **Atomic Seat Hold Reservation:** Uses MongoDB transactional conditional writes to guarantee seats are never oversold under concurrent submissions.
- Background worker releasing expired seat holds after `HOLD_MINUTES` (default 30 min).

### 3.5 Booking Service (`backend/booking-service` — Port 4004)
- Reservation lifecycles: `CREATING` &rarr; `PENDING` &rarr; `CONFIRMED` / `DECLINED` / `CANCELLED` / `EXPIRED`.
- Idempotency key tracking to eliminate duplicate submissions.
- **Transactional Outbox Pattern:** Persists domain events atomically within the same database transaction as booking state transitions.
- Background fault recovery worker to self-heal in-flight transactions.

### 3.6 Notification Service (`backend/notification-service` — Port 4005)
- Idempotent event consumption via unique `eventId` tracking.
- In-app notification storage and retrieval.
- Ready for multi-channel dispatch (Email, SMS, Webhooks).

---

## 4. Communication Patterns
1. **Synchronous Inter-Service HTTP REST:** Used for real-time reads and transactional orchestration (e.g. Booking Service contacting Availability Service for seat holds). Protected by shared internal `x-service-key` headers and circuit-breaking timeouts.
2. **Asynchronous Event-Driven Messaging:** Used for state-change broadcasts (e.g. notifications) via the Transactional Outbox pattern to guarantee zero message loss during temporary network or service outages.

