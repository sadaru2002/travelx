# ITS4243 — Microservices and Cloud Computing
## Assignment 01: Project Domain & Business Scenarios

**Project Name:** TravelX — Multi-Operator Tour Booking Platform  
**Academic Year:** 2026  

### Group Members
| Name | Student Registration No |
|---|---|
| **A.T.L. Sandaruwan** | `ICT/22/919` |
| **R.A.H.G. Ranasingha** | `ICT/22/905` |
| **P.L.C. Madhushan** | `ICT/22/877` |

---

## 1. Domain Name and Description

### Domain Name
**Travel and Tourism — Tour & Activity Reservation Services**

### Domain Description
The travel and tourism domain coordinates the discovery, selection, and delivery of travel experiences provided by diverse, independent local operators. Activities such as guided city tours, wildlife safaris, hiking excursions, and cultural heritage tours depend on finite departure schedules, strict physical capacity limitations, reliable reservation management, and transparent stakeholder communication. 

A digital platform serving multiple independent tour operators must do more than display static listings; it must actively reconcile published inventory with live booking commitments, protect scheduled seat counts from overbooking, and provide distinct operational boundaries for travelers, tour operators, and platform administrators.

---

## 2. Project Title & System Definition

### Project Title
**TravelX — Multi-Operator Tour Booking Platform**

### Project Definition
TravelX is a cloud-deployable, microservices-based web application that connects independent local tour operators with domestic and international travelers. The system enables tour operators to publish curated tours and configure date-specific capacities while allowing travelers to discover experiences, inspect real-time seat availability, and request bookings under strict capacity-aware constraints. Platform administrators govern provider credentials and handle marketplace-level policy exceptions.

#### Project Objectives
- **O1. Transparent Discovery:** Enable travelers to discover published tours with filtered search by destination, activity category, date, and price.
- **O2. Capacity-Aware Invariants:** Guarantee that seat commitments never exceed scheduled capacity using atomic conditional writes and time-limited seat holds.
- **O3. Independent Provider Control:** Provide tour operators with autonomy over their listings, departure schedules, and booking acceptance/decline decisions.
- **O4. Decoupled Communication:** Deliver reliable reservation status updates through the Transactional Outbox pattern without coupling message dispatch to booking completion.

#### Initial Delivery Boundary
- **Included in Academic Scope:** Tour catalog management, date-specific departure capacity, atomic seat holds, booking state machine, role-based access control (RBAC), transactional outbox event dispatch, and in-app notifications.
- **Excluded / Deferred:** Online payment gateway integration, air ticket issuance, hotel distribution, and live GPS vehicle tracking.

---

## 3. Problem Statement

Small-to-medium tour operators typically rely on informal channels—phone calls, messaging apps, and manual spreadsheets—to track participant reservations. At the same time, travelers must navigate fragmented information sources without consolidated views of departure availability.

When seat availability is managed manually across disconnected channels, operators face major operational failure modes:
1. **Disconnected Tour Information:** Listings and pricing are inconsistent across channels, confusing travelers and increasing pre-booking inquiries.
2. **Manual Reservation Tracking & Capacity Conflicts:** High concurrent demand leads to double-bookings or accidental overbooking beyond physical vehicle/guide limits.
3. **Delayed Customer Communication:** Operators take hours or days to manually notify travelers of confirmation or cancellations, leading to uncertainty and dropped bookings.

### TravelX System Response
TravelX addresses these challenges by decoupling the domain into specialized, independently scalable microservices:
- A centralized **Tour Catalog Service** for verified listings.
- A dedicated **Availability Service** implementing atomic conditional seat holds to physically eliminate overbooking.
- An asynchronous **Booking Service** and **Notification Service** powered by the **Transactional Outbox Pattern** to ensure dependable status updates without distributed locking bottlenecks.

---

## 4. Target Users and Actors

| Actor | Primary Responsibilities | Expected Outcome |
|---|---|---|
| **Tourist / Traveler** (Customer) | Search and filter tour experiences; inspect real-time remaining capacity; request seat reservations; review booking lifecycle states; view event notifications. | Transparent, trustworthy, and fast booking experience with zero risk of overbooking. |
| **Tour Operator** (Provider) | Propose tour listings; schedule departure dates with seat quotas; review incoming reservations; confirm or decline booking requests within hold windows. | Automated capacity protection, reduced administrative overhead, and reliable scheduling. |
| **Platform Administrator** (Staff) | Review and approve/suspend tour operator accounts; enforce marketplace quality standards; oversee operational health and system logs. | Secure multi-tenant governance ensuring only vetted providers can publish tours. |

**Core Access Control Rule:** Travelers cannot modify capacities or tour listings. Operators can manage only their own tours, schedules, and reservations. Platform administration requires explicit administrative role credentials.

---

## 5. Five Core Business Scenarios

