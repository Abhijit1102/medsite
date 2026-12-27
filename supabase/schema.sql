-- Run once in the Supabase SQL editor.
create table if not exists sites (key text primary key, data jsonb not null);

create table if not exists appointments (
  id uuid primary key,
  site_slug text not null,
  practitioner_id text not null,
  patient_name text not null,
  phone text not null,
  email text,
  date text not null,
  time text not null,
  consultation_type text not null,
  reason text,
  intake jsonb,
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled')),
  created_at timestamptz not null default now()
);
-- The database itself rejects double bookings.
create unique index if not exists appointments_slot_unique
  on appointments (practitioner_id, date, time) where status <> 'cancelled';

create table if not exists demo_appointment_statuses (
  site_slug text not null,
  appointment_id uuid not null,
  status text not null check (status in ('pending','confirmed','cancelled')),
  primary key (site_slug, appointment_id)
);

create table if not exists messages (
  id uuid primary key, site_slug text not null, name text not null, contact text not null,
  body text not null, source text not null, created_at timestamptz not null default now()
);
create table if not exists events (
  id bigint generated always as identity primary key,
  site_key text not null, type text not null, created_at timestamptz not null default now()
);

-- RLS on with no policies: only the server's service role key can read or write.
alter table sites enable row level security;
alter table appointments enable row level security;
alter table demo_appointment_statuses enable row level security;
alter table messages enable row level security;
alter table events enable row level security;
