-- Safe, additive migration for Shunkpa TV. Run in Supabase SQL Editor or with the Supabase CLI.
create extension if not exists pgcrypto;

create table if not exists public.portfolio (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  category text not null,
  cover_image text not null default '',
  gallery_images jsonb not null default '[]'::jsonb,
  video_url text not null default '',
  project_date date,
  location text not null default '',
  client_name text not null default '',
  featured boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  email text not null,
  service text not null,
  project_date date not null,
  location text not null default '',
  duration text not null default '',
  message text not null default '',
  preferred_contact text not null default 'Phone',
  status text not null default 'New' check (status in ('New', 'Contacted', 'Confirmed', 'Completed', 'Cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  url text not null,
  name text not null,
  mime_type text not null,
  size_bytes integer not null,
  created_at timestamptz not null default now()
);
create index if not exists portfolio_published_created_at_idx on public.portfolio (published, created_at desc);
create index if not exists bookings_created_at_idx on public.bookings (created_at desc);

-- The bucket is public so published portfolio URLs can be rendered by anonymous visitors.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('shunkpa-media', 'shunkpa-media', true, 4194304, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set public = true, file_size_limit = 4194304, allowed_mime_types = excluded.allowed_mime_types;

-- RLS stays enabled. Browser clients never access these tables or upload to this bucket;
-- Vercel API functions use the Supabase service-role key server-side.
alter table public.portfolio enable row level security;
alter table public.bookings enable row level security;
alter table public.media enable row level security;
