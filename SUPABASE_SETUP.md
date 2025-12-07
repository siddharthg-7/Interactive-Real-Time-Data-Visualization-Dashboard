# 🚀 Supabase Setup Guide

## ✅ Step 1: Run SQL Schema in Supabase

1. **Go to your Supabase project:**
   - Visit: https://supabase.com/dashboard/project/fdkfgtsfywjiyqfgsiwz

2. **Open SQL Editor:**
   - Click **"SQL Editor"** in the left sidebar
   - Click **"New query"**

3. **Copy and paste the SQL:**
   - Open the file: `supabase-schema.sql`
   - Copy ALL the SQL code
   - Paste it into the Supabase SQL Editor

4. **Run the SQL:**
   - Click **"Run"** button (or press Ctrl+Enter)
   - You should see: "Success. No rows returned"

5. **Verify tables created:**
   - Click **"Table Editor"** in left sidebar
   - You should see tables: `users`, `dashboards`, `metrics`, `activity_logs`

---

## ✅ Step 2: Update Environment Variables

Your `.env.local` should already have:
```env
NEXT_PUBLIC_SUPABASE_URL="https://fdkfgtsfywjiyqfgsiwz.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

✅ These are already set!

---

## ✅ Step 3: Hash Passwords for Test Users

The SQL file has placeholder password hashes. Let's generate real ones:

Run this in your terminal:

```bash
node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('Password@123', 10).then(hash => console.log(hash));"
```

Copy the output hash, then update the users in Supabase:

1. Go to **Table Editor** → **users**
2. Click on each user row
3. Update the `password_hash` field with the generated hash
4. Save

---

## ✅ Step 4: Test the Application

1. **Start the dev server:**
   ```bash
   npm run dev
   ```

2. **Open the app:**
   - Visit: http://localhost:3000
   - Click "Login"

3. **Login with:**
   - Email: `admin@dashboard.com`
   - Password: `Password@123`

---

## 🎉 You're Done!

The application will now:
- ✅ Connect to Supabase database
- ✅ Authenticate users
- ✅ Store and retrieve metrics
- ✅ Work with real-time updates

---

## 📊 Next Steps

1. **View your data:**
   - Supabase Dashboard → Table Editor
   - See users, metrics, dashboards

2. **Add more metrics:**
   - Use the dashboard to create metrics
   - They'll be stored in Supabase

3. **Enable Row Level Security (RLS):**
   - In Supabase, go to Authentication → Policies
   - Add policies to secure your tables

---

## 🔧 Troubleshooting

**Issue: Can't login**
- Check password hash is correct in `users` table
- Verify email matches exactly

**Issue: Tables not created**
- Re-run the SQL in Supabase SQL Editor
- Check for error messages

**Issue: Environment variables not found**
- Restart dev server after updating `.env.local`
- Verify `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set

---

**All set! Your dashboard is now powered by Supabase!** 🚀
