-- ============================================================
-- RentLedger — Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- USERS (managed by Supabase Auth, we add a profile table)
-- ============================================================
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  full_name    text,
  phone        text,
  business_name text,
  avatar_url   text,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

-- ============================================================
-- PROPERTIES
-- ============================================================
create table if not exists public.properties (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  address     text not null,
  city        text not null,
  state       text not null,
  pincode     text not null,
  description text,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

create index idx_properties_user_id on public.properties(user_id);

-- ============================================================
-- ROOMS
-- ============================================================
create table if not exists public.rooms (
  id               uuid primary key default uuid_generate_v4(),
  property_id      uuid not null references public.properties(id) on delete cascade,
  user_id          uuid not null references auth.users(id) on delete cascade,
  room_number      text not null,
  floor_number     integer default 0,
  monthly_rent     numeric(10,2) not null,
  electricity_rate numeric(6,2) not null default 8.00,
  status           text not null default 'vacant' check (status in ('occupied','vacant','maintenance')),
  notes            text,
  created_at       timestamptz default now(),
  updated_at       timestamptz default now()
);

create index idx_rooms_property_id on public.rooms(property_id);
create index idx_rooms_user_id on public.rooms(user_id);
create index idx_rooms_status on public.rooms(status);

-- ============================================================
-- TENANTS
-- ============================================================
create table if not exists public.tenants (
  id                uuid primary key default uuid_generate_v4(),
  user_id           uuid not null references auth.users(id) on delete cascade,
  room_id           uuid not null references public.rooms(id),
  property_id       uuid not null references public.properties(id),
  full_name         text not null,
  phone             text not null,
  email             text,
  permanent_address text,
  id_proof_number   text,
  monthly_rent      numeric(10,2) not null,
  security_deposit  numeric(10,2) not null default 0,
  joining_date      date not null,
  leaving_date      date,
  emergency_contact text,
  notes             text,
  status            text not null default 'active' check (status in ('active','vacated')),
  created_at        timestamptz default now(),
  updated_at        timestamptz default now()
);

create index idx_tenants_user_id on public.tenants(user_id);
create index idx_tenants_room_id on public.tenants(room_id);
create index idx_tenants_property_id on public.tenants(property_id);
create index idx_tenants_status on public.tenants(status);

-- ============================================================
-- RENT PAYMENTS
-- ============================================================
create table if not exists public.rent_payments (
  id                uuid primary key default uuid_generate_v4(),
  user_id           uuid not null references auth.users(id) on delete cascade,
  tenant_id         uuid not null references public.tenants(id),
  room_id           uuid not null references public.rooms(id),
  property_id       uuid not null references public.properties(id),
  month             text not null,  -- 'YYYY-MM'
  rent_amount       numeric(10,2) not null,
  due_date          date,
  amount_paid       numeric(10,2) not null default 0,
  remaining_balance numeric(10,2) not null default 0,
  payment_date      date,
  payment_mode      text check (payment_mode in ('cash','upi','bank_transfer','cheque')),
  status            text not null default 'pending' check (status in ('paid','partial','pending','overdue')),
  receipt_number    text,
  notes             text,
  created_at        timestamptz default now(),
  updated_at        timestamptz default now()
);

create index idx_rent_payments_user_id on public.rent_payments(user_id);
create index idx_rent_payments_tenant_id on public.rent_payments(tenant_id);
create index idx_rent_payments_month on public.rent_payments(month);
create index idx_rent_payments_status on public.rent_payments(status);

-- ============================================================
-- ELECTRICITY RECORDS
-- ============================================================
create table if not exists public.electricity_records (
  id               uuid primary key default uuid_generate_v4(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  room_id          uuid not null references public.rooms(id),
  property_id      uuid not null references public.properties(id),
  tenant_id        uuid references public.tenants(id),
  month            text not null,
  previous_reading numeric(10,2) not null,
  current_reading  numeric(10,2) not null,
  units_consumed   numeric(10,2) generated always as (current_reading - previous_reading) stored,
  unit_rate        numeric(6,2) not null,
  bill_amount      numeric(10,2) generated always as ((current_reading - previous_reading) * unit_rate) stored,
  is_paid          boolean default false,
  payment_date     date,
  created_at       timestamptz default now(),
  updated_at       timestamptz default now()
);

create index idx_electricity_user_id on public.electricity_records(user_id);
create index idx_electricity_room_id on public.electricity_records(room_id);
create index idx_electricity_month on public.electricity_records(month);

-- ============================================================
-- DEPOSITS
-- ============================================================
create table if not exists public.deposits (
  id               uuid primary key default uuid_generate_v4(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  tenant_id        uuid not null references public.tenants(id),
  property_id      uuid not null references public.properties(id),
  amount_collected numeric(10,2) not null,
  amount_refunded  numeric(10,2) not null default 0,
  remaining_amount numeric(10,2) generated always as (amount_collected - amount_refunded) stored,
  collection_date  date not null,
  refund_date      date,
  notes            text,
  created_at       timestamptz default now(),
  updated_at       timestamptz default now()
);

create index idx_deposits_user_id on public.deposits(user_id);
create index idx_deposits_tenant_id on public.deposits(tenant_id);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
create table if not exists public.notifications (
  id             uuid primary key default uuid_generate_v4(),
  user_id        uuid not null references auth.users(id) on delete cascade,
  title          text not null,
  message        text not null,
  type           text not null check (type in ('rent_due','overdue','payment_received','vacant_room','new_tenant','electricity')),
  is_read        boolean default false,
  reference_id   uuid,
  reference_type text,
  created_at     timestamptz default now()
);

create index idx_notifications_user_id on public.notifications(user_id);
create index idx_notifications_is_read on public.notifications(is_read);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
alter table public.profiles          enable row level security;
alter table public.properties        enable row level security;
alter table public.rooms             enable row level security;
alter table public.tenants           enable row level security;
alter table public.rent_payments     enable row level security;
alter table public.electricity_records enable row level security;
alter table public.deposits          enable row level security;
alter table public.notifications     enable row level security;

-- Profiles: users only see their own
create policy "profiles_own" on public.profiles
  for all using (auth.uid() = id);

-- Properties: users only see their own
create policy "properties_own" on public.properties
  for all using (auth.uid() = user_id);

-- Rooms
create policy "rooms_own" on public.rooms
  for all using (auth.uid() = user_id);

-- Tenants
create policy "tenants_own" on public.tenants
  for all using (auth.uid() = user_id);

-- Rent payments
create policy "rent_payments_own" on public.rent_payments
  for all using (auth.uid() = user_id);

-- Electricity
create policy "electricity_own" on public.electricity_records
  for all using (auth.uid() = user_id);

-- Deposits
create policy "deposits_own" on public.deposits
  for all using (auth.uid() = user_id);

-- Notifications
create policy "notifications_own" on public.notifications
  for all using (auth.uid() = user_id);

-- ============================================================
-- TRIGGER: auto-create profile on signup
-- ============================================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- TRIGGER: auto-update updated_at
-- ============================================================
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_updated_at_properties   before update on public.properties   for each row execute function public.set_updated_at();
create trigger set_updated_at_rooms        before update on public.rooms        for each row execute function public.set_updated_at();
create trigger set_updated_at_tenants      before update on public.tenants      for each row execute function public.set_updated_at();
create trigger set_updated_at_rent         before update on public.rent_payments for each row execute function public.set_updated_at();
create trigger set_updated_at_electricity  before update on public.electricity_records for each row execute function public.set_updated_at();
create trigger set_updated_at_deposits     before update on public.deposits     for each row execute function public.set_updated_at();

-- ============================================================
-- SAMPLE DATA (adjust user_id after signup)
-- ============================================================
-- After creating your first account, run:
-- SELECT id FROM auth.users LIMIT 1;
-- Then replace 'YOUR_USER_ID' below with the actual UUID.

/*
DO $$
DECLARE
  uid uuid := 'YOUR_USER_ID';
  p1 uuid; p2 uuid; p3 uuid;
  r1 uuid; r2 uuid; r3 uuid; r4 uuid; r5 uuid; r6 uuid;
  t1 uuid; t2 uuid; t3 uuid;
BEGIN
  -- Properties
  INSERT INTO public.properties (user_id, name, address, city, state, pincode, description)
  VALUES
    (uid, 'Shanti Niwas', '14, MG Road', 'Bhopal', 'Madhya Pradesh', '462001', 'PG for working professionals')
  RETURNING id INTO p1;

  INSERT INTO public.properties (user_id, name, address, city, state, pincode, description)
  VALUES
    (uid, 'Green Villa Apartments', '56, Sector 12, Arera Colony', 'Bhopal', 'Madhya Pradesh', '462016', 'Modern 2BHK flats')
  RETURNING id INTO p2;

  INSERT INTO public.properties (user_id, name, address, city, state, pincode, description)
  VALUES
    (uid, 'Laxmi Residency', '22, Link Road', 'Jabalpur', 'Madhya Pradesh', '482001', 'Budget PG near college')
  RETURNING id INTO p3;

  -- Rooms
  INSERT INTO public.rooms (user_id, property_id, room_number, floor_number, monthly_rent, electricity_rate, status)
  VALUES (uid, p1, '101', 1, 7500, 8, 'occupied') RETURNING id INTO r1;
  INSERT INTO public.rooms (user_id, property_id, room_number, floor_number, monthly_rent, electricity_rate, status)
  VALUES (uid, p1, '102', 1, 7500, 8, 'vacant') RETURNING id INTO r2;
  INSERT INTO public.rooms (user_id, property_id, room_number, floor_number, monthly_rent, electricity_rate, status)
  VALUES (uid, p2, 'A1', 0, 12000, 6, 'occupied') RETURNING id INTO r3;
  INSERT INTO public.rooms (user_id, property_id, room_number, floor_number, monthly_rent, electricity_rate, status)
  VALUES (uid, p2, 'A2', 0, 12000, 6, 'occupied') RETURNING id INTO r4;
  INSERT INTO public.rooms (user_id, property_id, room_number, floor_number, monthly_rent, electricity_rate, status)
  VALUES (uid, p3, 'R01', 0, 5500, 9, 'occupied') RETURNING id INTO r5;
  INSERT INTO public.rooms (user_id, property_id, room_number, floor_number, monthly_rent, electricity_rate, status)
  VALUES (uid, p3, 'R02', 0, 5500, 9, 'maintenance') RETURNING id INTO r6;

  -- Tenants
  INSERT INTO public.tenants (user_id, room_id, property_id, full_name, phone, email, monthly_rent, security_deposit, joining_date)
  VALUES (uid, r1, p1, 'Arjun Sharma', '9876543210', 'arjun@email.com', 7500, 15000, '2023-06-01') RETURNING id INTO t1;
  INSERT INTO public.tenants (user_id, room_id, property_id, full_name, phone, monthly_rent, security_deposit, joining_date)
  VALUES (uid, r3, p2, 'Sneha Gupta', '9543210987', 12000, 24000, '2023-05-20') RETURNING id INTO t2;
  INSERT INTO public.tenants (user_id, room_id, property_id, full_name, phone, monthly_rent, security_deposit, joining_date)
  VALUES (uid, r5, p3, 'Deepak Verma', '9321098765', 5500, 11000, '2024-01-01') RETURNING id INTO t3;

  -- Rent Payments
  INSERT INTO public.rent_payments (user_id, tenant_id, room_id, property_id, month, rent_amount, amount_paid, remaining_balance, payment_date, payment_mode, status, receipt_number)
  VALUES (uid, t1, r1, p1, '2024-01', 7500, 7500, 0, '2024-01-05', 'upi', 'paid', 'RCP-001');

  INSERT INTO public.rent_payments (user_id, tenant_id, room_id, property_id, month, rent_amount, amount_paid, remaining_balance, status)
  VALUES (uid, t2, r3, p2, '2024-01', 12000, 0, 12000, 'overdue');

  -- Deposits
  INSERT INTO public.deposits (user_id, tenant_id, property_id, amount_collected, collection_date)
  VALUES (uid, t1, p1, 15000, '2023-06-01');
  INSERT INTO public.deposits (user_id, tenant_id, property_id, amount_collected, collection_date)
  VALUES (uid, t2, p2, 24000, '2023-05-20');

  -- Electricity
  INSERT INTO public.electricity_records (user_id, room_id, property_id, tenant_id, month, previous_reading, current_reading, unit_rate, is_paid, payment_date)
  VALUES (uid, r1, p1, t1, '2024-01', 1240, 1312, 8, true, '2024-01-08');

  RAISE NOTICE 'Sample data inserted successfully';
END $$;
*/
