-- Run this whole file once in Supabase: SQL Editor -> New query -> paste -> Run

-- ============ LISTINGS ============
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  description text,
  type text not null check (type in ('house', 'portion', 'room')),
  city text not null,
  area text,
  rent integer not null check (rent > 0),
  bedrooms integer,
  bathrooms integer,
  furnished boolean not null default false,
  contact_name text,
  phone text not null,
  whatsapp text,
  images text[] not null default '{}',
  status text not null default 'active' check (status in ('active', 'rented', 'hidden')),
  blocked boolean not null default false, -- set to true by YOU (admin) to remove a bad listing
  created_at timestamptz not null default now()
);

create index if not exists listings_city_idx on public.listings (city);
create index if not exists listings_created_idx on public.listings (created_at desc);

alter table public.listings enable row level security;

-- Anyone can see active/rented listings that are not blocked; owners also see their own hidden ones
create policy "listings are public" on public.listings
  for select using (
    (status in ('active', 'rented') and blocked = false)
    or owner_id = auth.uid()
  );

create policy "owners insert own listings" on public.listings
  for insert with check (owner_id = auth.uid());

create policy "owners update own listings" on public.listings
  for update using (owner_id = auth.uid());

create policy "owners delete own listings" on public.listings
  for delete using (owner_id = auth.uid());

-- Stop normal users from un-blocking their own listing
create or replace function public.protect_blocked()
returns trigger language plpgsql as $$
begin
  if coalesce(auth.role(), '') = 'authenticated'
     and new.blocked is distinct from old.blocked then
    new.blocked := old.blocked;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_blocked_trg on public.listings;
create trigger protect_blocked_trg
  before update on public.listings
  for each row execute function public.protect_blocked();

-- ============ REPORTS (flag a fake listing) ============
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  reason text not null,
  created_at timestamptz not null default now()
);

alter table public.reports enable row level security;

create policy "anyone can report" on public.reports
  for insert with check (true);
-- No select policy: only you (in the Supabase dashboard) can read reports.

-- ============ IMAGE STORAGE ============
insert into storage.buckets (id, name, public)
values ('listing-images', 'listing-images', true)
on conflict (id) do nothing;

create policy "images are public" on storage.objects
  for select using (bucket_id = 'listing-images');

-- Logged-in users can upload only into a folder named with their own user id
create policy "users upload own images" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'listing-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "users delete own images" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'listing-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
