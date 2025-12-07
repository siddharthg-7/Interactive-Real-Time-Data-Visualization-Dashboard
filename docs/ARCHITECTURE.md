# 🏗️ System Architecture

## Overview

The Real-Time Data Visualization Dashboard is built using a modern, scalable architecture with clear separation of concerns and production-grade patterns.

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLIENT TIER                                 │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  Next.js 14 React Application (TypeScript)                   │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐             │  │
│  │  │   Pages    │  │ Components │  │   Hooks    │             │  │
│  │  │  Routing   │  │  UI/Charts │  │  WebSocket │             │  │
│  │  └────────────┘  └────────────┘  └────────────┘             │  │
│  │                                                               │  │
│  │  State Management: Zustand + React Query                     │  │
│  │  Styling: Tailwind CSS + Glassmorphism                       │  │
│  │  Charts: Recharts + D3.js                                    │  │
│  └──────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                              ↕ HTTPS/WSS
┌─────────────────────────────────────────────────────────────────────┐
│                      APPLICATION TIER                               │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  Next.js API Routes + Middleware                             │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐             │  │
│  │  │    Auth    │  │  Metrics   │  │ Dashboards │             │  │
│  │  │   Routes   │  │   Routes   │  │   Routes   │             │  │
│  │  └────────────┘  └────────────┘  └────────────┘             │  │
│  │                                                               │  │
│  │  ┌────────────────────────────────────────────┐             │  │
│  │  │  WebSocket Server (Socket.IO)              │             │  │
│  │  │  - Authentication                          │             │  │
│  │  │  - Room Management                         │             │  │
│  │  │  - Real-time Broadcasting                  │             │  │
│  │  └────────────────────────────────────────────┘             │  │
│  │                                                               │  │
│  │  Middleware: JWT Validation, RBAC, Rate Limiting             │  │
│  └──────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                              ↕ SQL
┌─────────────────────────────────────────────────────────────────────┐
│                         DATA TIER                                   │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  PostgreSQL 16 Database                                      │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐             │  │
│  │  │   Users    │  │  Metrics   │  │ Dashboards │             │  │
│  │  │  Sessions  │  │   Events   │  │  Widgets   │             │  │
│  │  └────────────┘  └────────────┘  └────────────┘             │  │
│  │                                                               │  │
│  │  ORM: Prisma                                                 │  │
│  │  Connection Pooling: PgBouncer                               │  │
│  │  Indexing: Optimized for time-series queries                │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  Supabase Realtime (Optional)                                │  │
│  │  - Database change subscriptions                             │  │
│  │  - Alternative to WebSocket for some use cases              │  │
│  └──────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Component Architecture

### Frontend Components

```
src/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Auth group (login, register)
│   ├── (dashboard)/              # Protected dashboard routes
│   ├── api/                      # API route handlers
│   └── layout.tsx                # Root layout
│
├── components/
│   ├── charts/                   # Visualization components
│   │   ├── LineChart.tsx         # Recharts line chart
│   │   ├── BarChart.tsx          # Recharts bar chart
│   │   ├── PieChart.tsx          # Recharts pie chart
│   │   ├── ForceGraph.tsx        # D3.js force-directed graph
│   │   ├── SankeyDiagram.tsx     # D3.js Sankey diagram
│   │   └── Heatmap.tsx           # D3.js calendar heatmap
│   │
│   ├── ui/                       # Reusable UI components
│   │   ├── MetricCard.tsx        # KPI card component
│   │   ├── Button.tsx            # Button component
│   │   ├── Input.tsx             # Form input
│   │   └── Modal.tsx             # Modal dialog
│   │
│   └── layout/                   # Layout components
│       ├── Header.tsx            # App header
│       ├── Sidebar.tsx           # Navigation sidebar
│       └── Footer.tsx            # App footer
│
├── hooks/                        # Custom React hooks
│   ├── useWebSocket.ts           # WebSocket connection
│   ├── useAuth.ts                # Authentication state
│   └── useMetrics.ts             # Metrics data fetching
│
├── lib/                          # Core utilities
│   ├── auth/                     # Authentication logic
│   ├── db/                       # Database client
│   ├── websocket/                # WebSocket server
│   └── utils/                    # Helper functions
│
└── types/                        # TypeScript definitions
    └── index.ts                  # Type exports
```

