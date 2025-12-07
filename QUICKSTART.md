# 🚀 Quick Start Guide

Get your Real-Time Dashboard up and running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- PostgreSQL database (or Supabase account)
- Git installed

---

## Step 1: Install Dependencies

```bash
npm install
```

This will install all required packages including:
- Next.js 14
- TypeScript
- Prisma
- Socket.IO
- Recharts & D3.js
- Tailwind CSS

---

## Step 2: Set Up Environment Variables

Create `.env.local` file in the root directory:

```bash
cp .env.example .env.local
```

### Option A: Using Supabase (Recommended for Quick Start)

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Get your connection details from Settings → Database
4. Update `.env.local`:

```env
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres"
NEXT_PUBLIC_SUPABASE_URL="https://[YOUR-PROJECT-REF].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="[YOUR-ANON-KEY]"
JWT_SECRET="your-random-32-character-secret-key-here"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_WS_URL="http://localhost:3000"
```

### Option B: Using Local PostgreSQL

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/dashboard_db"
JWT_SECRET="your-random-32-character-secret-key-here"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_WS_URL="http://localhost:3000"
```

---

## Step 3: Set Up Database

```bash
# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:migrate

# Seed database with sample data
npm run db:seed
```

You should see:
```
✅ Cleared existing data
✅ Created users
✅ Created sample metrics
✅ Created sample events
✅ Created dashboards with widgets
✅ Created activity logs

🎉 Database seeded successfully!

Test Accounts:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Admin:    admin@dashboard.com    / Password@123
Analyst:  analyst@dashboard.com  / Password@123
Viewer:   viewer@dashboard.com   / Password@123
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## Step 4: Start Development Server

```bash
npm run dev
```

The application will start at `http://localhost:3000`

---

## Step 5: Login & Explore

1. Open `http://localhost:3000` in your browser
2. Click "Login" or navigate to `/login`
3. Use one of the test accounts:
   - **Admin:** `admin@dashboard.com` / `Password@123`
   - **Analyst:** `analyst@dashboard.com` / `Password@123`
   - **Viewer:** `viewer@dashboard.com` / `Password@123`

4. You'll be redirected to the dashboard with:
   - Real-time metric cards
   - Interactive charts (Line, Bar, Pie)
   - Live WebSocket updates
   - Recent activity feed

---

## What's Next?

### Explore Features

- **Real-Time Updates:** Watch metrics update live via WebSocket
- **Interactive Charts:** Hover over charts to see detailed tooltips
- **Role-Based Access:** Try different user roles to see permission differences
- **Responsive Design:** Resize your browser or open on mobile

### Customize Your Dashboard

1. **Add New Metrics:**
   ```bash
   # Use the API
   curl -X POST http://localhost:3000/api/metrics \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Custom Metric",
       "category": "CUSTOM",
       "value": 100,
       "unit": "count"
     }'
   ```

2. **Create Dashboards:**
   - Navigate to dashboards section
   - Click "Create Dashboard"
   - Add widgets and configure

3. **View Database:**
   ```bash
   npm run db:studio
   ```
   Opens Prisma Studio at `http://localhost:5555`

### Development Tools

```bash
# Type checking
npm run type-check

# Linting
npm run lint

# Format code
npm run format

# Run tests (when implemented)
npm run test
```

---

## Common Issues & Solutions

### Issue: Database connection failed

**Solution:**
- Check `DATABASE_URL` in `.env.local`
- Ensure PostgreSQL is running (if local)
- Verify Supabase project is active (if using Supabase)
- Check firewall settings

### Issue: Prisma client not generated

**Solution:**
```bash
npm run db:generate
```

### Issue: Module not found errors

**Solution:**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Issue: WebSocket not connecting

**Solution:**
- Check `NEXT_PUBLIC_WS_URL` in `.env.local`
- Ensure it matches your dev server URL
- Check browser console for errors

### Issue: Port 3000 already in use

**Solution:**
```bash
# Use different port
PORT=3001 npm run dev
```

---

## Project Structure Overview

```
├── src/
│   ├── app/                  # Next.js pages & API routes
│   │   ├── api/             # API endpoints
│   │   ├── dashboard/       # Dashboard page
│   │   └── login/           # Login page
│   ├── components/          # React components
│   │   ├── charts/          # Chart components
│   │   └── ui/              # UI components
│   ├── lib/                 # Core utilities
│   │   ├── auth/            # Authentication
│   │   ├── db/              # Database client
│   │   └── websocket/       # WebSocket server
│   └── types/               # TypeScript types
├── prisma/                  # Database schema & migrations
├── docs/                    # Documentation
└── public/                  # Static assets
```

---

## Next Steps

1. **Read the Documentation:**
   - [Architecture](./docs/ARCHITECTURE.md)
   - [API Documentation](./docs/API.md)
   - [Deployment Guide](./docs/DEPLOYMENT.md)

2. **Customize the Application:**
   - Modify chart configurations
   - Add new visualizations
   - Create custom dashboards

3. **Deploy to Production:**
   - Follow the [Deployment Guide](./docs/DEPLOYMENT.md)
   - Deploy to Vercel or Netlify
   - Set up custom domain

---

## Getting Help

- **Documentation:** Check the `docs/` folder
- **Issues:** Open an issue on GitHub
- **API Reference:** See `docs/API.md`

---

## Success Checklist

- [ ] Dependencies installed
- [ ] Environment variables configured
- [ ] Database migrated and seeded
- [ ] Development server running
- [ ] Logged in successfully
- [ ] Dashboard displaying charts
- [ ] WebSocket connection active

---

**Congratulations! 🎉**

Your Real-Time Dashboard is now running. Start exploring and building amazing visualizations!
