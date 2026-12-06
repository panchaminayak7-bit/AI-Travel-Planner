create table if not exists public.trips (
  id text primary key,
  title text not null,
  destination text not null,
  start_date date not null,
  end_date date not null,
  budget numeric not null default 0,
  currency text not null default 'INR',
  traveler_type text not null default 'solo',
  group_size integer not null default 1,
  transport_mode text not null default 'mixed',
  preferences jsonb not null default '{}'::jsonb,
  itinerary jsonb not null default '[]'::jsonb,
  estimated_total numeric not null default 0,
  generation_source text not null default 'local',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.trips add column if not exists transport_mode text not null default 'mixed';
alter table public.trips add column if not exists generation_source text not null default 'local';

alter table public.trips enable row level security;
-- The backend uses the service-role key. Do not expose that key in frontend code.
-- For a multi-user production app, add user_id and user-scoped RLS policies with authentication.