---

## Data Flow

### 1. Authentication Flow

```
User Login Request
    ↓
POST /api/auth/login
    ↓
Validate Credentials (bcrypt)
    ↓
Generate JWT Token (jose)
    ↓
Set HTTP-only Cookie
    ↓
Return User + Token
    ↓
Client stores token in localStorage (for WebSocket)
    ↓
Subsequent requests include token in Authorization header
    ↓
Middleware validates JWT
    ↓
Request proceeds with user context
```

### 2. Real-Time Data Flow

```
Metric Created (POST /api/metrics)
    ↓
Save to PostgreSQL
    ↓
Broadcast via WebSocket Server
    ↓
    ├─→ All clients subscribed to "metrics:all"
    ├─→ Clients subscribed to specific category
    └─→ Dashboard-specific subscribers
    ↓
Client receives WebSocket message
    ↓
Update React state
    ↓
Re-render charts with new data
```

### 3. Dashboard Loading Flow

```
User navigates to /dashboard
    ↓
Middleware checks authentication
    ↓
Fetch user data (GET /api/auth/me)
    ↓
Fetch metrics (GET /api/metrics?timeRange=7d)
    ↓
Establish WebSocket connection
    ↓
Subscribe to metric updates
    ↓
Render dashboard with initial data
    ↓
Listen for real-time updates
    ↓
Update UI on new data
```

---

## Security Architecture

### Authentication & Authorization

```
┌─────────────────────────────────────────┐
│  Request with JWT Token                 │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│  Next.js Middleware                     │
│  - Extract token from cookie/header     │
│  - Verify JWT signature                 │
│  - Check expiration                     │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│  Role-Based Access Control (RBAC)      │
│  - Check user role                      │
│  - Validate permissions                 │
│  - Allow/Deny access                    │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│  API Route Handler                      │
│  - Process request                      │
│  - Log activity                         │
│  - Return response                      │
└─────────────────────────────────────────┘
```

### Security Layers

1. **Transport Security**
   - HTTPS/TLS encryption
   - WSS for WebSocket
   - Secure headers (HSTS, CSP, X-Frame-Options)

2. **Authentication**
   - JWT tokens with HS256 algorithm
   - HTTP-only cookies
   - 24-hour token expiration
   - Refresh token rotation

3. **Authorization**
   - Role-based access control (Admin, Analyst, Viewer)
   - Resource ownership validation
   - Permission-based API access

4. **Data Protection**
   - Parameterized SQL queries (Prisma ORM)
   - Input validation (Zod schemas)
   - XSS prevention (React escaping)
   - CSRF protection (SameSite cookies)

5. **Rate Limiting**
   - 100 requests/15min for unauthenticated
   - 1000 requests/15min for authenticated
   - IP-based throttling

6. **Audit Logging**
   - All mutations logged to activity_logs
   - User actions tracked
   - Failed login attempts monitored

---

## Database Schema Design

### Entity Relationship Diagram

```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│    User     │────────<│  Dashboard   │>────────│   Widget    │
│             │   1:N   │              │   1:N   │             │
│ - id        │         │ - id         │         │ - id        │
│ - email     │         │ - name       │         │ - type      │
│ - role      │         │ - userId     │         │ - title     │
│ - password  │         │ - isPublic   │         │ - config    │
└─────────────┘         └──────────────┘         └─────────────┘
      │                                                  
      │ 1:N                                              
      ↓                                                  
┌─────────────┐         ┌──────────────┐                
│ ActivityLog │         │    Metric    │                
│             │         │              │                
│ - id        │         │ - id         │                
│ - userId    │         │ - name       │                
│ - action    │         │ - category   │                
│ - resource  │         │ - value      │                
└─────────────┘         │ - timestamp  │                
                        └──────────────┘                
```

### Indexing Strategy

