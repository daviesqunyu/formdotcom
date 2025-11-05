## form.com — Event & Chill Spots (Nairobi, KE)

This repo contains a full-stack TypeScript setup for web (Next.js) and mobile (Expo/React Native) with Supabase (Postgres, Auth, Storage, Realtime) as the backend.

### Tech choices
- **Language**: TypeScript (shared across web and mobile)
- **Web**: Next.js App Router + Tailwind CSS
- **Mobile**: Expo (React Native, TypeScript)
- **Backend**: Supabase (managed Postgres, Auth, Storage, Realtime)
- **Maps**: React Leaflet (web). For mobile, add `expo-location` and a map SDK next.

### Apps
- `web/` — Next.js 14 app
- `mobile/` — Expo React Native app

### Quick start
1) Install dependencies
```bash
cd web && npm install && cd ..
cd mobile && npm install && cd ..
```

2) Configure environment variables
- Create `web/.env.local` with:
```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

- In `mobile/app.json`, fill `expo.extra.supabaseUrl` and `expo.extra.supabaseAnonKey`.

3) Run apps
```bash
# Web
cd web && npm run dev

# Mobile (Android/iOS/Web via Expo)
cd mobile && npm run android
cd mobile && npm run ios
cd mobile && npm run web
```

### Database model (Supabase SQL)
Create an `events` table for spots/events around Nairobi:
```sql
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text, -- e.g. party, live-music, open-mic, hangout
  start_time timestamptz,
  end_time timestamptz,
  latitude double precision not null,
  longitude double precision not null,
  location_name text,
  price numeric, -- optional cover/average price
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists events_gix on public.events using gist (
  (ll_to_earth(latitude, longitude))
);
```

Example row (Nairobi CBD):
```sql
insert into public.events (title, description, category, latitude, longitude, location_name)
values ('CBD Vibes', 'Pop-up DJ set and chill spot', 'party', -1.28333, 36.81667, 'Nairobi CBD');
```

### Web map page
- Visit `/map` in the web app to see a Leaflet map centered on Nairobi. Wire Supabase data next by replacing the sample marker fetch with a real query.

### Next steps
- Mobile map view (Expo) using a map SDK and `expo-location`
- Auth (magic link/OTP) via Supabase
- Event creation flow with image uploads (Supabase Storage)
- Realtime updates for newly active events


