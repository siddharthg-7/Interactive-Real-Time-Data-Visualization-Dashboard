-- Real-Time Dashboard Database Schema for Supabase
-- Run this SQL in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  first_name TEXT,
  last_name TEXT,
  role TEXT NOT NULL DEFAULT 'VIEWER' CHECK (role IN ('ADMIN', 'ANALYST', 'VIEWER')),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'SUSPENDED')),
  avatar TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login_at TIMESTAMP WITH TIME ZONE
);

-- Dashboards table
CREATE TABLE IF NOT EXISTS dashboards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  is_public BOOLEAN DEFAULT FALSE,
  layout JSONB,
  config JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Metrics table
CREATE TABLE IF NOT EXISTS metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'CUSTOM' CHECK (category IN ('SALES', 'TRAFFIC', 'PERFORMANCE', 'ENGAGEMENT', 'REVENUE', 'CUSTOM')),
  value NUMERIC NOT NULL,
  unit TEXT,
  metadata JSONB,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Activity logs table
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action TEXT NOT NULL CHECK (action IN ('LOGIN', 'LOGOUT', 'CREATE', 'UPDATE', 'DELETE', 'VIEW', 'EXPORT')),
  resource TEXT NOT NULL,
  resource_id TEXT,
  details JSONB,
  ip_address TEXT,
  user_agent TEXT,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_dashboards_user_id ON dashboards(user_id);
CREATE INDEX IF NOT EXISTS idx_metrics_category ON metrics(category);
CREATE INDEX IF NOT EXISTS idx_metrics_timestamp ON metrics(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_timestamp ON activity_logs(timestamp DESC);

-- Insert sample users (passwords are hashed for 'Password@123')
INSERT INTO users (email, password_hash, first_name, last_name, role, status)
VALUES 
  ('admin@dashboard.com', '$2a$10$5nGIprvGwj.2mYIwduHyFa2zuG8Z/23C1mNmG', 'Admin', 'User', 'ADMIN', 'ACTIVE'),
  ('analyst@dashboard.com', '$2a$10$5nGIprvGwj.2mYIwduHyFa2zuG8Z/23C1mNmG', 'Analyst', 'User', 'ANALYST', 'ACTIVE'),
  ('viewer@dashboard.com', '$2a$10$5nGIprvGwj.2mYIwduHyFa2zuG8Z/23C1mNmG', 'Viewer', 'User', 'VIEWER', 'ACTIVE')
ON CONFLICT (email) DO NOTHING;

-- Insert sample metrics
INSERT INTO metrics (name, category, value, unit)
VALUES
  ('Daily Revenue', 'REVENUE', 12500.50, 'USD'),
  ('Page Views', 'TRAFFIC', 45230, 'count'),
  ('Active Users', 'ENGAGEMENT', 1250, 'count'),
  ('Conversion Rate', 'PERFORMANCE', 3.45, '%')
ON CONFLICT DO NOTHING;