```sql
-- Users table
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- Metrics table (time-series optimized)
CREATE INDEX idx_metrics_timestamp ON metrics(timestamp DESC);
CREATE INDEX idx_metrics_category ON metrics(category);
CREATE INDEX idx_metrics_name_timestamp ON metrics(name, timestamp DESC);

-- Activity logs
CREATE INDEX idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_timestamp ON activity_logs(timestamp DESC);

-- Dashboards
CREATE INDEX idx_dashboards_user_id ON dashboards(user_id);
CREATE INDEX idx_dashboards_is_public ON dashboards(is_public);
```

---

## WebSocket Architecture

### Connection Management

```
Client Connection
    ↓
Authentication Middleware
    ├─ Extract token from handshake
    ├─ Verify JWT
    └─ Attach user data to socket
    ↓
Connection Established
    ↓
Join user-specific room: "user:{userId}"
    ↓
Client subscribes to channels:
    ├─ "metrics:all"
    ├─ "metrics:{category}"
    └─ "dashboard:{dashboardId}"
    ↓
Server broadcasts updates to rooms
    ↓
Client receives and processes messages
```

### Event Types

- `connect` - Client connected
- `disconnect` - Client disconnected
- `subscribe:dashboard` - Subscribe to dashboard updates
- `subscribe:metrics` - Subscribe to metric updates
- `metric:update` - New metric data
- `dashboard:update` - Dashboard changed
- `error` - Error occurred

---

## Performance Optimizations

### Frontend

1. **Code Splitting**
   - Dynamic imports for chart components
   - Route-based splitting via Next.js

2. **Lazy Loading**
   - Charts load on viewport intersection
   - Images lazy loaded

3. **Memoization**
   - React.memo for expensive components
   - useMemo for computed values
   - useCallback for event handlers

4. **Virtualization**
   - react-window for large lists
   - Pagination for tables

### Backend

1. **Database Query Optimization**
   - Indexed columns for frequent queries
   - Limit result sets
   - Use SELECT specific columns

2. **Caching Strategy**
   - In-memory cache for frequent queries
   - Cache invalidation on mutations
   - CDN for static assets

3. **Connection Pooling**
   - Prisma connection pooling
   - PgBouncer for PostgreSQL

4. **WebSocket Batching**
   - Group updates every 100ms
   - Send only changed data

---

## Scalability Considerations

### Horizontal Scaling

```
Load Balancer (Vercel/Netlify)
    ↓
┌─────────┐  ┌─────────┐  ┌─────────┐
│ Server1 │  │ Server2 │  │ Server3 │
└─────────┘  └─────────┘  └─────────┘
    ↓            ↓            ↓
┌──────────────────────────────────┐
│  PostgreSQL (Primary + Replicas) │
└──────────────────────────────────┘
```

### WebSocket Scaling

For multi-server WebSocket:
- Use Redis adapter for Socket.IO
- Sticky sessions for load balancing
- Horizontal pod autoscaling (Kubernetes)

---

## Monitoring & Observability

### Metrics to Track

- Request latency (p50, p95, p99)
- Error rates
- WebSocket connection count
- Database query performance
- Memory usage
- CPU utilization

### Tools

- Vercel Analytics
- Sentry for error tracking
- PostgreSQL slow query log
- Custom activity logging

---

## Technology Stack Summary

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | Next.js 14 | React framework with SSR |
| Language | TypeScript | Type safety |
| Styling | Tailwind CSS | Utility-first CSS |
| Charts | Recharts + D3.js | Data visualization |
| State | Zustand | Global state management |
| Data Fetching | React Query | Server state management |
| Backend | Next.js API Routes | RESTful API |
| Real-time | Socket.IO | WebSocket server |
| Database | PostgreSQL 16 | Relational database |
| ORM | Prisma | Type-safe database client |
| Auth | JWT (jose) | Authentication |
| Validation | Zod | Schema validation |
| Deployment | Vercel/Netlify | Serverless hosting |

---

## Future Enhancements

1. **Redis Integration**
   - Caching layer
   - Session storage
   - WebSocket adapter

2. **Elasticsearch**
   - Full-text search
   - Log aggregation
   - Analytics

3. **Message Queue**
   - RabbitMQ/Kafka for async processing
   - Background jobs

4. **Microservices**
   - Separate services for heavy computations
   - Independent scaling

---

This architecture provides a solid foundation for a production-grade, scalable real-time dashboard application.
