-- Nomadly V2 — Initialisation complète de la base Supabase (kgbhugupimefusruyydl)
-- À coller et exécuter dans : Supabase Dashboard -> SQL Editor -> New query

create extension if not exists "pgcrypto";

-- 1. PROFILES & ROLES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  first_name text,
  last_name text,
  username text unique,
  avatar_url text,
  bio text,
  phone text,
  preferred_language text default 'fr',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'user',
  created_at timestamptz default now(),
  unique(user_id, role)
);

create table if not exists public.terms_acceptance (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  terms_version text not null default '1.0',
  accepted_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.terms_acceptance enable row level security;

drop policy if exists "Public profiles are viewable" on public.profiles;
create policy "Public profiles are viewable" on public.profiles for select using (true);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);

drop policy if exists "Users can read own roles" on public.user_roles;
create policy "Users can read own roles" on public.user_roles for select using (auth.uid() = user_id);

drop policy if exists "Users can insert own terms" on public.terms_acceptance;
create policy "Users can insert own terms" on public.terms_acceptance for insert with check (auth.uid() = user_id);

-- Trigger auto-création profil à l'inscription
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, first_name, last_name, email)
  values (
    new.id,
    new.raw_user_meta_data->>'first_name',
    new.raw_user_meta_data->>'last_name',
    new.email
  )
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'user')
  on conflict (user_id, role) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. ORGANISATEUR DE VOYAGE ("Qui prend quoi ?", Noma, Rappels, Budget)
create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  title text not null,
  destination text not null,
  stops text[] default '{}',
  start_date date not null,
  end_date date not null,
  laundry text default 'yes',
  transport text not null default 'bike',
  accommodations text[] default '{camping}',
  carry_modes text[] default '{}',
  share_token text unique not null default encode(gen_random_bytes(6), 'hex'),
  created_at timestamptz default now()
);

create table if not exists public.trip_participants (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  role text not null default 'adult', -- 'adult' | 'child'
  age int,
  setup text,
  invite_status text default 'pending',
  noma_stars int default 0,
  created_at timestamptz default now()
);

create table if not exists public.packing_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  title text not null,
  subtitle text,
  category text not null,
  assigned_to_id uuid references public.trip_participants(id) on delete set null,
  is_checked boolean default false,
  from_noma boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.trip_expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  category text not null,
  planned_amount numeric(10,2) default 0,
  spent_amount numeric(10,2) default 0,
  day_label text,
  note text,
  created_at timestamptz default now()
);

alter table public.trips enable row level security;
alter table public.trip_participants enable row level security;
alter table public.packing_items enable row level security;
alter table public.trip_expenses enable row level security;

drop policy if exists "Owners manage own trips" on public.trips;
create policy "Owners manage own trips" on public.trips
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "Owners manage trip participants" on public.trip_participants;
create policy "Owners manage trip participants" on public.trip_participants
  for all using (
    exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid())
  );

drop policy if exists "Owners manage packing items" on public.packing_items;
create policy "Owners manage packing items" on public.packing_items
  for all using (
    exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid())
  );

drop policy if exists "Owners manage trip expenses" on public.trip_expenses;
create policy "Owners manage trip expenses" on public.trip_expenses
  for all using (
    exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid())
  );

-- 3. LA TRIBU (Communauté) & MESSAGERIE
create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  post_type text not null default 'experience',
  title text,
  content text not null,
  image_url text,
  location text,
  likes_count int default 0,
  comments_count int default 0,
  created_at timestamptz default now()
);

alter table public.community_posts enable row level security;

drop policy if exists "Community posts are readable" on public.community_posts;
create policy "Community posts are readable" on public.community_posts for select using (true);

drop policy if exists "Users create own posts" on public.community_posts;
create policy "Users create own posts" on public.community_posts for insert with check (auth.uid() = user_id);

drop policy if exists "Users delete own posts" on public.community_posts;
create policy "Users delete own posts" on public.community_posts for delete using (auth.uid() = user_id);
