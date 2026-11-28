# TravelX — Engineering Audit, Remediation and Verification

**Scope:** `package.zip` (React frontend) and `tsconfig.base(1).zip` (TravelX monorepo / backend).  
**Assessment date:** 20 November 2026.  
**Project purpose:** ITS4243 Microservices and Cloud Computing Assignment 01; preserve the role-based, multi-operator tour-booking MVP, distributed seat holds, reservation state machine and transactional notification outbox.

## Phase 1 — Initial architecture audit (before edits)

| Tier | Stack / responsibility | Development port |
| --- | --- | --- |
| Frontend | React 19, TypeScript, Vite, React Router, TanStack Query, lucide-react | 5173 |
| Gateway | Node.js 22, Express, JWT validation, HTTP-only cookie, routing, CORS | 4000 |
| Authentication | Express, Mongoose, bcrypt, JWT, user roles and operator approval | 4001 |
| Catalog | Express, Mongoose, tour creation, search and publishing | 4002 |
| Availability | Express, Mongoose, MongoDB transactions, departure inventory, holds | 4003 |
| Booking | Express, Mongoose, idempotency, booking state machine and outbox | 4004 |
| Notification | Express, Mongoose, event ingestion and in-app notifications | 4005 |
| Database | MongoDB with separate logical databases for the five data services | 27017 local |

**Architecture:** npm workspaces under `frontend`, `backend/*` and `shared/contracts`. The UI accesses the single API gateway at `/api`; the gateway forwards to individual services; internal services communicate through service-key-protected HTTP endpoints. A MongoDB replica set or Atlas cluster capable of multi-document transactions is required for reliable holds and outbox writes. The original backend included API docs, assignment reports, and service unit tests.

### Initial issues and impact

1. **Mixed browser authentication models:** bearer JWT cached in `localStorage` while the gateway already set an HTTP-only session cookie. Login and subsequent API calls used inconsistent security models and could retain stale identity state.
2. **API errors and gateway behavior:** upstream failure responses and internal transport errors lacked one consistent treatment; unknown gateway paths and cookie/CORS behavior required review.
3. **Risky booking retries:** booking attempts generated fresh idempotency keys, defeating protection on retries after uncertain network outcomes; an existing key was not fully checked for mismatched payload reuse.
4. **Booking and inventory failure paths:** abandoned `CREATING` reservations needed lifecycle cleanup; seat commitment and release needed to assert a record had actually changed, not merely that an update request was issued.
5. **Outdated availability in browser:** a selected departure was retained in React state independently of refreshed capacity, enabling submission with stale seat counts.
6. **Insufficient request boundary checks:** invalid MongoDB IDs, search parameters and malformed service responses could result in unclear errors or database casting failures.
7. **Publishing without bookable schedules:** the catalog previously allowed publishing tours without any future departure.
8. **Environment and containers:** incorrect root workspace Docker build contexts could break `npm ci`; local defaults and production secrets needed stronger differentiation; internal service ports should not all be published to the host.
9. **UI/UX quality:** tour discovery, mobile navigation, booking feedback, modal accessibility, empty/loading/error states, and approval workflows needed improvement. User actions were sometimes expressed as generic alerts or without visible errors.
10. **Code maintainability:** repeated API/network assumptions, weakly typed form values, and inconsistent failure handling made frontend–backend contracts harder to reason about.

## Phase 2 — Frontend/backend integration fixes

- One typed frontend HTTP client in `frontend/src/services/apiClient.ts`: configurable `VITE_API_BASE_URL` (defaults to relative `/api`), same-origin cookies using `credentials: 'include'`, JSON headers, network timeout and predictable `ApiClientError` messages.
- Local Vite `/api` proxy targets `VITE_DEV_API_PROXY_TARGET`, default `http://localhost:4000`; production nginx forwards `/api` to `api-gateway:4000`. No fixed `localhost` URL is embedded in browser production API calls.
- Gateway owns the browser session: login/register set HTTP-only SameSite cookies and return user data, not raw JWT to browser application code. Logout clears the cookie. The frontend drops legacy stored bearer tokens, refreshes `/auth/me`, and resets auth-scoped query data when the session changes or expires.
- Gateway CORS allowlist and cookie attributes are configurable; internal service authentication remains separate from browser authentication.
- Shared `internalFetch` normalizes upstream HTTP/network errors without exposing internal URLs and uses bounded request timeouts.
- All frontend service API paths were statically checked against Express route declarations and the gateway routing table. The matrix below summarizes the main flows.

| Browser action | Browser endpoint | Backing service |
| --- | --- | --- |
| Register/login/logout/current session | `/api/auth/register`, `/login`, `/logout`, `/me` | Authentication via gateway |
| Tour discovery/detail | `GET /api/tours`, `GET /api/tours/:id` | Catalog |
| Operator catalog/actions | `GET/POST /api/operator/tours`, `POST .../:id/publish` | Catalog |
| Upcoming dates | `GET /api/departures?tourId=...` | Availability |
| Operator departure management | `GET/POST /api/operator/departures` | Availability |
| Create/list/cancel/decide | `/api/bookings...` | Booking |
| List/acknowledge notifications | `/api/notifications...` | Notification |
| Approve operators | `/api/auth/operators...` | Authentication |

