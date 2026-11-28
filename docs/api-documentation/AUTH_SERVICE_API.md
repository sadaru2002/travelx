# Identity Service (auth-service) API Documentation

**Port:** 4001 | **Database:** `travelx_auth`

### 1. Register Account
- **POST** `/auth/register`
- **Body:**
```json
{
  "name": "Ruwan Perera",
  "email": "ruwan@example.com",
  "password": "Password123!",
  "role": "traveler" // or "operator"
}
```
- **Response (201 Created):**
```json
{
  "user": {
    "id": "6732a1...",
    "name": "Ruwan Perera",
    "email": "ruwan@example.com",
    "role": "traveler",
    "operatorApproved": false,
    "active": true
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 2. User Login
- **POST** `/auth/login`
- **Body:** `{"email": "ruwan@example.com", "password": "Password123!"}`
- **Response (200 OK):** User DTO and signed JWT token.

### 3. Current User Profile
- **GET** `/auth/me`
- **Headers:** `Authorization: Bearer <token>`
- **Response (200 OK):** Current session user DTO.

### 4. Pending Operators (Admin Governance)
- **GET** `/auth/operators/pending`
- **Headers:** `Authorization: Bearer <admin-token>`
- **Response (200 OK):** Array of pending operator accounts.

### 5. Approve Operator (Admin Governance)
- **POST** `/auth/operators/:id/approve`
- **Headers:** `Authorization: Bearer <admin-token>`
- **Response (200 OK):** Updated user DTO with `operatorApproved: true`.

### 6. Internal User Verification
- **GET** `/internal/users/:id`
- **Headers:** `x-service-key: <internal-key>`
- **Response (200 OK):** Internal user details used by Catalog and Booking services.

