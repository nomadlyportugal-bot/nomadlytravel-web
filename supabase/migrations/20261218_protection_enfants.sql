-- Nomadly — protection enfants renforcée.
-- Compte adolescent supervisé : 13 à 16 ans seulement, consentement parental
-- explicite versionné et daté. De 4 à 12 ans : aucun compte autonome,
-- mission via le compte du parent. Aucun e-mail enfant dans le voyage.
-- Le propriétaire parent reste seul à valider les propositions enfant.

begin;

alter table public.trip_participants
  add column if not exists parental_consent_version text,
  add column if not exists parental_consent_at timestamptz;

-- Ferme immédiatement tout accès adolescent déjà accepté qui ne respecte pas
-- la règle 13-16 ans avec consentement documenté. Le voyage n'est pas supprimé.
update public.trip_participants
set invite_status = 'revoked',
    revoked_at = coalesce(revoked_at, now()),
    user_id = null,
    invite_email = null
where role = 'teen'
  and invite_status = 'accepted'
  and (
    age is null or age < 13 or age > 16
    or parental_consent_version is null
    or parental_consent_at is null
  );

-- Aucun e-mail pour un adolescent ou un enfant, même par écriture directe.
update public.trip_participants
set invite_email = null
where role not in ('owner', 'member') and invite_email is not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'trip_participants_teen_consentement_check'
      and conrelid = 'public.trip_participants'::regclass
  ) then
    alter table public.trip_participants
      add constraint trip_participants_teen_consentement_check
      check (
        role <> 'teen'
        or invite_status <> 'accepted'
        or (
          age between 13 and 16
          and parental_consent_version is not null
          and parental_consent_at is not null
          and invite_email is null
        )
      );
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'trip_participants_enfant_sans_compte_check'
      and conrelid = 'public.trip_participants'::regclass
  ) then
    alter table public.trip_participants
      add constraint trip_participants_enfant_sans_compte_check
      check (
        role not in ('child', 'baby')
        or user_id is null
      );
  end if;
end $$;

-- Ancienne jonction conservée en interne seulement. Elle n'est plus appelable
-- directement par un compte connecté : le wrapper ci-dessous impose âge et
-- consentement avant tout appel.
alter function public.join_nomadly_trip(text, text, text, integer)
  rename to join_nomadly_trip_interne;
revoke execute on function public.join_nomadly_trip_interne(text, text, text, integer)
  from public, anon, authenticated;

create or replace function public.join_nomadly_trip(
  p_code text,
  p_name text,
  p_role text default 'member',
  p_age integer default null,
  p_parental_consent boolean default false,
  p_parental_consent_version text default null
)
returns table(trip_id uuid, role text)
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  moi uuid := auth.uid();
  role_demande text := case when p_role = 'teen' then 'teen' else 'member' end;
  resultat record;
begin
  if moi is null then raise exception 'not authenticated'; end if;

  if role_demande = 'teen' then
    if p_age is null or p_age < 13 or p_age > 16 then
      raise exception 'teen age required';
    end if;
    if coalesce(p_parental_consent, false) is not true
       or p_parental_consent_version is distinct from '2026-12-18' then
      raise exception 'parental consent required';
    end if;
  end if;

  select * into resultat
  from public.join_nomadly_trip_interne(p_code, p_name, role_demande, p_age);

  if role_demande = 'teen' and resultat.role = 'teen' then
    update public.trip_participants
    set age = p_age,
        invite_email = null,
        parental_consent_version = p_parental_consent_version,
        parental_consent_at = now(),
        invited_by = (select owner_id from public.trips where id = resultat.trip_id)
    where trip_id = resultat.trip_id
      and user_id = moi
      and role = 'teen'
      and invite_status = 'accepted';
    if not found then raise exception 'parental consent required'; end if;
  end if;

  return query select resultat.trip_id, resultat.role;
end;
$$;

