# TravelX — Reservation State Machine & Invariants

## 1. Booking Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> CREATING: Request Initiated
    CREATING --> PENDING: Hold Established in Availability Service
    CREATING --> FAILED: Hold Rejected / Capacity Exceeded
    
    PENDING --> CONFIRMING: Operator Accepts
    CONFIRMING --> CONFIRMED: Hold Committed Atomic
    CONFIRMING --> FAILED: In-Flight Error (Recoverable)

    PENDING --> DECLINING: Operator Declines
    DECLINING --> DECLINED: Hold Released Atomic

    PENDING --> EXPIRED: Hold Elapsed without Decision
    
    PENDING --> CANCELLING: Traveler Cancels
    CONFIRMED --> CANCELLING: Traveler/Operator Cancels
    CANCELLING --> CANCELLED: Capacity Released Atomic

    CONFIRMED --> [*]
    DECLINED --> [*]
    CANCELLED --> [*]
    EXPIRED --> [*]
    FAILED --> [*]
```

---

## 2. State Transition Definitions

| State | Category | Description | Capacity Impact |
|---|---|---|---|
| `CREATING` | Transient | Setup initiated, awaiting seat hold confirmation | None |
| `PENDING` | Active | Time-limited capacity hold awaiting operator decision | `heldSeats` incremented |
| `CONFIRMING` | Transitional | Operator claimed request; committing hold | Holding committed transition |
| `CONFIRMED` | Concluded | Operator accepted; reservation final | `confirmedSeats` incremented |
| `DECLINING` | Transitional | Operator claimed request; releasing hold | Releasing hold |
| `DECLINED` | Concluded | Operator rejected; hold released | Capacity restored to pool |
| `CANCELLING` | Transitional | Cancellation claimed; releasing capacity | Releasing capacity |
| `CANCELLED` | Concluded | Booking withdrawn; capacity restored | Capacity restored to pool |
| `EXPIRED` | Concluded | Hold elapsed before operator decision | Capacity restored to pool |
| `FAILED` | Terminal | Setup error or unrecoverable fault | All holds released |

---

## 3. Hold State Lifecycle (Availability Service)

1. `HELD`: Seat quantity held for specific booking ID, assigned `expiresAt` (default 30 mins).
2. `COMMITTED`: Seats transferred from `heldSeats` to `confirmedSeats`.
3. `RELEASED`: Seats decremented from either `heldSeats` or `confirmedSeats`, restoring available pool.
4. `EXPIRED`: Time elapsed; seats returned automatically by background worker.

