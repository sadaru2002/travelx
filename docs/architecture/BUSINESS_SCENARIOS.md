# TravelX — Five Core Business Scenarios

## 5.1 Scenario 1: Operator Publishes a Tour Experience
- **Actors:** Tour Operator, Platform Administrator (initial governance).
- **Trigger:** Tour operator proposes a new experience.
- **Preconditions:** Operator account is active and approved by platform admin.
- **Process Steps:**
  1. Operator registers and submits account details.
  2. Platform administrator reviews pending operators in dashboard and approves account.
  3. Operator fills in tour details: title, category, destination, meeting location, duration, and price.
  4. Operator configures scheduled departure dates and seat capacities.
  5. Tour Service and Availability Service validate and store details in isolated databases.
  6. Operator clicks "Publish", making the experience visible to travelers.
- **Exceptions:** Unapproved operators or invalid inputs reject publication with informative errors.
- **Business Value:** Provides verified local tour providers with a direct digital sales channel.

---

## 5.2 Scenario 2: Traveler Discovers Tours and Checks Seats
- **Actors:** Tourist / Traveler.
- **Trigger:** Traveler initiates a destination or category search.
- **Preconditions:** At least one published tour experience exists.
- **Process Steps:**
  1. Traveler navigates to marketplace and filters by destination, category, or search term.
  2. Tour Service returns matching public tour listings.
  3. Availability Service supplies remaining seats for chosen departures (`capacity - held - confirmed`).
  4. Traveler reviews tour details, reviews meeting instructions, and chooses an open date.
- **Exceptions:** If no qualifying departures exist, UI displays an informative empty state.
- **Business Value:** Instant, transparent seat visibility without manual phone calls or emails.

---

## 5.3 Scenario 3: Traveler Submits a Capacity-Aware Booking
- **Actors:** Tourist / Traveler.
- **Trigger:** Traveler selects tour, departure date, and participant count.
- **Preconditions:** Traveler is authenticated; departure is open and has available seats.
- **Process Steps:**
  1. Booking Service validates request and idempotency key.
  2. Availability Service performs an atomic conditional update:
     `$expr: { $gte: [{ $subtract: ['$capacity', { $add: ['$heldSeats', '$confirmedSeats'] }] }, requestedSeats] }`
  3. Availability Service increments `heldSeats` and creates a time-limited `Hold` record (30 minutes).
  4. Booking Service writes `Booking` record as `PENDING` and commits an Outbox event in a single transaction.
  5. Returns a unique reservation reference and live hold timer countdown.
- **Exceptions:** Insufficient capacity immediately rejects request without creating orphaned reservations.
- **Business Value:** Guarantees zero overbooking while multiple concurrent users request seats.

---

## 5.4 Scenario 4: Operator Confirms or Declines a Booking
- **Actors:** Tour Operator, Traveler.
- **Trigger:** Operator reviews pending booking requests on their dashboard.
- **Preconditions:** A valid pending request belongs to one of the operator's tours.
- **Process Steps:**
  1. Operator reviews departure time, group size, and revenue.
  2. **Acceptance:** Booking Service claims state `CONFIRMING` &rarr; requests Availability commit hold (`heldSeats` &rarr; `confirmedSeats`) &rarr; updates status to `CONFIRMED`.
  3. **Decline:** Booking Service claims state `DECLINING` &rarr; requests Availability release hold (returning seats to pool) &rarr; updates status to `DECLINED`.
  4. Changed status is reflected in traveler's dashboard and dispatched via event outbox.
- **Exceptions:** Expired holds cannot be confirmed; recovery workers handle dropped connections.
- **Business Value:** Gives operators autonomy while maintaining rigorous seat inventory integrity.

---

## 5.5 Scenario 5: Traveler Receives Reservation Updates
- **Actors:** Tourist / Traveler, Tour Operator.
- **Trigger:** Any booking status transition occurs (`created`, `confirmed`, `declined`, `cancelled`).
- **Preconditions:** A booking event has been recorded in the durable outbox table.
- **Process Steps:**
  1. Outbox background worker polls pending events from Booking DB.
  2. Dispatches event payload to Notification Service via authenticated internal endpoint.
  3. Notification Service checks idempotency (`eventId`), renders message template, and stores in-app alert.
  4. Outbox worker marks event as `publishedAt: Date()`.
  5. Traveler sees real-time badge increment and can view notifications in their inbox.
- **Exceptions:** Temporary notification service outage causes outbox retry without aborting the booking.
- **Business Value:** Resilient, decoupled communication that prevents messaging failures from breaking business transactions.

