-- Namba Oru Bus — Shared Database Schema (Supabase / PostgreSQL)
-- Designed for Salem, Tamil Nadu public bus timings
-- Times are stored strictly in 24-hour format (TIME WITHOUT TIME ZONE, representing IST / Asia/Kolkata).
-- Ready for future live GPS tracking (vehicles & live_positions tables included, not activated in UI yet).

create extension if not exists "pgcrypto";

-- Unexposed private schema for internal SECURITY DEFINER helpers and triggers
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

-- =============================================================================
-- 1. ADMIN ACCESS CONTROL (Server-enforced via RLS)
-- =============================================================================
-- Add authorized admin user UUIDs (from Supabase Auth -> Users) to this table.
-- Only users present in public.admin_users can INSERT, UPDATE, or DELETE routes/trips/stops.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Internal helper in private schema (never exposed directly to anon / Data API)
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    exists (
      select 1
      from public.admin_users
      where user_id = (select auth.uid())
    ),
    false
  );
$$;

revoke execute on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

-- Signed-in users can read ONLY their own row to confirm admin membership (no listing of admins)
drop policy if exists "Admins can view own row" on public.admin_users;
create policy "Admins can view own row"
  on public.admin_users
  for select
  to authenticated
  using (user_id = (select auth.uid()));

-- =============================================================================
-- 2. CORE TRANSIT TABLES
-- =============================================================================

create table if not exists public.routes (
  id uuid primary key default gen_random_uuid(),
  operator text not null,
  route_number text, -- nullable (e.g. blank for Sri Saratha)
  origin text not null,
  destination text not null,
  direction_label text, -- e.g. 'outbound' | 'return'
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  route_id uuid references public.routes (id) on delete set null,
  operator text not null,
  route_number text, -- nullable (leave blank for Sri Saratha)
  origin text not null,
  destination text not null,
  departure_time time without time zone not null, -- 24-hour IST format HH:MM:SS
  arrival_time time without time zone not null,   -- 24-hour IST format HH:MM:SS
  last_verified_date date,
  is_active boolean not null default true,
  -- Future GPS tracking hooks (unused in current version)
  tracking_enabled boolean not null default false,
  default_vehicle_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null,
  updated_by uuid references auth.users (id) on delete set null
);

create table if not exists public.trip_stops (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  stop_order integer not null check (stop_order >= 0),
  stop_name text not null,
  estimated_time time without time zone not null, -- 24-hour IST format HH:MM:SS
  -- Future GPS geofence hooks (nullable, unused in current version)
  latitude double precision,
  longitude double precision,
  stop_code text,
  created_at timestamptz not null default now(),
  unique (trip_id, stop_order)
);

-- =============================================================================
-- 3. FUTURE LIVE GPS TRACKING TABLES (SCHEMA-READY, NOT BUILT YET)
-- =============================================================================

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  operator text not null,
  registration_number text unique,
  gps_device_id text unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.trips
  drop constraint if exists trips_default_vehicle_fk;

alter table public.trips
  add constraint trips_default_vehicle_fk
  foreign key (default_vehicle_id) references public.vehicles (id) on delete set null;

create table if not exists public.live_positions (
  id bigserial primary key,
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  trip_id uuid references public.trips (id) on delete set null,
  latitude double precision not null,
  longitude double precision not null,
  speed_kmph real,
  heading_deg real,
  recorded_at timestamptz not null default now()
);

-- =============================================================================
-- 4. INDEXES & UPDATED_AT TRIGGERS
-- =============================================================================

create index if not exists idx_trips_route_id on public.trips (route_id);
create index if not exists idx_trips_departure_time on public.trips (departure_time);
create index if not exists idx_trips_origin_dest on public.trips (origin, destination);
create index if not exists idx_trips_default_vehicle_id on public.trips (default_vehicle_id);
create index if not exists idx_trips_created_by on public.trips (created_by);
create index if not exists idx_trips_updated_by on public.trips (updated_by);
create index if not exists idx_trip_stops_trip_order on public.trip_stops (trip_id, stop_order);
create index if not exists idx_trip_stops_name_lower on public.trip_stops (lower(stop_name));
create index if not exists idx_live_positions_vehicle_time on public.live_positions (vehicle_id, recorded_at desc);
create index if not exists idx_live_positions_trip_id on public.live_positions (trip_id);

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_routes_updated_at on public.routes;
create trigger trg_routes_updated_at
  before update on public.routes
  for each row execute function private.set_updated_at();

