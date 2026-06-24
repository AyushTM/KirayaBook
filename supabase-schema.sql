-- ============================================================
-- KirayaBook — Complete Supabase / PostgreSQL Schema
-- Run this in Supabase SQL Editor (Database → SQL Editor)
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLES
-- ============================================================

-- Properties
CREATE TABLE properties (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  address     TEXT NOT NULL,
  city        TEXT NOT NULL,
  state       TEXT NOT NULL,
  pincode     TEXT NOT NULL,
  description TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Rooms
CREATE TABLE rooms (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id      UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  user_id          UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  room_number      TEXT NOT NULL,
  floor_number     INTEGER DEFAULT 0,
  monthly_rent     NUMERIC(10,2) NOT NULL,
  electricity_rate NUMERIC(6,2) NOT NULL DEFAULT 8.00,
  status           TEXT NOT NULL DEFAULT 'vacant' CHECK (status IN ('occupied','vacant','maintenance')),
  notes            TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (property_id, room_number)
);

-- Tenants
CREATE TABLE tenants (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id           UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  room_id           UUID NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,
  property_id       UUID NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
  full_name         TEXT NOT NULL,
  phone             TEXT NOT NULL,
  email             TEXT,
  permanent_address TEXT,
  id_proof_number   TEXT,
  monthly_rent      NUMERIC(10,2) NOT NULL,
  security_deposit  NUMERIC(10,2) NOT NULL DEFAULT 0,
  joining_date      DATE NOT NULL,
  leaving_date      DATE,
  emergency_contact TEXT,
  notes             TEXT,
  status            TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','vacated')),
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- Rent Payments
CREATE TABLE rent_payments (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id        UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  room_id          UUID NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,
  property_id      UUID NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
  month            TEXT NOT NULL,          -- format: YYYY-MM
  rent_amount      NUMERIC(10,2) NOT NULL,
  due_date         DATE NOT NULL,
  amount_paid      NUMERIC(10,2) NOT NULL DEFAULT 0,
  remaining_balance NUMERIC(10,2) NOT NULL DEFAULT 0,
  payment_date     DATE,
  payment_mode     TEXT CHECK (payment_mode IN ('cash','upi','bank_transfer','cheque')),
  status           TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('paid','partial','pending','overdue')),
  receipt_number   TEXT UNIQUE,
  notes            TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (tenant_id, month)
);

-- Electricity Records
CREATE TABLE electricity_records (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  room_id          UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  property_id      UUID NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
  tenant_id        UUID REFERENCES tenants(id) ON DELETE SET NULL,
  month            TEXT NOT NULL,
  previous_reading NUMERIC(10,2) NOT NULL,
  current_reading  NUMERIC(10,2) NOT NULL,
  units_consumed   NUMERIC(10,2) GENERATED ALWAYS AS (current_reading - previous_reading) STORED,
  unit_rate        NUMERIC(6,2) NOT NULL,
  bill_amount      NUMERIC(10,2) GENERATED ALWAYS AS ((current_reading - previous_reading) * unit_rate) STORED,
  is_paid          BOOLEAN NOT NULL DEFAULT FALSE,
  payment_date     DATE,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (room_id, month)
);

-- Security Deposits
CREATE TABLE deposits (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id        UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  property_id      UUID NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
  amount_collected NUMERIC(10,2) NOT NULL,
  amount_refunded  NUMERIC(10,2) NOT NULL DEFAULT 0,
  remaining_amount NUMERIC(10,2) GENERATED ALWAYS AS (amount_collected - amount_refunded) STORED,
  collection_date  DATE NOT NULL,
  refund_date      DATE,
  notes            TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- Notifications
CREATE TABLE notifications (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id        UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title          TEXT NOT NULL,
  message        TEXT NOT NULL,
  type           TEXT NOT NULL CHECK (type IN ('rent_due','overdue','payment_received','vacant_room','new_tenant')),
  is_read        BOOLEAN NOT NULL DEFAULT FALSE,
  reference_id   UUID,
  reference_type TEXT,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX idx_properties_user_id ON properties(user_id);
CREATE INDEX idx_rooms_property_id ON rooms(property_id);
CREATE INDEX idx_rooms_user_id ON rooms(user_id);
CREATE INDEX idx_rooms_status ON rooms(status);
CREATE INDEX idx_tenants_user_id ON tenants(user_id);
CREATE INDEX idx_tenants_room_id ON tenants(room_id);
CREATE INDEX idx_tenants_status ON tenants(status);
CREATE INDEX idx_rent_payments_user_id ON rent_payments(user_id);
CREATE INDEX idx_rent_payments_tenant_id ON rent_payments(tenant_id);
CREATE INDEX idx_rent_payments_month ON rent_payments(month);
CREATE INDEX idx_rent_payments_status ON rent_payments(status);
CREATE INDEX idx_electricity_room_month ON electricity_records(room_id, month);
CREATE INDEX idx_deposits_tenant_id ON deposits(tenant_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_properties_updated_at    BEFORE UPDATE ON properties         FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_rooms_updated_at         BEFORE UPDATE ON rooms              FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_tenants_updated_at       BEFORE UPDATE ON tenants            FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_rent_payments_updated_at BEFORE UPDATE ON rent_payments      FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_electricity_updated_at   BEFORE UPDATE ON electricity_records FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_deposits_updated_at      BEFORE UPDATE ON deposits           FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE properties          ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms                ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenants              ENABLE ROW LEVEL SECURITY;
ALTER TABLE rent_payments        ENABLE ROW LEVEL SECURITY;
ALTER TABLE electricity_records  ENABLE ROW LEVEL SECURITY;
ALTER TABLE deposits             ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications        ENABLE ROW LEVEL SECURITY;

-- RLS Policies (users see only their own data)
CREATE POLICY "properties_own"   ON properties         FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "rooms_own"        ON rooms              FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "tenants_own"      ON tenants            FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "payments_own"     ON rent_payments      FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "electricity_own"  ON electricity_records FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "deposits_own"     ON deposits           FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "notifications_own" ON notifications     FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- SAMPLE DATA  (replace USER_ID with your auth.users uuid)
-- ============================================================

-- To insert sample data, first sign up, then run:
-- SELECT id FROM auth.users LIMIT 1;
-- Then replace 'YOUR_USER_ID' below:

/*
DO $$
DECLARE
  uid UUID := 'YOUR_USER_ID';
  p1 UUID; p2 UUID; p3 UUID;
  r1 UUID; r2 UUID; r3 UUID; r4 UUID; r5 UUID; r6 UUID;
  t1 UUID; t2 UUID; t3 UUID; t4 UUID; t5 UUID; t6 UUID;
BEGIN

-- Properties
INSERT INTO properties (id, user_id, name, address, city, state, pincode, description) VALUES
  (uuid_generate_v4(), uid, 'Shanti Niwas',         '14, MG Road',            'Bhopal',    'Madhya Pradesh', '462001', 'Ground floor PG') RETURNING id INTO p1;
INSERT INTO properties (id, user_id, name, address, city, state, pincode) VALUES
  (uuid_generate_v4(), uid, 'Green Villa Apartments','56, Sector 12, Arera Colony', 'Bhopal', 'Madhya Pradesh', '462016') RETURNING id INTO p2;
INSERT INTO properties (id, user_id, name, address, city, state, pincode) VALUES
  (uuid_generate_v4(), uid, 'Laxmi Residency',      '22, Link Road',          'Jabalpur',  'Madhya Pradesh', '482001') RETURNING id INTO p3;

-- Rooms
INSERT INTO rooms (id, property_id, user_id, room_number, floor_number, monthly_rent, electricity_rate, status) VALUES
  (uuid_generate_v4(), p1, uid, '101', 1, 7500, 8, 'occupied') RETURNING id INTO r1;
INSERT INTO rooms (id, property_id, user_id, room_number, floor_number, monthly_rent, electricity_rate, status) VALUES
  (uuid_generate_v4(), p1, uid, '102', 1, 7500, 8, 'vacant') RETURNING id INTO r2;
INSERT INTO rooms (id, property_id, user_id, room_number, floor_number, monthly_rent, electricity_rate, status) VALUES
  (uuid_generate_v4(), p1, uid, '201', 2, 9000, 8, 'occupied') RETURNING id INTO r3;
INSERT INTO rooms (id, property_id, user_id, room_number, floor_number, monthly_rent, electricity_rate, status) VALUES
  (uuid_generate_v4(), p2, uid, 'A1',  0, 12000, 6, 'occupied') RETURNING id INTO r4;
INSERT INTO rooms (id, property_id, user_id, room_number, floor_number, monthly_rent, electricity_rate, status) VALUES
  (uuid_generate_v4(), p2, uid, 'A2',  0, 12000, 6, 'occupied') RETURNING id INTO r5;
INSERT INTO rooms (id, property_id, user_id, room_number, floor_number, monthly_rent, electricity_rate, status) VALUES
  (uuid_generate_v4(), p3, uid, 'R01', 0, 5500,  9, 'occupied') RETURNING id INTO r6;

-- Tenants
INSERT INTO tenants (id, user_id, room_id, property_id, full_name, phone, email, monthly_rent, security_deposit, joining_date) VALUES
  (uuid_generate_v4(), uid, r1, p1, 'Arjun Sharma',  '9876543210', 'arjun@email.com',  7500,  15000, '2023-06-01') RETURNING id INTO t1;
INSERT INTO tenants (id, user_id, room_id, property_id, full_name, phone, monthly_rent, security_deposit, joining_date) VALUES
  (uuid_generate_v4(), uid, r3, p1, 'Priya Patel',   '9765432109', 9000, 18000, '2023-08-15') RETURNING id INTO t2;
INSERT INTO tenants (id, user_id, room_id, property_id, full_name, phone, monthly_rent, security_deposit, joining_date) VALUES
  (uuid_generate_v4(), uid, r4, p2, 'Sneha Gupta',   '9543210987', 12000, 24000, '2023-05-20') RETURNING id INTO t3;
INSERT INTO tenants (id, user_id, room_id, property_id, full_name, phone, monthly_rent, security_deposit, joining_date) VALUES
  (uuid_generate_v4(), uid, r5, p2, 'Mohan Das',     '9432109876', 12000, 24000, '2023-07-10') RETURNING id INTO t4;
INSERT INTO tenants (id, user_id, room_id, property_id, full_name, phone, monthly_rent, security_deposit, joining_date) VALUES
  (uuid_generate_v4(), uid, r6, p3, 'Deepak Verma',  '9321098765', 5500,  11000, '2024-01-01') RETURNING id INTO t5;

-- Rent Payments (January 2024)
INSERT INTO rent_payments (user_id, tenant_id, room_id, property_id, month, rent_amount, due_date, amount_paid, remaining_balance, payment_date, payment_mode, status, receipt_number) VALUES
  (uid, t1, r1, p1, '2024-01', 7500,  '2024-01-10', 7500,  0,    '2024-01-05', 'upi',           'paid',    'RCP-240105-001'),
  (uid, t2, r3, p1, '2024-01', 9000,  '2024-01-10', 9000,  0,    '2024-01-08', 'cash',          'paid',    'RCP-240108-002'),
  (uid, t3, r4, p2, '2024-01', 12000, '2024-01-10', 0,     12000, NULL,        NULL,            'overdue',  NULL),
  (uid, t4, r5, p2, '2024-01', 12000, '2024-01-10', 12000, 0,    '2024-01-03', 'bank_transfer', 'paid',    'RCP-240103-003'),
  (uid, t5, r6, p3, '2024-01', 5500,  '2024-01-10', 0,     5500,  NULL,        NULL,            'pending',  NULL);

-- Electricity Records
INSERT INTO electricity_records (user_id, room_id, property_id, tenant_id, month, previous_reading, current_reading, unit_rate, is_paid, payment_date) VALUES
  (uid, r1, p1, t1, '2024-01', 1240, 1312, 8, true,  '2024-01-08'),
  (uid, r3, p1, t2, '2024-01', 880,  955,  8, true,  '2024-01-10'),
  (uid, r4, p2, t3, '2024-01', 2100, 2218, 6, false,  NULL),
  (uid, r5, p2, t4, '2024-01', 1870, 1985, 6, true,  '2024-01-05'),
  (uid, r6, p3, t5, '2024-01', 340,  408,  9, false,  NULL);

-- Deposits
INSERT INTO deposits (user_id, tenant_id, property_id, amount_collected, amount_refunded, collection_date) VALUES
  (uid, t1, p1, 15000, 0, '2023-06-01'),
  (uid, t2, p1, 18000, 0, '2023-08-15'),
  (uid, t3, p2, 24000, 0, '2023-05-20'),
  (uid, t4, p2, 24000, 0, '2023-07-10'),
  (uid, t5, p3, 11000, 0, '2024-01-01');

END $$;
*/