The matrix is a **route/source consistency check**; it is not proof of live database-backed HTTP behavior.

## Phase 3 — Functional and safety corrections

- Stable per-attempt UUID for a given tour/departure/seat selection; repeated requests with the same key and payload return an existing completed reservation instead of allocating a second hold. Mismatched reuse returns `409 Conflict`.
- Recovery service now tries to release outstanding seat holds before transitioning abandoned `CREATING` bookings to `FAILED` and emitting a notification event. It logs failures rather than silently swallowing them.
- Atomic inventory update operations validate `modifiedCount === 1` and use conditional inventory guards, preventing silent seat counter inconsistencies. MongoDB transactions remain in the domain services.
- Operator publication requires a future open departure, verified through a service-key-protected internal availability endpoint; it also verifies the operator owns the requested tour.
- Invalid ObjectId inputs are rejected at controllers; request schema validation continues using Zod. Known DB cast/validation errors receive appropriate 400-series responses, while internal errors do not leak stacks.
- Auth seeding now rejects the bundled demo password under `NODE_ENV=production`.
- Notification event logs now accurately describe persistence of **in-app notifications**, not actual email/SMS delivery.

## Phase 4 — UI/UX improvements

- Rebuilt tour discovery with a responsive hero/search form, destination and keyword searches, category chips, clear/reset controls, visible result count and refresh/retry actions.
- New responsive tour cards with lightweight local SVG category art, clearer destination, duration, pricing, description and availability affordances. SVG assets add no package dependencies.
- Mobile collapsible navigation with accessible menu state, clear sign-in/out actions and sign-out errors.
- Tour detail uses refetched live departure data, clearly disabled sold-out dates, accessible date selection, seat clamping and visible reservation status/error handling.
- Operator/traveler/admin dashboards expose loading, validation, network and mutation errors; pending operator approval status and successful operations are communicated inline.
- Keyboard-friendly modal dialogs, focus management, labelled fields, visible focus indicators and responsive layouts.
- Kept required real API calls, user roles, booking state transitions and the existing microservice architecture.

## Phase 5 — Verification record

| Check | Result | Evidence / limitation |
| --- | --- | --- |
| Extract both ZIPs and review files | **Passed** | Backend workspaces, frontend source, API docs, infrastructure, assignment docs audited |
| Syntax/JSON static validation | **Passed** | TypeScript/TSX source files transpile syntactically; JSON parses successfully with available global TypeScript parser |
| Dependency-free source/domain smoke suite | **Passed: 26/26** | `npm run test:smoke`; includes source route matching and domain invariants |
| Package installation | **Blocked by environment** | npm registry unavailable and required tarballs not present in local npm cache; offline `npm ci` failed `ENOTCACHED` |
| Complete `npm run build` | **Not verified** | Project dependencies/Vite and workspace package artifacts cannot be installed here |
| Complete `npm run typecheck` | **Not verified** | Same dependency limitation |
| Full Vitest suite | **Not verified** | Same dependency limitation |
| Live frontend, gateway and MongoDB end-to-end checks | **Not verified** | No local running MongoDB replica set or Docker, and dependencies unavailable |
| Browser console / cross-browser visual testing | **Not verified** | Full application could not be booted |

**Do not interpret static test success as a claim of a production-ready or bug-free build.** In an environment with registry access and a transaction-capable MongoDB, run the full commands below and address any TypeScript, Vitest, UI or runtime failures revealed by that environment.

### Recommended full verification commands

```bash
# Node.js 22+ and npm 10+ from repository root
cp .env.example .env       # On PowerShell: Copy-Item .env.example .env
# Edit .env with your own MongoDB URI, JWT_SECRET, SERVICE_KEY and admin password.
npm ci
npm run test:smoke
npm run typecheck
npm run test
npm run build
npm run seed:admin
npm run dev
```

Test manually through `http://localhost:5173`: register operator, approve as admin, create tour and upcoming departure, publish, register traveler, create booking, confirm/decline as operator, receive notifications, retry bookings with the same idempotency key, and test expired holds / insufficient seats / invalid IDs / network downtime. Use the browser network tab to verify `/api/*` routes and cookie-bearing responses. For container deployment, set private production secrets and run `docker compose up --build` after reviewing compose security, database connectivity, and allowed origins.

## Remaining known limitations

- No independent full dependency build or real database-backed end-to-end run could be performed in the sandbox.
- The project intentionally has no real email/SMS channel or payment integration; those are outside the assignment MVP, not simulated production features.
- Source-coverage smoke tests are lightweight; they are **not** a replacement for Vitest integration coverage and browser-based testing.

## Original assignment features preserved

Role-based traveler/operator/admin access; operator approval; publishable operator-owned catalog; departure-based inventory; atomic capacity guarded holds and expiry; booking transitions and cancellation; service-to-service authentication; transactional outbox; and idempotent in-app notification persistence. The existing assignment documentation stays in `docs/`.