drop trigger if exists trg_trips_updated_at on public.trips;
create trigger trg_trips_updated_at
  before update on public.trips
  for each row execute function private.set_updated_at();

-- =============================================================================
-- 5. EXPLICIT DATA API GRANTS (Safe alongside RLS below)
-- =============================================================================

grant usage on schema public to anon, authenticated;

grant select on public.routes, public.trips, public.trip_stops to anon, authenticated;
grant insert, update, delete on public.routes, public.trips, public.trip_stops to authenticated;
grant select on public.admin_users to authenticated;
grant select, insert, update, delete on public.vehicles, public.live_positions to authenticated;
grant usage, select on sequence public.live_positions_id_seq to authenticated;

-- =============================================================================
-- 6. ROW LEVEL SECURITY (RLS)
-- =============================================================================

alter table public.routes enable row level security;
alter table public.trips enable row level security;
alter table public.trip_stops enable row level security;
alter table public.vehicles enable row level security;
alter table public.live_positions enable row level security;

-- Public read access for routes, trips, and stops
drop policy if exists "Public can read routes" on public.routes;
create policy "Public can read routes"
  on public.routes for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read trips" on public.trips;
create policy "Public can read trips"
  on public.trips for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read trip_stops" on public.trip_stops;
create policy "Public can read trip_stops"
  on public.trip_stops for select
  to anon, authenticated
  using (true);

-- Server-enforced ADMIN-only write access (wrapped in SELECT for Postgres initPlan caching)
drop policy if exists "Admins can insert routes" on public.routes;
create policy "Admins can insert routes"
  on public.routes for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admins can update routes" on public.routes;
create policy "Admins can update routes"
  on public.routes for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins can delete routes" on public.routes;
create policy "Admins can delete routes"
  on public.routes for delete
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "Admins can insert trips" on public.trips;
create policy "Admins can insert trips"
  on public.trips for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admins can update trips" on public.trips;
create policy "Admins can update trips"
  on public.trips for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins can delete trips" on public.trips;
create policy "Admins can delete trips"
  on public.trips for delete
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "Admins can insert trip_stops" on public.trip_stops;
create policy "Admins can insert trip_stops"
  on public.trip_stops for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admins can update trip_stops" on public.trip_stops;
create policy "Admins can update trip_stops"
  on public.trip_stops for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins can delete trip_stops" on public.trip_stops;
create policy "Admins can delete trip_stops"
  on public.trip_stops for delete
  to authenticated
  using ((select private.is_admin()));

-- Future GPS tables: admin-managed until live tracking is built
drop policy if exists "Admins can select vehicles" on public.vehicles;
create policy "Admins can select vehicles"
  on public.vehicles for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "Admins can insert vehicles" on public.vehicles;
create policy "Admins can insert vehicles"
  on public.vehicles for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admins can update vehicles" on public.vehicles;
create policy "Admins can update vehicles"
  on public.vehicles for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins can delete vehicles" on public.vehicles;
create policy "Admins can delete vehicles"
  on public.vehicles for delete
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "Admins can select live_positions" on public.live_positions;
create policy "Admins can select live_positions"
  on public.live_positions for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "Admins can insert live_positions" on public.live_positions;
create policy "Admins can insert live_positions"
  on public.live_positions for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admins can update live_positions" on public.live_positions;
create policy "Admins can update live_positions"
  on public.live_positions for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins can delete live_positions" on public.live_positions;
create policy "Admins can delete live_positions"
  on public.live_positions for delete
  to authenticated
  using ((select private.is_admin()));

-- Enable Realtime broadcasts on transit tables so public pages update immediately
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.routes;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.trips;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.trip_stops;
    exception when duplicate_object then null;
    end;
  end if;
end $$;
