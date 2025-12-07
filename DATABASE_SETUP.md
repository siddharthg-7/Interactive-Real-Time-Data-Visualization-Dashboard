# 🚀 Database Setup Instructions

## Quick Setup with Supabase (Recommended - Free)

### Step 1: Create Supabase Account
1. Go to https://supabase.com
2. Sign up for a free account
3. Click "New Project"
4. Fill in:
   - Name: `realtime-dashboard`
   - Database Password: (create a strong password - save it!)
   - Region: Choose closest to you
   - Click "Create new project"

### Step 2: Get Connection String
1. Wait for project to be created (~2 minutes)
2. Go to **Settings** → **Database**
3. Scroll to **Connection String** section
4. Copy the **URI** connection string
5. It looks like: `postgresql://postgres:[YOUR-PASSWORD]@db.xxx.supabase.co:5432/postgres`

### Step 3: Update .env.local
Open `.env.local` and update these lines:

```env
# Replace with your Supabase connection string
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.xxx.supabase.co:5432/postgres"

# Get these from Settings → API
NEXT_PUBLIC_SUPABASE_URL="https://xxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key-here"

# Generate a random 32+ character string for JWT
JWT_SECRET="change-this-to-a-random-32-character-secret"
```

### Step 4: Run Database Setup
```bash
# Generate Prisma client
npm run db:generate

# Create database tables
npm run db:migrate

# Add sample data
npm run db:seed
```

---

## Alternative: Local PostgreSQL

If you prefer local database:

### Step 1: Install PostgreSQL
- **Windows:** Download from https://www.postgresql.org/download/windows/
- **Mac:** `brew install postgresql`
- **Linux:** `sudo apt-get install postgresql`

### Step 2: Create Database
```bash
# Start PostgreSQL
# Windows: It should start automatically
# Mac: brew services start postgresql
# Linux: sudo service postgresql start

# Create database
psql -U postgres
CREATE DATABASE dashboard_db;
\q
```

### Step 3: Update .env.local
```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/dashboard_db"
JWT_SECRET="change-this-to-a-random-32-character-secret"
```

### Step 4: Run Setup
```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

---

## Generate JWT Secret

Use one of these methods:

### Method 1: Node.js
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Method 2: Online
Visit: https://generate-secret.vercel.app/32

### Method 3: Manual
Just type a random 32+ character string

---

## Verify Setup

After running the setup commands, you should see:

```
✅ Created users
✅ Created sample metrics
✅ Created dashboards
🎉 Database seeded successfully!

Test Accounts:
Admin:    admin@dashboard.com    / Password@123
Analyst:  analyst@dashboard.com  / Password@123
Viewer:   viewer@dashboard.com   / Password@123
```

---

## Troubleshooting

### Error: "Can't reach database server"
- Check your DATABASE_URL is correct
- Ensure database is running
- Check firewall settings

### Error: "Authentication failed"
- Verify password in DATABASE_URL
- Check username (usually 'postgres')

### Error: "Database does not exist"
- Create the database first
- Or use Supabase (database created automatically)

---

## Next Steps

Once database is set up:

1. **Start the dev server:**
   ```bash
   npm run dev
   ```

2. **Open the app:**
   - Visit http://localhost:3000
   - Click Login
   - Use: admin@dashboard.com / Password@123

3. **Explore features:**
   - View real-time charts
   - Create dashboards
   - Test WebSocket updates

---

**Need Help?**
- Check the main README.md
- Review QUICKSTART.md
- Check docs/DEPLOYMENT.md
