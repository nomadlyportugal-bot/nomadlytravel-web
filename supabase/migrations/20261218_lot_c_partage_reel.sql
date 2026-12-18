-- Lot C partage réel Nomadly, à appliquer après le lot B et relecture.
-- Schéma réel : trips.share_token, trip_participants(user_id,name,role,age,
-- setup,invite_status,noma_stars), trip_expenses, packing_items.
-- Règle : aucun accès public par code seul. Le code ne sert qu'à rejoindre
-- avec un compte connecté et un prénom. Petit enfant via les parents.
-- Le code d'invitation n'est jamais stocké en clair : share_token contient
-- son empreinte SHA-256, l'ancien token est invalidé par cette migration.

begin;

alter table public.trips
  add column if not exists share_enabled boolean not null default false,
  add column if not exists share_expires_at timestamptz,
  add column if not exists share_rotated_at timestamptz;

alter table public.trip_participants
  add column if not exists client_key text,
  add column if not exists joined_at timestamptz,
  add column if not exists revoked_at timestamptz,
  add column if not exists invited_by uuid references auth.users(id) on delete set null;

-- Invalider tout ancien lien : ne conserver que l'empreinte, partage fermé
-- jusqu'à génération explicite par le propriétaire.
update public.trips
set share_token = encode(sha256(convert_to(share_token, 'UTF8')), 'hex'),
    share_enabled = false,
    share_expires_at = null
where share_token is not null and length(share_token) <> 64;

update public.trip_participants p
set client_key = 'adult-0', invite_status = 'accepted', joined_at = coalesce(p.joined_at, now())
from public.trips t
where p.trip_id = t.id and p.user_id = t.owner_id and p.client_key is null;

update public.trip_participants
set client_key = 'member:' || user_id::text
where user_id is not null and client_key is null and invite_status = 'accepted';

create unique index if not exists trip_participants_trip_user_idx
  on public.trip_participants (trip_id, user_id) where user_id is not null;
create unique index if not exists trip_participants_trip_client_key_idx
  on public.trip_participants (trip_id, client_key) where client_key is not null;
create index if not exists trip_participants_user_status_idx
  on public.trip_participants (user_id, invite_status);

-- Le code haché et les identifiants de compte ne sont pas lisibles en direct.
revoke select on public.trips from anon, authenticated;
grant select (
  id, owner_id, title, destination, stops, start_date, end_date, laundry,
  transport, accommodations, carry_modes, created_at, mode, profile,
  client_state, client_version, updated_at, share_enabled,
  share_expires_at, share_rotated_at
) on public.trips to authenticated;
revoke select on public.trip_participants from anon, authenticated;
grant select (
  id, trip_id, name, role, age, setup, invite_status, noma_stars,
  created_at, client_key, joined_at, revoked_at
) on public.trip_participants to authenticated;
-- Écritures uniquement par fonctions serveur validées : un membre ne peut
-- pas changer propriétaire, code d'invitation ou rôles en direct.
revoke insert, update, delete on public.trips from anon, authenticated;
revoke insert, update, delete on public.trip_participants from anon, authenticated;
revoke insert, update, delete on public.trip_expenses from anon, authenticated;
revoke insert, update, delete on public.packing_items from anon, authenticated;
revoke select on public.trip_expenses, public.packing_items from anon;
grant select on public.trip_expenses, public.packing_items to authenticated;

create or replace function public.nomadly_trip_role(p_trip_id uuid)
returns text
language sql
stable
security definer
set search_path = public, extensions
as $$
  select case
    when exists (select 1 from public.trips t where t.id = p_trip_id and t.owner_id = auth.uid())
      then 'owner'
    else (
      select p.role from public.trip_participants p
      where p.trip_id = p_trip_id and p.user_id = auth.uid()
        and p.invite_status = 'accepted' and p.role in ('member', 'teen')
      limit 1
    )
  end;
$$;

