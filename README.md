# TravelX — Multi-Operator Tour Booking Platform
> **Course:** ITS4243 Microservices and Cloud Computing — Assignment 01  
> **Academic MVP Proposal & Source Implementation**  
> 📄 **Assignment Step 1 Report:** [`docs/ASSIGNMENT_01_SUBMISSION.md`](docs/ASSIGNMENT_01_SUBMISSION.md).
> 🧰 **Repair audit & verification:** [`docs/ENGINEERING_AUDIT_AND_VERIFICATION.md`](docs/ENGINEERING_AUDIT_AND_VERIFICATION.md).

### Group Members
| Name | Student Registration No |
|---|---|
| **A.T.L. Sandaruwan** | `ICT/22/919` |
| **R.A.H.G. Ranasingha** | `ICT/22/905` |
| **P.L.C. Madhushan** | `ICT/22/877` |

---

## 1. Project Overview & System Definition

**TravelX** is a cloud-deployable multi-operator tour reservation platform built using the **MERN (MongoDB, Express, React, Node.js) stack and TypeScript**. It enables independent local tour providers to maintain tour listings and departure schedules, while travelers discover, check real-time seat availability, and submit reservations with atomic capacity-aware guarantees.

### 1.1 Project Objectives
- **O1. Transparent Discovery:** Enable travelers to discover published experiences with filtered search (destination, category, date, price).
- **O2. Capacity-Aware Invariants:** Guarantee that seat commitments never exceed scheduled capacity using atomic conditional writes and time-limited seat holds.
- **O3. Independent Provider Control:** Provide tour operators with autonomy over their listings, schedules, and booking decisions.
- **O4. Decoupled Communication:** Deliver reliable status updates through the Transactional Outbox pattern without coupling message dispatch to booking completion.

### 1.2 Initial Delivery Boundary
- **Included in Academic Prototype:** Tour listings, operator profiles, role-based access control, date-specific capacity, atomic seat holds, booking lifecycle state machine, and event-driven notifications.
- **Deferred / Excluded:** Online card payments/gateways, airline/hotel distribution APIs, live GPS location tracking.

---

## 2. Repository Architecture & Directory Tree

The repository strictly follows the decoupled microservices organization and consistent internal service pattern:

```text
travelx/
│
├── frontend/                  # React + Vite Responsive Marketplace UI
│   └── src/
│       ├── components/        # Reusable UI (Navbar, Footer, Modal, StatusBadge, etc.)
│       ├── pages/             # Home, TourDetail, Dashboard, Notifications, AuthPage, About
│       ├── features/          # Auth context, booking seat selector, hold timer, badges
│       ├── hooks/             # Custom utility hooks (debounce, toast)
│       ├── services/          # API client and feature service wrappers
│       ├── layouts/           # MainLayout shell
│       ├── routes/            # React Router and role-based ProtectedRoute
│       └── utils/             # Formatters, currency, constants
│
├── backend/
│   ├── api-gateway/           # Port 4000: Reverse proxy, security, rate limit, cookie auth
│   ├── auth-service/          # Port 4001: User accounts, JWT, operator approvals
│   ├── tour-service/          # Port 4002: Tour listings, categories, and prices
│   ├── availability-service/  # Port 4003: Departure schedules, capacity, atomic seat holds
│   ├── booking-service/       # Port 4004: Reservations, state transitions, outbox dispatcher
│   └── notification-service/  # Port 4005: Idempotent event consumer & in-app alerts
│
├── shared/
│   └── contracts/             # Pure domain rules, Zod schemas, TypeScript types, events
│
├── docs/
│   ├── architecture/          # Architecture blueprints, business scenarios, state machine
│   ├── api-documentation/     # Comprehensive endpoint specifications for each service
│   └── database-design/       # Database-per-service schemas, indexes, and ER diagrams
│
├── .github/workflows/         # Automated CI testing and build pipeline
├── package.json               # Root npm workspaces configuration
└── README.md                  # System report and execution instructions
```

### Consistent Backend Service Pattern
Each backend service conforms strictly to the modular architectural pattern:
```text
<service-name>/src/
├── controllers/    # Request handling & HTTP response mapping
├── services/       # Domain orchestration & business logic
├── models/         # Mongoose schemas & Document types
├── repositories/   # Database access & atomic operations
├── routes/         # Express endpoint definitions
├── middleware/     # Security, JWT auth, and error handlers
├── validators/     # Zod payload validation middleware
├── events/         # Publishers, listeners, and outbox workers
├── config/         # Environment variables & DB connection
├── tests/          # Vitest unit & integration tests
├── app.ts          # Express application setup
└── index.ts        # Server entry point
```

---