### Scenario 1: Operator Publishes a Tour Experience
- **Scenario Name:** Operator Publishes a Tour Experience
- **Actors:** Tour Operator, Platform Administrator.
- **Process:**
  1. The tour operator registers on TravelX and submits identity information.
  2. The platform administrator inspects the operator's submission in the admin dashboard and approves the account.
  3. The approved operator logs in and fills out tour details (title, category, destination, meeting point, duration, price).
  4. The operator adds one or more departure dates and defines the maximum participant capacity (e.g., 20 seats).
  5. The Tour Service and Availability Service independently validate and persist the listings in their respective databases.
  6. The operator clicks "Publish", immediately making the tour visible in the traveler discovery marketplace.
- **Business Problem / Value:** Provides verified local tour providers with an official, self-service digital storefront, eliminating manual brochure distribution and inconsistent listings.

---

### Scenario 2: Traveler Discovers Tours and Checks Seats
- **Scenario Name:** Traveler Discovers Tours and Checks Seats
- **Actors:** Tourist / Traveler.
- **Process:**
  1. The traveler opens the TravelX homepage and enters search criteria (destination, activity category, or keyword).
  2. The API Gateway routes the query to the Tour Catalog Service, returning matching published tours.
  3. When the traveler selects a tour, the client queries the Availability Service for upcoming departures.
  4. The Availability Service calculates remaining available seats in real-time (`available = capacity - held - confirmed`).
  5. The traveler compares departure options with live seat counts and selects a suitable date.
- **Business Problem / Value:** Replaces manual phone/email inquiries with transparent, real-time departure schedules and guaranteed seat counts.

---

### Scenario 3: Traveler Submits a Capacity-Aware Booking
- **Scenario Name:** Traveler Submits a Capacity-Aware Booking
- **Actors:** Tourist / Traveler.
- **Process:**
  1. The authenticated traveler selects a departure date and participant count (e.g., 2 seats) and clicks "Request Booking" (sending a unique idempotency key).
  2. The Booking Service calls the Availability Service to request a temporary seat hold.
  3. The Availability Service performs an atomic conditional update verifying that sufficient unreserved capacity exists:  
     `remaining = capacity - (held + confirmed) >= requestedSeats`.
  4. If capacity is available, the Availability Service increments `heldSeats` and records a 30-minute time-limited hold.
  5. The Booking Service atomically saves a new `Booking` in `PENDING` state and writes an outbox event.
  6. The traveler receives a confirmed reservation reference along with an active 30-minute hold countdown timer.
- **Business Problem / Value:** Guarantees absolute capacity protection against race conditions and overbooking when multiple travelers attempt to book simultaneously.

---

### Scenario 4: Operator Confirms or Declines a Booking
- **Scenario Name:** Operator Confirms or Declines a Booking
- **Actors:** Tour Operator, Tourist / Traveler.
- **Process:**
  1. The operator reviews incoming pending reservation requests on their provider dashboard.
  2. **Path A — Confirmation:** If accepted before hold expiry, the Booking Service requests the Availability Service commit the hold (moving seats from `heldSeats` to `confirmedSeats`). The booking status transitions from `CONFIRMING` to `CONFIRMED`.
  3. **Path B — Decline:** If declined, the Booking Service requests the Availability Service release the hold (decrementing `heldSeats` back into the open pool). The booking status transitions to `DECLINED`.
  4. The updated status is atomically written with an outbox event, making the result visible on the traveler's dashboard.
- **Business Problem / Value:** Gives operators complete control over customer admission while automating seat inventory adjustment without manual reconciliations.

---

### Scenario 5: Traveler Receives Reservation Updates
- **Scenario Name:** Traveler Receives Reservation Updates
- **Actors:** Tourist / Traveler, Tour Operator.
- **Process:**
  1. Any status change in a booking (`created`, `confirmed`, `declined`, `cancelled`) generates a durable event in the Booking Service's transactional outbox table.
  2. A dedicated Outbox Dispatcher background worker polls unpublished events and dispatches them to the Notification Service.
  3. The Notification Service ingests the event idempotently (deduplicating by `eventId`), renders a contextual message, and saves an in-app notification.
  4. The outbox dispatcher marks the event as published once successfully acknowledged.
  5. The traveler's interface updates its unread notification badge, allowing the traveler to view the decision immediately.
- **Business Problem / Value:** Ensures guaranteed, at-least-once message delivery without coupling the core booking database transaction to external notification delivery latency.

---

## 6. System Architecture Summary

The complete system implementation follows the microservices and cloud computing requirements:
- **Presentation Layer:** React 19 + Vite responsive web application.
- **API Gateway (Port 4000):** Express gateway with Helmet, CORS, Rate Limiting, and Cookie authentication.
- **Identity Service (Port 4001):** User credentials, BCrypt hashing, JWT issuance, and operator approval governance.
- **Tour Catalog Service (Port 4002):** Tour experience metadata, category filtering, and publication lifecycle.
- **Availability Service (Port 4003):** Date-based capacity, atomic conditional seat holds, and background hold expiry worker.
- **Booking Service (Port 4004):** Reservation lifecycle state machine, Transactional Outbox, and fault recovery.
- **Notification Service (Port 4005):** Idempotent event consumer and in-app alerts.
- **Data Isolation:** Database-per-service pattern (MongoDB).
- **Deployment:** Docker, Docker Compose, and automated GitHub Actions CI.
