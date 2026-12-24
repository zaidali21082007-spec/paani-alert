# Paani Alert

A community water and rain/flood-risk reporting app for Karachi residents, built for the Saylani Mass IT Hackathon.

## Features

- **Karachi Live Map**: Interactive Leaflet + OpenStreetMap view centered on Karachi (`24.8607, 67.0011`) with color-coded markers:
  - **Water Shortage**: Orange
  - **Pipe Leakage**: Blue
  - **Flooding**: Red
  - **No Supply**: Grey
- **Report Form**: Submit reports with type, neighborhood, auto-detected geolocation (or click-on-map coordinates), and an optional note.
- **Recent Reports**: Displays the latest 20 community reports (newest first) with type, neighborhood, and relative time.
- **24-Hour Rain & Flood-Risk Alert**: Queries the free Open-Meteo API for Karachi's next 24 hours of hourly precipitation:
  - **Heavy rain expected** (> 10 mm/h)
  - **Light rain possible** (> 1 mm/h)
  - **No significant rain expected.** (<= 1 mm/h)

## Setup Instructions

### 1. Install Dependencies

```bash
cd paani-alert
npm install
```

### 2. Create the Supabase Table

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard and run:

```sql
create table if not exists public.water_reports (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('shortage', 'leakage', 'flooding', 'no_supply')),
  neighborhood text not null,
  lat double precision not null,
  lng double precision not null,
  note text,
  created_at timestamptz not null default now()
);

alter table public.water_reports enable row level security;

create policy "Allow public read access"
  on public.water_reports
  for select
  using (true);

create policy "Allow public insert access"
  on public.water_reports
  for insert
  with check (true);
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and add your Supabase project URL and anon key (found in **Project Settings -> API**):

```bash
cp .env.example .env
```

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 4. Run Locally

```bash
npm run dev
```

Open the local URL printed by Vite in your browser.

### 5. Deploy to Vercel

1. Push the `paani-alert` project to a GitHub repository.
2. Go to [vercel.com](https://vercel.com), import the repository, and set the framework preset to **Vite** (Root Directory: `paani-alert` if deploying from a parent repo).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Environment Variables** in Vercel Project Settings.
4. Click **Deploy**.