## 3. Local Port Allocations

| Service / Application | Port | Database Name | Primary Responsibility |
|---|---|---|---|
| **Frontend Web** | `5173` | — | Vite development server & reverse proxy |
| **API Gateway** | `4000` | — | Single public entry point, rate limiting, SameSite session cookie |
| **Identity Service** | `4001` | `travelx_auth` | User authentication & platform admin operator approval |
| **Tour Catalog Service** | `4002` | `travelx_catalog` | Tour experiences, search filtering, and publication |
| **Availability Service** | `4003` | `travelx_availability` | Date-based capacity, atomic seat holds, and hold expiry worker |
| **Booking Service** | `4004` | `travelx_booking` | Reservation lifecycles, transactional outbox, fault recovery |
| **Notification Service** | `4005` | `travelx_notification` | Idempotent event processing & in-app notification alerts |

---

## 4. Quick Start Guide

### Prerequisites
- **Node.js 22.x** or higher (`node -v`)
- **npm 10.x** or higher (`npm -v`)
- **MongoDB** (Local replica set or MongoDB Atlas connection string supporting transactions)

### Step 1: Install Dependencies
From the `travelx` directory:
```bash
npm ci
```

### Step 2: Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
# Windows PowerShell:
Copy-Item .env.example .env

# Linux / macOS:
cp .env.example .env
```
Set your own `MONGO_URI`, `JWT_SECRET`, and `SERVICE_KEY` before starting. MongoDB must support transactions. The root `.env` is for backend processes; the frontend uses its optional `frontend/.env.example` for Vite proxy/API overrides. The normal Vite frontend uses `/api` relative URLs through its gateway proxy. **Never commit real `.env` secrets.**

### Step 3: Seed Default Platform Administrator
Run the seed script to create the initial admin account. The example config contains a **development-only** admin password; replace `ADMIN_PASSWORD` with a unique secret before real deployment. Production seeding refuses the demo password:
```bash
npm run seed:admin
```

### Step 4: Start All Services Concurrently
Start the API Gateway, all 5 backend microservices, and the React frontend simultaneously:
```bash
npm run dev
```

Open your browser to: **http://localhost:5173**

---

## 5. End-to-End Business Flow Walkthrough

1. **Tour Operator Registration:**
   - Navigate to `/register` and select **Tour Operator**.
   - Register account (e.g. `safari@ceylon.com`).
2. **Platform Administrator Approval (Scenario 5.1):**
   - Sign in as the seeded platform administrator (`admin@travelx.local` / `TravelX@Admin2026!`).
   - Open `/dashboard` &rarr; locate the pending operator &rarr; click **Approve Operator**.
3. **Tour & Departure Creation (Scenario 5.1):**
   - Sign in as the approved operator.
   - Click **Propose New Tour** &rarr; fill in details (e.g., Yala Safari, LKR 15,000).
   - Click **Add Date** &rarr; select a future date and capacity (e.g. 20 seats).
   - Click **Publish** to release the listing to the public catalog.
4. **Traveler Discovery & Atomic Booking (Scenarios 5.2 & 5.3):**
   - Register or sign in as a **Traveler** (e.g. `traveler@gmail.com`).
   - Find the tour on the home marketplace &rarr; click **View Dates**.
   - Select 2 participants &rarr; click **Request Booking**.
   - An atomic seat hold is created (decreasing available seats from 20 to 18).
   - A live 30-minute hold countdown timer displays on screen.
5. **Operator Decision (Scenario 5.4):**
   - Sign back in as the operator.
   - In the dashboard "Incoming Reservation Requests", click **Confirm** (or **Decline**).
   - The hold is atomically committed (`heldSeats` &rarr; `confirmedSeats`), moving status to `CONFIRMED`.
6. **Traveler Event-Driven Notification (Scenario 5.5):**
   - Sign back in as the traveler.
   - Observe the notification badge in the header incrementing in real-time.
   - Open `/notifications` to view the confirmation alert dispatched via the outbox worker.

---

## 6. Quality & Verification Commands

```bash
# Dependency-free checks for route alignment and domain invariants
npm run test:smoke

# Run unit & domain rule test suites across all workspaces
npm run test

# Typecheck all TypeScript codebases
npm run typecheck

# Build shared contracts and bundle artifacts
npm run build
```

---

## 7. Cloud & Container Deployment

The system includes a `docker-compose.yml` suitable for local/container demonstrations. For actual production deployment, configure real credentials, HTTPS termination, origin allowlists, a reachable MongoDB replica set and operational monitoring:
```bash
docker compose up --build
```
Each microservice is decoupled and can be packaged into separate container images for deployment to Kubernetes or Cloud Run.

