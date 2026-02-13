-- Migration: Add delivery system tables and update orders table
-- Run this AFTER the main schema.sql

-- Add delivery_person_id to orders table (if column doesn't exist, this will fail - that's OK)
-- We'll handle this by checking if the column exists first in the application code

-- Create delivery_people table
CREATE TABLE IF NOT EXISTS delivery_people (
  id TEXT PRIMARY KEY,
  user_id TEXT UNIQUE NOT NULL,
  cpf TEXT UNIQUE NOT NULL,
  cnh_number TEXT,
  cnh_category TEXT,
  vehicle_type TEXT CHECK(vehicle_type IN ('bike', 'motorcycle', 'car', 'van', 'walking')),
  vehicle_plate TEXT,
  vehicle_model TEXT,
  status TEXT DEFAULT 'offline' CHECK(status IN ('online', 'offline', 'busy', 'unavailable')),
  is_available INTEGER DEFAULT 1,
  current_latitude REAL,
  current_longitude REAL,
  last_location_update INTEGER,
  rating REAL DEFAULT 5.0,
  total_deliveries INTEGER DEFAULT 0,
  completed_deliveries INTEGER DEFAULT 0,
  cancelled_deliveries INTEGER DEFAULT 0,
  total_earnings REAL DEFAULT 0,
  payout_account_number TEXT,
  payout_bank_code TEXT,
  payout_account_type TEXT,
  payout_account_name TEXT,
  created_at INTEGER DEFAULT (strftime('%s', 'now')),
  updated_at INTEGER DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_delivery_people_user_id ON delivery_people(user_id);
CREATE INDEX IF NOT EXISTS idx_delivery_people_status ON delivery_people(status);
CREATE INDEX IF NOT EXISTS idx_delivery_people_is_available ON delivery_people(is_available);
CREATE INDEX IF NOT EXISTS idx_delivery_people_cpf ON delivery_people(cpf);

-- Create delivery_locations table
CREATE TABLE IF NOT EXISTS delivery_locations (
  id TEXT PRIMARY KEY,
  delivery_person_id TEXT NOT NULL,
  order_id TEXT,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  accuracy REAL,
  speed REAL,
  heading REAL,
  timestamp INTEGER DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (delivery_person_id) REFERENCES delivery_people(id) ON DELETE CASCADE,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_delivery_locations_delivery_person_id ON delivery_locations(delivery_person_id);
CREATE INDEX IF NOT EXISTS idx_delivery_locations_order_id ON delivery_locations(order_id);
CREATE INDEX IF NOT EXISTS idx_delivery_locations_timestamp ON delivery_locations(timestamp);

-- Create delivery_ratings table
CREATE TABLE IF NOT EXISTS delivery_ratings (
  id TEXT PRIMARY KEY,
  order_id TEXT UNIQUE NOT NULL,
  delivery_person_id TEXT NOT NULL,
  customer_id TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at INTEGER DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (delivery_person_id) REFERENCES delivery_people(id) ON DELETE CASCADE,
  FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_delivery_ratings_delivery_person_id ON delivery_ratings(delivery_person_id);
CREATE INDEX IF NOT EXISTS idx_delivery_ratings_order_id ON delivery_ratings(order_id);
CREATE INDEX IF NOT EXISTS idx_delivery_ratings_customer_id ON delivery_ratings(customer_id);

-- Add index for delivery_person_id in orders (column should already exist from schema.sql)
CREATE INDEX IF NOT EXISTS idx_orders_delivery_person_id ON orders(delivery_person_id);
