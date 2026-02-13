-- KOMPRAI D1 Database Schema (SQLite)

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  phone TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  avatar_url TEXT,
  cpf TEXT,
  cnpj TEXT,
  role TEXT DEFAULT 'customer' CHECK(role IN ('customer', 'vendor', 'admin', 'support', 'finance', 'delivery')),
  email_verified INTEGER DEFAULT 0,
  phone_verified INTEGER DEFAULT 0,
  is_active INTEGER DEFAULT 1,
  created_at INTEGER DEFAULT (strftime('%s', 'now')),
  updated_at INTEGER DEFAULT (strftime('%s', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_cpf ON users(cpf);
CREATE INDEX IF NOT EXISTS idx_users_cnpj ON users(cnpj);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Addresses table
CREATE TABLE IF NOT EXISTS addresses (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  label TEXT,
  street TEXT NOT NULL,
  number TEXT NOT NULL,
  complement TEXT,
  neighborhood TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  zip_code TEXT NOT NULL,
  latitude REAL,
  longitude REAL,
  is_default INTEGER DEFAULT 0,
  created_at INTEGER DEFAULT (strftime('%s', 'now')),
  updated_at INTEGER DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_addresses_user_id ON addresses(user_id);
CREATE INDEX IF NOT EXISTS idx_addresses_zip_code ON addresses(zip_code);

-- Vendors table
CREATE TABLE IF NOT EXISTS vendors (
  id TEXT PRIMARY KEY,
  route_hash TEXT UNIQUE,
  user_id TEXT UNIQUE NOT NULL,
  store_name TEXT NOT NULL,
  cnpj TEXT UNIQUE,
  cpf TEXT,
  legal_name TEXT NOT NULL,
  description TEXT,
  category_id TEXT,
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'blocked', 'suspended')),
  subscription_plan TEXT DEFAULT 'bronze' CHECK(subscription_plan IN ('bronze', 'silver', 'gold', 'enterprise')),
  monthly_fee REAL DEFAULT 0,
  commission_rate REAL DEFAULT 3.00,
  payout_account_number TEXT,
  payout_bank_code TEXT,
  payout_account_type TEXT,
  payout_account_name TEXT,
  created_at INTEGER DEFAULT (strftime('%s', 'now')),
  updated_at INTEGER DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_vendors_status ON vendors(status);
CREATE INDEX IF NOT EXISTS idx_vendors_cnpj ON vendors(cnpj);
CREATE INDEX IF NOT EXISTS idx_vendors_route_hash ON vendors(route_hash);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  icon TEXT,
  image_url TEXT,
  is_active INTEGER DEFAULT 1,
  sort_order INTEGER DEFAULT 0,
  created_at INTEGER DEFAULT (strftime('%s', 'now')),
  updated_at INTEGER DEFAULT (strftime('%s', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_is_active ON categories(is_active);

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  route_hash TEXT UNIQUE,
  vendor_id TEXT NOT NULL,
  category_id TEXT,
  sku TEXT UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  price REAL NOT NULL,
  original_price REAL,
  stock INTEGER DEFAULT 0,
  weight REAL,
  dimensions TEXT,
  images TEXT, -- JSON array
  is_active INTEGER DEFAULT 1,
  is_featured INTEGER DEFAULT 0,
  delivery_types TEXT, -- JSON array
  created_at INTEGER DEFAULT (strftime('%s', 'now')),
  updated_at INTEGER DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE INDEX IF NOT EXISTS idx_products_vendor_id ON products(vendor_id);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_route_hash ON products(route_hash);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  route_hash TEXT UNIQUE,
  customer_id TEXT NOT NULL,
  vendor_id TEXT NOT NULL,
  order_number TEXT UNIQUE NOT NULL,
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled')),
  delivery_person_id TEXT,
  subtotal REAL NOT NULL,
  shipping_fee REAL DEFAULT 0,
  tax_fee REAL DEFAULT 0,
  commission_amount REAL DEFAULT 0,
  total REAL NOT NULL,
  payment_method TEXT,
  payment_status TEXT DEFAULT 'pending' CHECK(payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  payment_provider_id TEXT,
  delivery_address_id TEXT,
  estimated_delivery_time INTEGER,
  delivered_at INTEGER,
  notes TEXT,
  created_at INTEGER DEFAULT (strftime('%s', 'now')),
  updated_at INTEGER DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_vendor_id ON orders(vendor_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_order_number ON orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_route_hash ON orders(route_hash);
CREATE INDEX IF NOT EXISTS idx_orders_delivery_person_id ON orders(delivery_person_id);

-- Order items table
CREATE TABLE IF NOT EXISTS order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price REAL NOT NULL,
  total_price REAL NOT NULL,
  created_at INTEGER DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON order_items(product_id);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL,
  sender_id TEXT NOT NULL,
  receiver_id TEXT NOT NULL,
  message TEXT NOT NULL,
  message_type TEXT DEFAULT 'text' CHECK(message_type IN ('text', 'image', 'file', 'system')),
  is_read INTEGER DEFAULT 0,
  read_at INTEGER,
  created_at INTEGER DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_receiver_id ON messages(receiver_id);
CREATE INDEX IF NOT EXISTS idx_messages_is_read ON messages(is_read);

-- Conversations table
CREATE TABLE IF NOT EXISTS conversations (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  vendor_id TEXT NOT NULL,
  order_id TEXT,
  last_message TEXT,
  last_message_at INTEGER,
  customer_unread_count INTEGER DEFAULT 0,
  vendor_unread_count INTEGER DEFAULT 0,
  created_at INTEGER DEFAULT (strftime('%s', 'now')),
  updated_at INTEGER DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE CASCADE,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL,
  UNIQUE(customer_id, vendor_id, order_id)
);

CREATE INDEX IF NOT EXISTS idx_conversations_customer_id ON conversations(customer_id);
CREATE INDEX IF NOT EXISTS idx_conversations_vendor_id ON conversations(vendor_id);
CREATE INDEX IF NOT EXISTS idx_conversations_order_id ON conversations(order_id);

-- Cart table
CREATE TABLE IF NOT EXISTS cart (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  vendor_id TEXT,
  product_id TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER DEFAULT (strftime('%s', 'now')),
  updated_at INTEGER DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  UNIQUE(user_id, product_id)
);

CREATE INDEX IF NOT EXISTS idx_cart_user_id ON cart(user_id);
CREATE INDEX IF NOT EXISTS idx_cart_vendor_id ON cart(vendor_id);

-- OTP Store (for email/phone verification)
CREATE TABLE IF NOT EXISTS otp_store (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('email', 'phone', 'reset')),
  otp TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER DEFAULT (strftime('%s', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_otp_store_user_id ON otp_store(user_id);
CREATE INDEX IF NOT EXISTS idx_otp_store_type ON otp_store(type);

-- Vendor Subscriptions table
CREATE TABLE IF NOT EXISTS vendor_subscriptions (
  id TEXT PRIMARY KEY,
  vendor_id TEXT NOT NULL,
  plan_name TEXT NOT NULL,
  plan_price REAL NOT NULL,
  commission_rate REAL DEFAULT 3.0,
  payment_id TEXT,
  payment_method TEXT CHECK(payment_method IN ('pix', 'boleto', 'credit_card', 'debit_card')),
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'active', 'expired', 'cancelled')),
  expiry_date TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_vendor_subscriptions_vendor_id ON vendor_subscriptions(vendor_id);
CREATE INDEX IF NOT EXISTS idx_vendor_subscriptions_status ON vendor_subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_vendor_subscriptions_expiry_date ON vendor_subscriptions(expiry_date);

-- Delivery People table
CREATE TABLE IF NOT EXISTS delivery_people (
  id TEXT PRIMARY KEY,
  user_id TEXT UNIQUE NOT NULL,
  cpf TEXT UNIQUE NOT NULL,
  cnh_number TEXT UNIQUE,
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

-- Delivery Locations (real-time tracking)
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

-- Delivery Ratings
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

-- User Settings table
CREATE TABLE IF NOT EXISTS user_settings (
  id TEXT PRIMARY KEY,
  user_id TEXT UNIQUE NOT NULL,
  email_notifications INTEGER DEFAULT 1,
  sms_notifications INTEGER DEFAULT 0,
  push_notifications INTEGER DEFAULT 1,
  marketing_emails INTEGER DEFAULT 0,
  two_factor_enabled INTEGER DEFAULT 0,
  created_at INTEGER DEFAULT (strftime('%s', 'now')),
  updated_at INTEGER DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_user_settings_user_id ON user_settings(user_id);