create or replace function public.nomadly_is_trip_member(p_trip_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, extensions
as $$ select public.nomadly_trip_role(p_trip_id) is not null; $$;

create or replace function public.nomadly_is_trip_owner(p_trip_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, extensions
as $$ select public.nomadly_trip_role(p_trip_id) = 'owner'; $$;

revoke execute on function public.nomadly_trip_role(uuid) from public, anon;
revoke execute on function public.nomadly_is_trip_member(uuid) from public, anon;
revoke execute on function public.nomadly_is_trip_owner(uuid) from public, anon;
grant execute on function public.nomadly_trip_role(uuid) to authenticated;
grant execute on function public.nomadly_is_trip_member(uuid) to authenticated;
grant execute on function public.nomadly_is_trip_owner(uuid) to authenticated;

alter table public.trips enable row level security;
alter table public.trip_participants enable row level security;
alter table public.trip_expenses enable row level security;
alter table public.packing_items enable row level security;

drop policy if exists trips_owner_all on public.trips;
drop policy if exists trip_participants_owner_all on public.trip_participants;
drop policy if exists trip_expenses_owner_all on public.trip_expenses;
drop policy if exists packing_items_owner_all on public.packing_items;
drop policy if exists trips_select_member on public.trips;
drop policy if exists trips_insert_owner on public.trips;
drop policy if exists trips_update_member on public.trips;
drop policy if exists trips_delete_owner on public.trips;
drop policy if exists trip_participants_select_member on public.trip_participants;
drop policy if exists trip_expenses_member_all on public.trip_expenses;
drop policy if exists packing_items_member_all on public.packing_items;

create policy trips_select_member on public.trips
  for select to authenticated using (public.nomadly_is_trip_member(id));
create policy trips_insert_owner on public.trips
  for insert to authenticated with check (owner_id = auth.uid());
create policy trips_update_member on public.trips
  for update to authenticated
  using (public.nomadly_is_trip_member(id))
  with check (public.nomadly_is_trip_member(id));
create policy trips_delete_owner on public.trips
  for delete to authenticated using (owner_id = auth.uid());
-- Aucune écriture directe des participants : invitation, acceptation,
-- révocation et départ passent par les fonctions ci-dessous.
create policy trip_participants_select_member on public.trip_participants
  for select to authenticated using (public.nomadly_is_trip_member(trip_id));
create policy trip_expenses_member_all on public.trip_expenses
  for all to authenticated
  using (public.nomadly_is_trip_member(trip_id))
  with check (public.nomadly_is_trip_member(trip_id));
create policy packing_items_member_all on public.packing_items
  for all to authenticated
  using (public.nomadly_is_trip_member(trip_id))
  with check (public.nomadly_is_trip_member(trip_id));

-- Sauvegarde membre : préserve les comptes acceptés et révoqués, remplace
-- seulement les voyageurs déclarés non reliés. Conflit explicite si la
-- version ouverte n'est plus la dernière ; sinon dernier enregistrement.
drop function if exists public.save_nomadly_trip(
  uuid, text, text, date, date, text, text, text, jsonb, jsonb, jsonb, jsonb
);
create or replace function public.save_nomadly_trip(
  p_trip_id uuid,
  p_title text,
  p_destination text,
  p_start_date date,
  p_end_date date,
  p_transport text,
  p_mode text,
  p_profile text,
  p_state jsonb,
  p_packing_items jsonb,
  p_trip_expenses jsonb,
  p_trip_participants jsonb,
  p_expected_updated_at timestamptz default null
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  moi uuid := auth.uid();
  voyage uuid;
  actuel timestamptz;
  debut date := coalesce(p_start_date, current_date);
  fin date := coalesce(p_end_date, coalesce(p_start_date, current_date));
begin
  if moi is null then raise exception 'not authenticated'; end if;
  if fin < debut then fin := debut; end if;
  if p_state is null or pg_column_size(p_state) > 262144 then
    raise exception 'invalid trip state';
  end if;
  if coalesce(jsonb_typeof(p_packing_items), '') <> 'array'
     or coalesce(jsonb_typeof(p_trip_expenses), '') <> 'array'
     or coalesce(jsonb_typeof(p_trip_participants), '') <> 'array'
     or jsonb_array_length(p_packing_items) > 600
     or jsonb_array_length(p_trip_expenses) > 100
     or jsonb_array_length(p_trip_participants) > 40 then
    raise exception 'invalid trip children';
  end if;

  if p_trip_id is null then
    insert into public.trips (
      owner_id, title, destination, start_date, end_date, transport,
      mode, profile, client_state, client_version, updated_at
    ) values (
      moi,
      left(coalesce(nullif(trim(p_title), ''), 'Mon voyage'), 120),
      left(coalesce(nullif(trim(p_destination), ''), 'Destination à définir'), 80),
      debut, fin,
      left(coalesce(nullif(trim(p_transport), ''), 'velo'), 20),
      left(p_mode, 20), left(p_profile, 20), p_state, 1, now()
    ) returning id into voyage;
  else
    select updated_at into actuel from public.trips where id = p_trip_id for update;
    if actuel is null or public.nomadly_trip_role(p_trip_id) is null then
      raise exception 'trip not found';
    end if;
    if p_expected_updated_at is not null and actuel <> p_expected_updated_at then
      raise exception 'trip_conflict';
    end if;
    update public.trips set
      title = left(coalesce(nullif(trim(p_title), ''), 'Mon voyage'), 120),
      destination = left(coalesce(nullif(trim(p_destination), ''), 'Destination à définir'), 80),
      start_date = debut, end_date = fin,
      transport = left(coalesce(nullif(trim(p_transport), ''), 'velo'), 20),
      mode = left(p_mode, 20), profile = left(p_profile, 20),
      client_state = p_state, client_version = 1, updated_at = now()
    where id = p_trip_id
    returning id into voyage;
  end if;

  delete from public.packing_items where trip_id = voyage;
  insert into public.packing_items (
    trip_id, title, subtitle, category, assigned_to_id, is_checked, from_noma
  )
  select voyage, left(x.title, 160), left(x.subtitle, 240),
    left(coalesce(nullif(trim(x.category), ''), 'Autre'), 80), null,
    coalesce(x.is_checked, false), coalesce(x.from_noma, false)
  from jsonb_to_recordset(p_packing_items) as x(
    title text, subtitle text, category text,
    assigned_to_id uuid, is_checked boolean, from_noma boolean
  ) where nullif(trim(x.title), '') is not null;

  delete from public.trip_expenses where trip_id = voyage;
  insert into public.trip_expenses (
    trip_id, category, planned_amount, spent_amount, day_label, note
  )
  select voyage,
    left(coalesce(nullif(trim(x.category), ''), 'imprevus'), 40),
    greatest(0, least(999999, coalesce(x.planned_amount, 0))),
    greatest(0, least(999999, coalesce(x.spent_amount, 0))),
    left(x.day_label, 40), left(x.note, 120)
  from jsonb_to_recordset(p_trip_expenses) as x(
    category text, planned_amount numeric, spent_amount numeric,
    day_label text, note text
  ) where coalesce(x.planned_amount, 0) > 0 or coalesce(x.spent_amount, 0) > 0;

  -- Comptes acceptés : prénom et âge suivent le snapshot, rôle et accès
  -- ne changent jamais par une simple sauvegarde.
  update public.trip_participants p
  set name = left(x.name, 60),
      age = case when x.age between 0 and 120 then x.age else p.age end
  from jsonb_to_recordset(p_trip_participants) as x(
    name text, role text, age integer, client_key text, setup text, invite_status text
  )
  where p.trip_id = voyage and p.client_key = x.client_key
    and p.invite_status = 'accepted' and nullif(trim(x.name), '') is not null;

  delete from public.trip_participants
  where trip_id = voyage and user_id is null
    and coalesce(invite_status, 'declared') in ('declared', 'pending');

  insert into public.trip_participants (
    trip_id, user_id, name, role, age, client_key, setup, invite_status, joined_at
  )
  select voyage,
    case when x.client_key = 'adult-0' then (select owner_id from public.trips where id = voyage) else null end,
    left(x.name, 60),
    case
      when x.client_key = 'adult-0' then 'owner'
      when x.client_key like 'adult-%' then 'member'
      when x.role in ('teen', 'child', 'baby', 'animal') then x.role
      else 'member'
    end,
    case when x.age between 0 and 120 then x.age else null end,
    left(x.client_key, 80),
    left(coalesce(nullif(trim(x.setup), ''), 'declared'), 30),
    case when x.client_key = 'adult-0' then 'accepted' else 'declared' end,
    case when x.client_key = 'adult-0' then now() else null end
  from jsonb_to_recordset(p_trip_participants) as x(
    name text, role text, age integer, client_key text, setup text, invite_status text
  )
  where nullif(trim(x.name), '') is not null
    and x.client_key ~ '^(adult|child|baby|animal)-[0-9]+$'
    and not exists (
      select 1 from public.trip_participants p
      where p.trip_id = voyage and p.client_key = x.client_key
        and p.invite_status in ('accepted', 'revoked')
    )
  on conflict do nothing;

  return voyage;
end;
$$;

create or replace function public.create_nomadly_invite(p_trip_id uuid, p_days integer default 7)
returns table(code text, expires_at timestamptz)
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  nouveau text := encode(gen_random_bytes(16), 'hex');
  expiration timestamptz := now() + make_interval(days => greatest(1, least(30, coalesce(p_days, 7))));
begin
  if auth.uid() is null or not public.nomadly_is_trip_owner(p_trip_id) then
    raise exception 'not trip owner';
  end if;
  update public.trips
  set share_token = encode(sha256(convert_to(nouveau, 'UTF8')), 'hex'),
      share_enabled = true, share_expires_at = expiration, share_rotated_at = now()
  where id = p_trip_id;
  return query select nouveau, expiration;
end;
$$;

create or replace function public.disable_nomadly_invite(p_trip_id uuid)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if auth.uid() is null or not public.nomadly_is_trip_owner(p_trip_id) then
    raise exception 'not trip owner';
  end if;
  update public.trips
  set share_enabled = false, share_expires_at = null, share_rotated_at = now(),
      share_token = encode(sha256(convert_to(encode(gen_random_bytes(16), 'hex'), 'UTF8')), 'hex')
  where id = p_trip_id;
end;
$$;

create or replace function public.join_nomadly_trip(
  p_code text, p_name text, p_role text default 'member', p_age integer default null
)
returns table(trip_id uuid, role text)
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  moi uuid := auth.uid();
  voyage public.trips%rowtype;
  existant public.trip_participants%rowtype;
  code_propre text := lower(regexp_replace(coalesce(p_code, ''), '[^a-fA-F0-9]', '', 'g'));
  prenom text := left(trim(coalesce(p_name, '')), 30);
  role_demande text := case when p_role = 'teen' then 'teen' else 'member' end;
  etat jsonb;
  assistant jsonb;
  prenoms jsonb;
  ages jsonb;
  idx integer;
  cle text;
  nombre integer;
begin
  if moi is null then raise exception 'not authenticated'; end if;
  if prenom = '' then raise exception 'first name required'; end if;
  if role_demande = 'teen' and (p_age is null or p_age < 8 or p_age > 16) then
    raise exception 'teen age required';
  end if;
  if code_propre !~ '^[a-f0-9]{32}$' then raise exception 'invite invalid'; end if;

  select * into voyage from public.trips
  where share_token = encode(sha256(convert_to(code_propre, 'UTF8')), 'hex')
  for update;
  if voyage.id is null or not voyage.share_enabled then raise exception 'invite invalid'; end if;
  if voyage.share_expires_at is null or voyage.share_expires_at <= now() then
    raise exception 'invite expired';
  end if;
  if voyage.owner_id = moi then
    return query select voyage.id, 'owner'::text;
    return;
  end if;

  select * into existant from public.trip_participants
  where trip_id = voyage.id and user_id = moi;
  if existant.id is not null and existant.invite_status = 'accepted' then
    return query select voyage.id, existant.role;
    return;
  end if;
  if existant.id is not null and existant.invite_status = 'revoked' then
    raise exception 'invite revoked';
  end if;

  etat := coalesce(voyage.client_state, '{}'::jsonb);
  assistant := coalesce(etat -> 'assistant', '{}'::jsonb);

  if role_demande = 'member' then
    prenoms := coalesce(assistant -> 'prenomsAdultes', '[]'::jsonb);
    while jsonb_array_length(prenoms) < greatest(1, coalesce((assistant ->> 'adultes')::integer, 1)) loop
      prenoms := prenoms || '""'::jsonb;
    end loop;
    select min(i - 1) into idx
    from generate_series(1, jsonb_array_length(prenoms)) as i
    where i > 1 and coalesce(prenoms ->> (i - 1), '') = '';
    if idx is null then
      nombre := greatest(1, coalesce((assistant ->> 'adultes')::integer, 1)) + 1;
      if nombre > 10 then raise exception 'trip full'; end if;
      idx := nombre - 1;
      prenoms := prenoms || to_jsonb(prenom);
      assistant := jsonb_set(assistant, '{adultes}', to_jsonb(nombre));
      if coalesce(assistant ->> 'profil', '') = 'seul' then
        assistant := jsonb_set(assistant, '{profil}', '"amis"'::jsonb);
      end if;
    else
      prenoms := jsonb_set(prenoms, array[idx::text], to_jsonb(prenom));
    end if;
    assistant := jsonb_set(assistant, '{prenomsAdultes}', prenoms);
    cle := 'adult-' || idx::text;
  else
    prenoms := coalesce(assistant -> 'prenomsEnfants', '[]'::jsonb);
    ages := coalesce(assistant -> 'agesEnfants', '[]'::jsonb);
    while jsonb_array_length(prenoms) < coalesce((assistant ->> 'enfants')::integer, 0) loop
      prenoms := prenoms || '""'::jsonb;
    end loop;
    while jsonb_array_length(ages) < coalesce((assistant ->> 'enfants')::integer, 0) loop
      ages := ages || '6'::jsonb;
    end loop;
    select min(i - 1) into idx
    from generate_series(1, jsonb_array_length(prenoms)) as i
    where coalesce(prenoms ->> (i - 1), '') = ''
      and coalesce((ages ->> (i - 1))::integer, 0) between 8 and 16;
    if idx is null then
      nombre := coalesce((assistant ->> 'enfants')::integer, 0) + 1;
      if nombre > 10 then raise exception 'trip full'; end if;
      idx := nombre - 1;
      prenoms := prenoms || to_jsonb(prenom);
      ages := ages || to_jsonb(p_age);
      assistant := jsonb_set(assistant, '{enfants}', to_jsonb(nombre));
      assistant := jsonb_set(assistant, '{profil}', '"famille"'::jsonb);
    else
      prenoms := jsonb_set(prenoms, array[idx::text], to_jsonb(prenom));
      ages := jsonb_set(ages, array[idx::text], to_jsonb(p_age));
    end if;
    assistant := jsonb_set(assistant, '{prenomsEnfants}', prenoms);
    assistant := jsonb_set(assistant, '{agesEnfants}', ages);
    cle := 'child-' || idx::text;
  end if;

  etat := jsonb_set(etat, '{assistant}', assistant);
  update public.trips set client_state = etat, updated_at = now() where id = voyage.id;

  insert into public.trip_participants (
    trip_id, user_id, name, role, age, client_key, setup,
    invite_status, joined_at, invited_by
  ) values (
    voyage.id, moi, prenom, role_demande,
    case when role_demande = 'teen' then p_age else null end,
    cle, case when role_demande = 'teen' then 'supervised' else 'member' end,
    'accepted', now(), voyage.owner_id
  )
  on conflict (trip_id, client_key) where client_key is not null
  do update set user_id = excluded.user_id, name = excluded.name,
    role = excluded.role, age = excluded.age, setup = excluded.setup,
    invite_status = 'accepted', joined_at = now(), revoked_at = null,
    invited_by = excluded.invited_by
  where public.trip_participants.user_id is null
     or public.trip_participants.user_id = moi;

  if not exists (
    select 1 from public.trip_participants
    where trip_id = voyage.id and user_id = moi and invite_status = 'accepted'
  ) then
    raise exception 'invite slot unavailable';
  end if;

  return query select voyage.id, role_demande;
end;
$$;

create or replace function public.list_nomadly_trips()
returns table(
  id uuid, title text, destination text, start_date date, end_date date,
  transport text, mode text, profile text, created_at timestamptz,
  updated_at timestamptz, my_role text, share_enabled boolean,
  share_expires_at timestamptz
)
language sql
stable
security definer
set search_path = public, extensions
as $$
  select t.id, t.title, t.destination, t.start_date, t.end_date, t.transport,
    t.mode, t.profile, t.created_at, t.updated_at,
    public.nomadly_trip_role(t.id),
    case when t.owner_id = auth.uid() then t.share_enabled else false end,
    case when t.owner_id = auth.uid() then t.share_expires_at else null end
  from public.trips t
  where public.nomadly_trip_role(t.id) is not null
  order by t.updated_at desc;
$$;

create or replace function public.list_nomadly_trip_members(p_trip_id uuid)
returns table(
  id uuid, name text, role text, age integer, setup text,
  invite_status text, client_key text, is_me boolean,
  joined_at timestamptz, revoked_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public, extensions
as $$
begin
  if auth.uid() is null or public.nomadly_trip_role(p_trip_id) is null then
    raise exception 'trip not found';
  end if;
  return query
  select p.id, p.name, p.role, p.age, p.setup, p.invite_status,
    p.client_key, p.user_id = auth.uid(), p.joined_at, p.revoked_at
  from public.trip_participants p
  where p.trip_id = p_trip_id
  order by case p.role when 'owner' then 0 when 'member' then 1 when 'teen' then 2 else 3 end,
    p.created_at;
end;
$$;

create or replace function public.revoke_nomadly_member(p_trip_id uuid, p_participant_id uuid)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if auth.uid() is null or not public.nomadly_is_trip_owner(p_trip_id) then
    raise exception 'not trip owner';
  end if;
  update public.trip_participants
  set invite_status = 'revoked', revoked_at = now()
  where id = p_participant_id and trip_id = p_trip_id
    and user_id is not null and user_id <> auth.uid()
    and invite_status = 'accepted';
  if not found then raise exception 'member not found'; end if;
end;
$$;

create or replace function public.leave_nomadly_trip(p_trip_id uuid)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if auth.uid() is null or public.nomadly_is_trip_owner(p_trip_id) then
    raise exception 'owner cannot leave';
  end if;
  update public.trip_participants
  set invite_status = 'revoked', revoked_at = now()
  where trip_id = p_trip_id and user_id = auth.uid() and invite_status = 'accepted';
  if not found then raise exception 'member not found'; end if;
end;
$$;

create or replace function public.delete_nomadly_trip(p_trip_id uuid)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if auth.uid() is null or not public.nomadly_is_trip_owner(p_trip_id) then
    raise exception 'not trip owner';
  end if;
  delete from public.trips where id = p_trip_id and owner_id = auth.uid();
end;
$$;

revoke execute on function public.save_nomadly_trip(uuid,text,text,date,date,text,text,text,jsonb,jsonb,jsonb,jsonb,timestamptz) from public, anon;
revoke execute on function public.create_nomadly_invite(uuid,integer) from public, anon;
revoke execute on function public.disable_nomadly_invite(uuid) from public, anon;
revoke execute on function public.join_nomadly_trip(text,text,text,integer) from public, anon;
revoke execute on function public.list_nomadly_trips() from public, anon;
revoke execute on function public.list_nomadly_trip_members(uuid) from public, anon;
revoke execute on function public.revoke_nomadly_member(uuid,uuid) from public, anon;
revoke execute on function public.leave_nomadly_trip(uuid) from public, anon;
revoke execute on function public.delete_nomadly_trip(uuid) from public, anon;
grant execute on function public.save_nomadly_trip(uuid,text,text,date,date,text,text,text,jsonb,jsonb,jsonb,jsonb,timestamptz) to authenticated;
grant execute on function public.create_nomadly_invite(uuid,integer) to authenticated;
grant execute on function public.disable_nomadly_invite(uuid) to authenticated;
grant execute on function public.join_nomadly_trip(text,text,text,integer) to authenticated;
grant execute on function public.list_nomadly_trips() to authenticated;
grant execute on function public.list_nomadly_trip_members(uuid) to authenticated;
grant execute on function public.revoke_nomadly_member(uuid,uuid) to authenticated;
grant execute on function public.leave_nomadly_trip(uuid) to authenticated;
grant execute on function public.delete_nomadly_trip(uuid) to authenticated;

commit;
