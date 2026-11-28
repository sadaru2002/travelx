# TravelX — API Gateway & Endpoint Overview

## Single Entry Point
All frontend and client traffic flows through the API Gateway:
- **Base URL:** `http://localhost:4000/api`
- **Rate Limit:** 120 requests per minute per IP address.
- **Authentication:** `travelx_access` HTTP-only SameSite cookie OR `Authorization: Bearer <jwt>` header.

## Service Routing Map

| Public Gateway Path | Target Microservice | Internal Port | Access Control |
|---|---|---|---|
| `/api/auth/register` | `auth-service` | 4001 | Public |
| `/api/auth/login` | `auth-service` | 4001 | Public |
| `/api/auth/logout` | `api-gateway` | 4000 | Authenticated |
| `/api/auth/me` | `auth-service` | 4001 | Authenticated |
| `/api/auth/operators/pending` | `auth-service` | 4001 | Admin only |
| `/api/auth/operators/:id/approve` | `auth-service` | 4001 | Admin only |
| `/api/tours` | `tour-service` | 4002 | Public |
| `/api/tours/:id` | `tour-service` | 4002 | Public |
| `/api/operator/tours` | `tour-service` | 4002 | Operator only |
| `/api/operator/tours/:id/publish` | `tour-service` | 4002 | Operator only |
| `/api/departures` | `availability-service` | 4003 | Public |
| `/api/operator/departures` | `availability-service` | 4003 | Operator only |
| `/api/bookings` | `booking-service` | 4004 | Traveler only |
| `/api/bookings/mine` | `booking-service` | 4004 | Traveler only |
| `/api/bookings/operator` | `booking-service` | 4004 | Operator only |
| `/api/bookings/:id/decision` | `booking-service` | 4004 | Operator only |
| `/api/bookings/:id/cancel` | `booking-service` | 4004 | Traveler / Operator |
| `/api/notifications` | `notification-service` | 4005 | Authenticated |
| `/api/notifications/:id/read` | `notification-service` | 4005 | Authenticated |

