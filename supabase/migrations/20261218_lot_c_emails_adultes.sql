-- Lot C correction prénom + e-mail adultes seulement, après lot C partage réel.
-- Parents / adultes / voyageurs groupe : prénom + e-mail d'invitation privé.
-- Enfant petit ou adolescent supervisé : prénom, âge, explorateur, aucun
-- e-mail enfant collecté ni stocké dans le voyage.
-- invite_email n'est lisible en direct par personne ; list_nomadly_trip_members
-- ne le renvoie qu'au propriétaire. Snapshot partagé nettoyé côté serveur.

begin;

alter table public.trip_participants
  add column if not exists invite_email text;

update public.trip_participants
set invite_email = null
where role not in ('owner', 'member')
   or invite_email is null
   or lower(trim(invite_email)) !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$';

update public.trip_participants
set invite_email = lower(trim(invite_email))
where invite_email is not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'trip_participants_invite_email_adulte_check'
  ) then
    alter table public.trip_participants
      add constraint trip_participants_invite_email_adulte_check
      check (
        invite_email is null or (
          role in ('owner', 'member')
          and length(invite_email) <= 120
          and invite_email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'
        )
      );
  end if;
end $$;

create index if not exists trip_participants_invite_email_idx
  on public.trip_participants (trip_id, lower(invite_email))
  where invite_email is not null;

revoke select (invite_email) on public.trip_participants from anon, authenticated;
revoke insert, update, delete on public.trip_participants from anon, authenticated;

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
  emails_declares jsonb := '{}'::jsonb;
  debut date := coalesce(p_start_date, current_date);
  fin date := coalesce(p_end_date, coalesce(p_start_date, current_date));
begin
  if moi is null then raise exception 'not authenticated'; end if;
  if fin < debut then fin := debut; end if;
  if p_state is null or pg_column_size(p_state) > 262144 then
    raise exception 'invalid trip state';
  end if;
  -- Défense serveur : aucun e-mail adulte dans le snapshot partagé.
  p_state := jsonb_set(p_state, '{assistant,emailsAdultes}', '[]'::jsonb, true);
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
      age = case when x.age between 0 and 120 then x.age else p.age end,
      invite_email = case
        when public.nomadly_is_trip_owner(voyage) and p.role in ('owner', 'member')
          and lower(trim(coalesce(x.invite_email, ''))) ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'
          then lower(trim(x.invite_email))
        when public.nomadly_is_trip_owner(voyage) and p.role in ('owner', 'member') then null
        when p.role in ('owner', 'member') then p.invite_email
        else null end
  from jsonb_to_recordset(p_trip_participants) as x(
    name text, role text, age integer, client_key text, setup text, invite_status text, invite_email text
  )
  where p.trip_id = voyage and p.client_key = x.client_key
    and p.invite_status = 'accepted' and nullif(trim(x.name), '') is not null;

  select coalesce(jsonb_object_agg(client_key, invite_email), '{}'::jsonb)
  into emails_declares
  from public.trip_participants
  where trip_id = voyage and user_id is null and client_key is not null
    and invite_email is not null;

  delete from public.trip_participants
  where trip_id = voyage and user_id is null
    and coalesce(invite_status, 'declared') in ('declared', 'pending');

  insert into public.trip_participants (
    trip_id, user_id, name, role, age, client_key, setup, invite_status, joined_at, invite_email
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
    case when x.client_key = 'adult-0' then now() else null end,
    case
      when x.client_key !~ '^adult-[0-9]+$' then null
      when public.nomadly_is_trip_owner(voyage)
        and lower(trim(coalesce(x.invite_email, ''))) ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'
        then lower(trim(x.invite_email))
      when public.nomadly_is_trip_owner(voyage) then null
      else emails_declares ->> x.client_key end
  from jsonb_to_recordset(p_trip_participants) as x(
    name text, role text, age integer, client_key text, setup text, invite_status text, invite_email text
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
    update public.trip_participants
    set invite_email = case when existant.role = 'member'
      then (select lower(email) from auth.users where id = moi) else null end
    where id = existant.id;
    return query select voyage.id, existant.role;
    return;
  end if;
  if existant.id is not null and existant.invite_status = 'revoked' then
    raise exception 'invite revoked';
  end if;

  etat := jsonb_set(coalesce(voyage.client_state, '{}'::jsonb), '{assistant,emailsAdultes}', '[]'::jsonb, true);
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
    invite_status, joined_at, invited_by, invite_email
  ) values (
    voyage.id, moi, prenom, role_demande,
    case when role_demande = 'teen' then p_age else null end,
    cle, case when role_demande = 'teen' then 'supervised' else 'member' end,
    'accepted', now(), voyage.owner_id,
    case when role_demande = 'member'
      then (select lower(email) from auth.users where id = moi) else null end
  )
  on conflict (trip_id, client_key) where client_key is not null
  do update set user_id = excluded.user_id, name = excluded.name,
    role = excluded.role, age = excluded.age, setup = excluded.setup,
    invite_status = 'accepted', joined_at = now(), revoked_at = null,
    invited_by = excluded.invited_by, invite_email = excluded.invite_email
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

drop function if exists public.list_nomadly_trip_members(uuid);
create or replace function public.list_nomadly_trip_members(p_trip_id uuid)
returns table(
  id uuid, name text, role text, age integer, setup text,
  invite_status text, client_key text, is_me boolean, invite_email text,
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
    p.client_key, p.user_id = auth.uid(),
    case when public.nomadly_is_trip_owner(p_trip_id) and p.role in ('owner', 'member')
      then p.invite_email else null end,
    p.joined_at, p.revoked_at
  from public.trip_participants p
  where p.trip_id = p_trip_id
  order by case p.role when 'owner' then 0 when 'member' then 1 when 'teen' then 2 else 3 end,
    p.created_at;
end;
$$;

revoke execute on function public.save_nomadly_trip(uuid,text,text,date,date,text,text,text,jsonb,jsonb,jsonb,jsonb,timestamptz) from public, anon;
revoke execute on function public.join_nomadly_trip(text,text,text,integer) from public, anon;
revoke execute on function public.list_nomadly_trip_members(uuid) from public, anon;
grant execute on function public.save_nomadly_trip(uuid,text,text,date,date,text,text,text,jsonb,jsonb,jsonb,jsonb,timestamptz) to authenticated;
grant execute on function public.join_nomadly_trip(text,text,text,integer) to authenticated;
grant execute on function public.list_nomadly_trip_members(uuid) to authenticated;

commit;
