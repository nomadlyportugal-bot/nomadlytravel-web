-- Nomadly Travel — schéma Supabase de départ
-- À exécuter dans Supabase > SQL Editor.

create extension if not exists pgcrypto;

-- Inscriptions bêta : insertion publique, lecture réservée au tableau de bord / service role.
create table if not exists public.beta_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null check (position('@' in email) > 1),
  travel_mode text,
  source text not null default 'website',
  created_at timestamptz not null default now()
);
create unique index if not exists beta_signups_email_unique
  on public.beta_signups (lower(email));
alter table public.beta_signups enable row level security;
drop policy if exists "beta signup insert" on public.beta_signups;
create policy "beta signup insert"
  on public.beta_signups for insert
  to anon, authenticated
  with check (true);

-- Voyages synchronisés : un propriétaire et des membres authentifiés.
create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Mon voyage',
  profile text not null default 'group'
    check (profile in ('group','solo','woman','family')),
  state jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.trip_members (
  trip_id uuid not null references public.trips(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'editor' check (role in ('owner','editor','viewer')),
  created_at timestamptz not null default now(),
  primary key (trip_id, user_id)
);

alter table public.trips enable row level security;
alter table public.trip_members enable row level security;

drop policy if exists "trip members can read trips" on public.trips;
create policy "trip members can read trips"
  on public.trips for select to authenticated
  using (
    owner_id = auth.uid()
    or exists (
      select 1 from public.trip_members m
      where m.trip_id = trips.id and m.user_id = auth.uid()
    )
  );

drop policy if exists "users can create own trips" on public.trips;
create policy "users can create own trips"
  on public.trips for insert to authenticated
  with check (owner_id = auth.uid());

drop policy if exists "trip editors can update trips" on public.trips;
create policy "trip editors can update trips"
  on public.trips for update to authenticated
  using (
    owner_id = auth.uid()
    or exists (
      select 1 from public.trip_members m
      where m.trip_id = trips.id and m.user_id = auth.uid()
        and m.role in ('owner','editor')
    )
  )
  with check (true);

drop policy if exists "trip owners can delete trips" on public.trips;
create policy "trip owners can delete trips"
  on public.trips for delete to authenticated
  using (owner_id = auth.uid());

drop policy if exists "members can read membership" on public.trip_members;
create policy "members can read membership"
  on public.trip_members for select to authenticated
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.trips t
      where t.id = trip_members.trip_id and t.owner_id = auth.uid()
    )
  );

drop policy if exists "trip owners manage members" on public.trip_members;
create policy "trip owners manage members"
  on public.trip_members for all to authenticated
  using (
    exists (
      select 1 from public.trips t
      where t.id = trip_members.trip_id and t.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.trips t
      where t.id = trip_members.trip_id and t.owner_id = auth.uid()
    )
  );

-- Temps réel sur les voyages (ignore l'erreur si déjà ajouté).
do $$
begin
  alter publication supabase_realtime add table public.trips;
exception when duplicate_object then null;
end $$;
