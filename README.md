# Namba Oru Bus (நம்ம ஊரு பஸ்)

Mobile-friendly public bus timings web app for **Salem, Tamil Nadu**.

## Features

### Public Page
- Directional **From → To** search across any two stops on a trip (matches only when boarding stop comes before destination stop in travel order)
- Shows the **next upcoming bus** first (India Standard Time, `Asia/Kolkata`), followed by later trips today and earlier trips
- Displays operator, route number (omitted when blank, e.g. Sri Saratha), boarding time, and destination time
- **Tap any trip** to open its full timeline (departure, every stop in order, arrival)
- 12-hour IST display with **estimated** labels on all times
- **English / Tamil** language switch

### Admin Section (`#/admin`)
- Server-secured login using **Supabase Auth** + Postgres **Row Level Security (`public.admin_users`)**
- Add, edit, and delete **routes** and **trips**
- Fields: operator/bus name, route number (optional), from, to, departure, arrival, last verified date
- Add, edit, delete, and reorder any number of stops (stored in **24-hour** format)
- **Copy stop list** from any existing trip, then adjust times
- Live warning whenever a stop time is out of chronological order
- Changes reflect on the public page immediately (including Supabase Realtime updates)

### Database & GPS Readiness
- Uses **Supabase (PostgreSQL)** — **no browser storage** is used for schedule data
- Times stored strictly as 24-hour `TIME` (`HH:MM:SS` IST)
- Schema includes `vehicles`, `live_positions`, `trips.tracking_enabled`, `trips.default_vehicle_id`, and `trip_stops.{latitude, longitude, stop_code}` ready for future live GPS tracking (not built yet)

## Setup Instructions

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create a Supabase project**
   Go to [supabase.com](https://supabase.com) and create a new project.

3. **Run the database schema & starting data**
   In the Supabase **SQL Editor**, run in order:
   1. `supabase/schema.sql`
   2. `supabase/seed.sql` (loads the 17 starting Salem → Attur trips with intermediate stop `"Via stop"` and blank route number for Sri Saratha)

4. **Create an Admin user (server-enforced permissions)**
   1. Go to **Authentication → Users** in Supabase and create a user (email + password).
   2. Copy that user's **UUID**.
   3. Run this in the Supabase **SQL Editor**:
      ```sql
      insert into public.admin_users (user_id, email, display_name)
      values ('YOUR-USER-UUID', 'you@example.com', 'Admin');
      ```

5. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your project URL and anon key from **Project Settings → API**:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   ```

6. **Run the app**
   ```bash
   npm run dev
   ```

> **Note:** Before `.env` is configured, the public page displays the exact starting schedule in **read-only preview mode** with a setup banner. Admin editing is disabled until connected to Supabase so permissions are always enforced on the server.
