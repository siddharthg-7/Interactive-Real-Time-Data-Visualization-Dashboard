# 📚 API Documentation

## Base URL
```
Development: http://localhost:3000/api
Production: https://your-domain.com/api
```

## Authentication

All protected endpoints require a JWT token in the Authorization header or as an HTTP-only cookie.

```http
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### POST /api/auth/login
Login with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password@123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "clx...",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "ANALYST",
      "status": "ACTIVE"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Errors:**
- `400` - Validation error
- `401` - Invalid credentials
- `403` - Account not active

---

### POST /api/auth/register
Create a new user account.

**Request Body:**
```json
{
  "email": "newuser@example.com",
  "password": "SecurePass@123",
  "firstName": "Jane",
  "lastName": "Smith"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": { ... },
    "token": "..."
  },
  "message": "Account created successfully"
}
```

**Errors:**
- `400` - Validation error / Weak password
- `409` - Email already registered

---

### POST /api/auth/logout
Logout current user.

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### GET /api/auth/me
Get current authenticated user.

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "clx...",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "ANALYST",
    "status": "ACTIVE",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "lastLoginAt": "2024-01-15T10:30:00.000Z"
  }
}
```

---

## Metrics Endpoints

### GET /api/metrics
Get metrics with pagination and filtering.

**Query Parameters:**
- `page` (number, default: 1) - Page number
- `limit` (number, default: 50) - Items per page
- `category` (string) - Filter by category (SALES, TRAFFIC, PERFORMANCE, ENGAGEMENT, REVENUE, CUSTOM)
- `name` (string) - Search by metric name
- `timeRange` (string, default: "7d") - Time range (e.g., "7d", "30d", "1h")
- `sortBy` (string, default: "timestamp") - Sort field
- `sortOrder` (string, default: "desc") - Sort order (asc/desc)

**Example:**
```
GET /api/metrics?category=REVENUE&timeRange=30d&limit=100
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "clx...",
      "name": "Daily Revenue",
      "category": "REVENUE",
      "value": 12500.50,
      "unit": "USD",
      "metadata": {},
      "timestamp": "2024-01-15T00:00:00.000Z",
      "createdAt": "2024-01-15T00:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 150,
    "totalPages": 3
  }
}
```

---

### POST /api/metrics
Create a new metric (Admin/Analyst only).

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "name": "Daily Revenue",
  "category": "REVENUE",
  "value": 12500.50,
  "unit": "USD",
  "metadata": {
    "source": "stripe",
    "region": "US"
  }
}
```

**Response (200):**
```json
{
  "success": true,
  "data": { ... },
  "message": "Metric created successfully"
}
```

**Errors:**
- `400` - Missing required fields
- `403` - Insufficient permissions

---

## Dashboard Endpoints

### GET /api/dashboards
List user dashboards.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `page` (number, default: 1)
- `limit` (number, default: 20)

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "clx...",
      "name": "Sales Analytics",
      "description": "Real-time sales performance",
      "userId": "clx...",
      "isPublic": true,
      "layout": { "cols": 12, "rowHeight": 100 },
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-15T00:00:00.000Z",
      "user": {
        "id": "clx...",
        "firstName": "John",
        "lastName": "Doe",
        "email": "john@example.com"
      },
      "widgets": [
        {
          "id": "clx...",
          "type": "LINE_CHART",
          "title": "Revenue Trend"
        }
      ]
    }
  ],
  "pagination": { ... }
}
```

---

### POST /api/dashboards
Create a new dashboard (Analyst/Admin only).

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "name": "My Dashboard",
  "description": "Custom analytics dashboard",
  "isPublic": false,
  "layout": {
    "cols": 12,
    "rowHeight": 100
  }
}
```

**Response (200):**
```json
{
  "success": true,
  "data": { ... },
  "message": "Dashboard created successfully"
}
```

**Errors:**
- `403` - Viewers cannot create dashboards

---

## WebSocket Events

### Connection
```javascript
const socket = io('ws://localhost:3000', {
  auth: { token: 'your-jwt-token' }
});
```

### Events

#### `connect`
Emitted when connected to server.

#### `disconnect`
Emitted when disconnected.

#### `metric:update`
Real-time metric updates.

**Payload:**
```json
{
  "event": "metric:update",
  "data": {
    "metric": { ... },
    "change": 150.25,
    "percentChange": 12.5
  },
  "timestamp": 1705320000000
}
```

#### `dashboard:update`
Dashboard changes.

**Subscribe:**
```javascript
socket.emit('subscribe:dashboard', 'dashboard-id');
```

**Unsubscribe:**
```javascript
socket.emit('unsubscribe:dashboard', 'dashboard-id');
```

---

## Error Responses

All errors follow this format:

```json
{
  "error": "Error message description"
}
```

**Common Status Codes:**
- `400` - Bad Request (validation error)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate resource)
- `500` - Internal Server Error

---

## Rate Limiting

- **Default:** 100 requests per 15 minutes per IP
- **Authenticated:** 1000 requests per 15 minutes per user

Rate limit headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1705320000
```

---

## Pagination

All list endpoints support pagination:

**Query Parameters:**
- `page` - Page number (1-indexed)
- `limit` - Items per page (max: 100)

**Response:**
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 250,
    "totalPages": 5
  }
}
```

---

## Filtering & Sorting

**Time Ranges:**
- `1h`, `6h`, `12h`, `24h` - Hours
- `7d`, `30d`, `90d` - Days
- `1w`, `2w`, `4w` - Weeks
- `1m`, `3m`, `6m`, `12m` - Months
- `1y` - Year

**Sort Orders:**
- `asc` - Ascending
- `desc` - Descending

---

## Best Practices

1. **Always use HTTPS in production**
2. **Store tokens securely** (httpOnly cookies recommended)
3. **Implement exponential backoff** for retries
4. **Use WebSockets** for real-time data instead of polling
5. **Batch requests** when possible
6. **Cache responses** appropriately

---

## Code Examples

### JavaScript/TypeScript
```typescript
// Login
const response = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});
const { data } = await response.json();

// Fetch metrics
const metrics = await fetch('/api/metrics?timeRange=7d&limit=100', {
  headers: { 'Authorization': `Bearer ${token}` }
});
```

### cURL
```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@dashboard.com","password":"Password@123"}'

# Get metrics
curl http://localhost:3000/api/metrics?timeRange=7d \
  -H "Authorization: Bearer YOUR_TOKEN"
```
