-- Correction profil compte Nomadly, préparée le 18 décembre 2026.
-- À appliquer seulement après les migrations lot C en cours et relecture.
-- Schéma réel connu : public.profiles(id, email, first_name, last_name,
-- username, avatar_url, phone, country, city, created_at, updated_at).
-- avatar_url garde l'identifiant stable d'un des quatre avatars adultes.
-- Le mode famille reste dans les métadonnées Auth, pas dans profiles.
-- Aucun secret, aucune donnée supprimée.

begin;

alter table public.profiles
  add column if not exists email text,
  add column if not exists first_name text,
  add column if not exists last_name text,
  add column if not exists username text,
  add column if not exists avatar_url text,
  add column if not exists phone text,
  add column if not exists country text,
  add column if not exists city text,
  add column if not exists created_at timestamptz default now(),
  add column if not exists updated_at timestamptz default now();

alter table public.profiles enable row level security;

revoke all on public.profiles from anon;
grant select, insert, update on public.profiles to authenticated;

drop policy if exists "Public profiles are viewable" on public.profiles;
drop policy if exists "Profiles are viewable by everyone" on public.profiles;
drop policy if exists "Users can view their own profile" on public.profiles;
drop policy if exists "Users can insert own profile" on public.profiles;
drop policy if exists "Users can insert their own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists profiles_select_own on public.profiles;
drop policy if exists profiles_insert_own on public.profiles;
drop policy if exists profiles_update_own on public.profiles;

create policy profiles_select_own on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

create policy profiles_insert_own on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id);

create policy profiles_update_own on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

commit;
