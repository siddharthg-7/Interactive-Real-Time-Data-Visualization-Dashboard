# 🚀 Deployment Guide

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Database Setup](#database-setup)
4. [Vercel Deployment](#vercel-deployment)
5. [Netlify Deployment](#netlify-deployment)
6. [Docker Deployment](#docker-deployment)
7. [Post-Deployment](#post-deployment)
8. [Troubleshooting](#troubleshooting)

---

## Prerequisites

- Node.js 18+ installed
- PostgreSQL 16+ database (Supabase recommended)
- Git installed
- Vercel/Netlify account (for deployment)

---

## Environment Setup

### 1. Clone Repository
```bash
git clone <your-repo-url>
cd Interactive-Real-Time-Data-Visualization-Dashboard
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables

Create `.env.local` file:

```env
# Database
DATABASE_URL="postgresql://user:password@host:5432/database?schema=public"

# Supabase (for Realtime features)
NEXT_PUBLIC_SUPABASE_URL="https://xxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"

# JWT Authentication
JWT_SECRET="your-super-secret-jwt-key-min-32-characters-long"
JWT_EXPIRES_IN="24h"

# App Configuration
NEXT_PUBLIC_APP_URL="https://your-domain.com"
NEXT_PUBLIC_WS_URL="wss://your-domain.com"
NODE_ENV="production"
```

---

## Database Setup

### Option 1: Supabase (Recommended)

1. **Create Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Create new project
   - Copy connection string

2. **Get Connection String**
   ```
   Settings → Database → Connection String → URI
   ```

3. **Update DATABASE_URL**
   ```env
   DATABASE_URL="postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres"
   ```

### Option 2: Self-Hosted PostgreSQL

1. **Install PostgreSQL**
   ```bash
   # Ubuntu/Debian
   sudo apt-get install postgresql postgresql-contrib
   
   # macOS
   brew install postgresql
   ```

2. **Create Database**
   ```bash
   psql -U postgres
   CREATE DATABASE dashboard_db;
   CREATE USER dashboard_user WITH PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE dashboard_db TO dashboard_user;
   ```

3. **Update DATABASE_URL**
   ```env
   DATABASE_URL="postgresql://dashboard_user:your_password@localhost:5432/dashboard_db"
   ```

### Run Migrations

```bash
# Generate Prisma client
npm run db:generate

# Run migrations
npm run db:migrate

# Seed database with sample data
npm run db:seed
```

---

## Vercel Deployment

### 1. Install Vercel CLI
```bash
npm i -g vercel
```

### 2. Login to Vercel
```bash
vercel login
```

### 3. Deploy
```bash
# Preview deployment
vercel

# Production deployment
vercel --prod
```

### 4. Configure Environment Variables

In Vercel Dashboard:
1. Go to Project Settings → Environment Variables
2. Add all variables from `.env.local`
3. Redeploy

### 5. Configure Build Settings

**Build Command:**
```bash
npm run build
```

**Output Directory:**
```
.next
```

**Install Command:**
```bash
npm install
```

### 6. Database Migrations on Vercel

Add to `package.json`:
```json
{
  "scripts": {
    "vercel-build": "prisma generate && prisma migrate deploy && next build"
  }
}
```

---

## Netlify Deployment

### 1. Install Netlify CLI
```bash
npm i -g netlify-cli
```

### 2. Login to Netlify
```bash
netlify login
```

### 3. Initialize Site
```bash
netlify init
```

### 4. Configure Build Settings

Create `netlify.toml`:
```toml
[build]
  command = "npm run build"
  publish = ".next"

[build.environment]
  NODE_VERSION = "18"

[[plugins]]
  package = "@netlify/plugin-nextjs"
```

### 5. Deploy
```bash
# Preview
netlify deploy

# Production
netlify deploy --prod
```

### 6. Environment Variables

```bash
netlify env:set DATABASE_URL "your-database-url"
netlify env:set JWT_SECRET "your-jwt-secret"
# ... add all other variables
```

---

## Docker Deployment

### 1. Create Dockerfile

```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED 1

RUN npx prisma generate
RUN npm run build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

### 2. Create docker-compose.yml

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - JWT_SECRET=${JWT_SECRET}
      - NEXT_PUBLIC_APP_URL=${NEXT_PUBLIC_APP_URL}
    depends_on:
      - postgres

  postgres:
    image: postgres:16-alpine
    environment:
      - POSTGRES_USER=dashboard_user
      - POSTGRES_PASSWORD=dashboard_pass
      - POSTGRES_DB=dashboard_db
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  postgres_data:
```

### 3. Build and Run

```bash
# Build image
docker build -t realtime-dashboard .

# Run with docker-compose
docker-compose up -d

# Run migrations
docker-compose exec app npx prisma migrate deploy
docker-compose exec app npx prisma db seed
```

---

## Post-Deployment

### 1. Verify Deployment

```bash
# Check health
curl https://your-domain.com/api/health

# Test authentication
curl -X POST https://your-domain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@dashboard.com","password":"Password@123"}'
```

### 2. Set Up Monitoring

**Vercel Analytics:**
```bash
npm install @vercel/analytics
```

Add to `layout.tsx`:
```tsx
import { Analytics } from '@vercel/analytics/react';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

### 3. Configure Custom Domain

**Vercel:**
1. Go to Project Settings → Domains
2. Add your domain
3. Update DNS records

**Netlify:**
1. Go to Domain Settings
2. Add custom domain
3. Configure DNS

### 4. Enable HTTPS

Both Vercel and Netlify provide automatic HTTPS with Let's Encrypt.

### 5. Set Up Database Backups

**Supabase:**
- Automatic daily backups on Pro plan
- Manual backups: Dashboard → Database → Backups

**Self-Hosted:**
```bash
# Create backup script
#!/bin/bash
pg_dump -U dashboard_user dashboard_db > backup_$(date +%Y%m%d).sql

# Add to crontab
0 2 * * * /path/to/backup.sh
```

---

## Performance Optimization

### 1. Enable Caching

Add to `next.config.js`:
```javascript
module.exports = {
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, s-maxage=60, stale-while-revalidate=120',
          },
        ],
      },
    ];
  },
};
```

### 2. Database Connection Pooling

Use PgBouncer or Supabase connection pooling:
```env
DATABASE_URL="postgresql://user:pass@host:6543/db?pgbouncer=true"
```

### 3. CDN Configuration

Enable CDN for static assets in Vercel/Netlify dashboard.

---

## Troubleshooting

### Build Failures

**Issue:** Prisma client not generated
```bash
# Solution
npm run db:generate
```

**Issue:** Module not found
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Database Connection Issues

**Issue:** Connection timeout
```bash
# Check DATABASE_URL format
# Ensure database is accessible from deployment platform
# Whitelist deployment IP in database firewall
```

### WebSocket Connection Fails

**Issue:** WebSocket not connecting in production
```javascript
// Update NEXT_PUBLIC_WS_URL to use wss://
NEXT_PUBLIC_WS_URL="wss://your-domain.com"
```

### Environment Variables Not Loading

**Issue:** Variables undefined in production
```bash
# Ensure all variables are set in deployment platform
# Redeploy after adding variables
# Check variable names match exactly
```

---

## Rollback Strategy

### Vercel
```bash
# List deployments
vercel ls

# Promote previous deployment
vercel promote <deployment-url>
```

### Netlify
```bash
# List deploys
netlify deploy:list

# Restore previous deploy
netlify deploy:restore <deploy-id>
```

### Database Rollback
```bash
# Rollback last migration
npx prisma migrate resolve --rolled-back <migration-name>
```

---

## Security Checklist

- [ ] All environment variables set securely
- [ ] HTTPS enabled
- [ ] JWT_SECRET is strong and unique
- [ ] Database credentials are secure
- [ ] CORS configured correctly
- [ ] Rate limiting enabled
- [ ] Security headers configured
- [ ] Database backups automated
- [ ] Monitoring and alerts set up

---

## Support

For deployment issues:
1. Check logs: `vercel logs` or `netlify logs`
2. Review environment variables
3. Verify database connection
4. Check build output
5. Open issue on GitHub

---

**Deployment Complete! 🎉**

Your dashboard is now live and ready for production use.