-- Liste des membres : consentement visible seulement par le propriétaire
-- parent ou par l'adolescent concerné. E-mail adulte toujours propriétaire seul.
drop function if exists public.list_nomadly_trip_members(uuid);
create or replace function public.list_nomadly_trip_members(p_trip_id uuid)
returns table(
  id uuid, name text, role text, age integer, setup text,
  invite_status text, client_key text, is_me boolean, invite_email text,
  joined_at timestamptz, revoked_at timestamptz,
  parental_consent_version text, parental_consent_at timestamptz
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
    p.joined_at, p.revoked_at,
    case when public.nomadly_is_trip_owner(p_trip_id) or p.user_id = auth.uid()
      then p.parental_consent_version else null end,
    case when public.nomadly_is_trip_owner(p_trip_id) or p.user_id = auth.uid()
      then p.parental_consent_at else null end
  from public.trip_participants p
  where p.trip_id = p_trip_id
  order by case p.role when 'owner' then 0 when 'member' then 1 when 'teen' then 2 else 3 end,
    p.created_at;
end;
$$;

-- Sauvegarde : un membre non propriétaire peut cocher, proposer et participer,
-- mais ne peut ni valider/refuser une proposition enfant, ni modifier
-- l'identité enfant déclarée par le propriétaire.
alter function public.save_nomadly_trip(
  uuid, text, text, date, date, text, text, text, jsonb, jsonb, jsonb, jsonb, timestamptz
) rename to save_nomadly_trip_interne;
revoke execute on function public.save_nomadly_trip_interne(
  uuid, text, text, date, date, text, text, text, jsonb, jsonb, jsonb, jsonb, timestamptz
) from public, anon, authenticated;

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
  role_actuel text;
  etat_existant jsonb;
  etat_propre jsonb := coalesce(p_state, '{}'::jsonb);
  propositions_existantes jsonb;
  propositions_propres jsonb;
begin
  if moi is null then raise exception 'not authenticated'; end if;

  -- Une proposition enfant ne contient jamais de coordonnées, quel que soit
  -- le compte qui sauvegarde.
  if jsonb_typeof(etat_propre -> 'propositions') = 'array' then
    select coalesce(jsonb_agg(pr), '[]'::jsonb)
    into propositions_propres
    from jsonb_array_elements(etat_propre -> 'propositions') as pr
    where coalesce(pr ->> 'label', '') !~* '[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]]+'
      and coalesce(pr ->> 'label', '') !~* '(https?://|www\.)'
      and length(regexp_replace(coalesce(pr ->> 'label', ''), '[^0-9]', '', 'g')) < 8;
    etat_propre := jsonb_set(etat_propre, '{propositions}', propositions_propres, true);
  end if;

  if p_trip_id is not null then
    role_actuel := public.nomadly_trip_role(p_trip_id);
    select client_state into etat_existant
    from public.trips
    where id = p_trip_id;

    if role_actuel in ('member', 'teen') and etat_existant is not null then
      -- Statuts existants figés pour les non-propriétaires. Nouvelles
      -- propositions seulement en attente.
      propositions_existantes := coalesce(etat_existant -> 'propositions', '[]'::jsonb);
      select coalesce(jsonb_agg(pr), '[]'::jsonb)
      into propositions_propres
      from (
        select ancienne as pr
        from jsonb_array_elements(propositions_existantes) as ancienne
        union all
        select jsonb_set(nouvelle, '{statut}', '"attente"'::jsonb, true)
        from jsonb_array_elements(coalesce(etat_propre -> 'propositions', '[]'::jsonb)) as nouvelle
        where not exists (
          select 1
          from jsonb_array_elements(propositions_existantes) as ancienne
          where ancienne ->> 'id' = nouvelle ->> 'id'
        )
      ) fusion;

      etat_propre := jsonb_set(etat_propre, '{propositions}', propositions_propres, true);
      etat_propre := jsonb_set(etat_propre, '{assistant,prenomsEnfants}',
        coalesce(etat_existant #> '{assistant,prenomsEnfants}', '[]'::jsonb), true);
      etat_propre := jsonb_set(etat_propre, '{assistant,agesEnfants}',
        coalesce(etat_existant #> '{assistant,agesEnfants}', '[]'::jsonb), true);
      etat_propre := jsonb_set(etat_propre, '{assistant,enfants}',
        coalesce(etat_existant #> '{assistant,enfants}', '0'::jsonb), true);
      etat_propre := jsonb_set(etat_propre, '{assistant,prenom}',
        coalesce(etat_existant #> '{assistant,prenom}', '""'::jsonb), true);
      etat_propre := jsonb_set(etat_propre, '{assistant,ageEnfant}',
        coalesce(etat_existant #> '{assistant,ageEnfant}', '6'::jsonb), true);
      etat_propre := jsonb_set(etat_propre, '{assistant,explorateur}',
        coalesce(etat_existant #> '{assistant,explorateur}', '""'::jsonb), true);
    end if;
  end if;

  return public.save_nomadly_trip_interne(
    p_trip_id, p_title, p_destination, p_start_date, p_end_date,
    p_transport, p_mode, p_profile, etat_propre,
    p_packing_items, p_trip_expenses, p_trip_participants,
    p_expected_updated_at
  );
end;
$$;

revoke execute on function public.join_nomadly_trip(text, text, text, integer, boolean, text)
  from public, anon;
revoke execute on function public.list_nomadly_trip_members(uuid)
  from public, anon;
revoke execute on function public.save_nomadly_trip(
  uuid, text, text, date, date, text, text, text, jsonb, jsonb, jsonb, jsonb, timestamptz
) from public, anon;

grant execute on function public.join_nomadly_trip(text, text, text, integer, boolean, text)
  to authenticated;
grant execute on function public.list_nomadly_trip_members(uuid)
  to authenticated;
grant execute on function public.save_nomadly_trip(
  uuid, text, text, date, date, text, text, text, jsonb, jsonb, jsonb, jsonb, timestamptz
) to authenticated;

commit;
