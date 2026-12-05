# Tour Catalog Service (tour-service) API Documentation

**Port:** 4002 | **Database:** `travelx_catalog`

### 1. Search Published Tours
- **GET** `/tours?q=safari&destination=Yala&category=Safari`
- **Access:** Public
- **Response (200 OK):**
```json
{
  "tours": [
    {
      "id": "6732b2...",
      "operatorId": "6732a1...",
      "title": "Yala National Park Morning Safari",
      "destination": "Yala",
      "meetingLocation": "Yala Gate 1",
      "description": "Spot leopards and elephants on this morning drive.",
      "imageDataUrl": null,
      "category": "Safari",
      "durationHours": 4,
      "price": 15000,
      "currency": "LKR",
      "published": true
    }
  ]
}
```

### 2. Get Tour Details
- **GET** `/tours/:id`
- **Access:** Public

### 3. Operator Tours
- **GET** `/operator/tours`
- **Access:** Operator only

### 4. Create Tour
- **POST** `/operator/tours`
- **Access:** Operator only (Must be approved by administrator)
- `imageDataUrl` accepts a base64 data URL for a JPEG, PNG, or WebP image of up to 512 KiB. The API accepts an omitted value or `null` for tours without an uploaded photo. Tour responses include the saved data URL or `null`.
- **Body:**
```json
{
  "title": "Ella Rock Sunrise Hike",
  "destination": "Ella",
  "meetingLocation": "Ella Train Station",
  "description": "Guided sunrise hike through tea plantations to Ella Rock.",
  "category": "Hiking",
  "durationHours": 3.5,
  "price": 6000
}
```

### 5. Publish Tour
- **POST** `/operator/tours/:id/publish`
- **Access:** Operator only (Must be approved)

### 6. Internal Tour Lookup
- **GET** `/internal/tours/:id`
- **Access:** Internal Service Key

### 7. Update Tour
- **PATCH** `/operator/tours/:id`
- **Access:** Operator who owns the tour
- Include `imageDataUrl` to replace the photo, send `null` to clear it, or omit the field to keep the saved photo.

