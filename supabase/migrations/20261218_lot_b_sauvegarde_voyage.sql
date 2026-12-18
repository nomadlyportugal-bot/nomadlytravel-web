-- Lot B sauvegarde voyage Nomadly, schéma complet relu le 18 décembre 2026.
-- trips(id, owner_id, title NOT NULL, destination NOT NULL, stops text[],
-- start_date NOT NULL, end_date NOT NULL, laundry, transport NOT NULL,
-- accommodations, carry_modes, share_token NOT NULL default encode, created_at)
-- trip_participants(id, trip_id, user_id, name NOT NULL, role NOT NULL, age,
-- setup, invite_status, noma_stars, created_at)
-- trip_expenses(id, trip_id, category NOT NULL, planned_amount numeric,
-- spent_amount numeric, day_label, note, created_at)
-- packing_items(id, trip_id, title NOT NULL, subtitle, category NOT NULL,
-- assigned_to_id uuid, is_checked, from_noma, created_at)
-- Migration additive limitée au snapshot sur trips et à l'index owner/updated.
-- RLS propriétaire conservée, aucun accès élargi, aucun secret.
-- Partage multi-utilisateur et enfant multi-appareils : lots suivants.

begin;

alter table public.trips
  add column if not exists mode text,
  add column if not exists profile text,
  add column if not exists client_state jsonb,
  add column if not exists client_version integer not null default 1,
  add column if not exists updated_at timestamptz not null default now();

create index if not exists trips_owner_updated_idx
  on public.trips (owner_id, updated_at desc);

alter table public.trips enable row level security;
alter table public.trip_participants enable row level security;
alter table public.trip_expenses enable row level security;
alter table public.packing_items enable row level security;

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
  p_trip_participants jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  voyage uuid;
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
    update public.trips set
      title = left(coalesce(nullif(trim(p_title), ''), 'Mon voyage'), 120),
      destination = left(coalesce(nullif(trim(p_destination), ''), 'Destination à définir'), 80),
      start_date = debut,
      end_date = fin,
      transport = left(coalesce(nullif(trim(p_transport), ''), 'velo'), 20),
      mode = left(p_mode, 20),
      profile = left(p_profile, 20),
      client_state = p_state,
      client_version = 1,
      updated_at = now()
    where id = p_trip_id and owner_id = moi
    returning id into voyage;
    if voyage is null then raise exception 'trip not found'; end if;
  end if;

  delete from public.packing_items where trip_id = voyage;
  insert into public.packing_items (
    trip_id, title, subtitle, category, assigned_to_id, is_checked, from_noma
  )
  select voyage,
    left(x.title, 160),
    left(x.subtitle, 240),
    left(coalesce(nullif(trim(x.category), ''), 'Autre'), 80),
    null,
    coalesce(x.is_checked, false),
    coalesce(x.from_noma, false)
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
    left(x.day_label, 40),
    left(x.note, 120)
  from jsonb_to_recordset(p_trip_expenses) as x(
    category text, planned_amount numeric, spent_amount numeric,
    day_label text, note text
  ) where coalesce(x.planned_amount, 0) > 0
       or coalesce(x.spent_amount, 0) > 0;

  delete from public.trip_participants where trip_id = voyage;
  insert into public.trip_participants (
    trip_id, user_id, name, role, age
  )
  select voyage,
    case when x.role = 'owner' then moi else null end,
    left(x.name, 60),
    left(coalesce(nullif(trim(x.role), ''), 'adult'), 20),
    case when x.age between 0 and 120 then x.age else null end
  from jsonb_to_recordset(p_trip_participants) as x(
    name text, role text, age integer
  ) where nullif(trim(x.name), '') is not null;

  return voyage;
end;
$$;

revoke execute on function public.save_nomadly_trip(
  uuid, text, text, date, date, text, text, text, jsonb, jsonb, jsonb, jsonb
) from public, anon;
grant execute on function public.save_nomadly_trip(
  uuid, text, text, date, date, text, text, text, jsonb, jsonb, jsonb, jsonb
) to authenticated;

commit;
