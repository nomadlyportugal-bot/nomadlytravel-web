-- Lot confiance invitations Nomadly, 26 décembre 2026.
-- À appliquer après, dans l'ordre : lot C partage réel, e-mails adultes,
-- invitations e-mail voyage, protection enfants (consentement 2026-12-18).
-- Migration additive : aucune donnée voyage supprimée, les comptes déjà
-- acceptés gardent leur accès. Seul changement volontairement cassant :
-- l'ancien lien générique trips.share_token est invalidé pour tout le monde,
-- car un code unique partagé ne dit ni pour qui il est, ni quel rôle il donne.
--
-- Nouveau modèle : une invitation nominative par participant déclaré
-- (participant_client_key, jamais participant_id : la sauvegarde interne
-- supprime puis réinsère les participants déclarés, la clé client survit).
-- Prénom et rôle member/teen sont imposés par le propriétaire au moment de
-- la création ; la personne invitée ne choisit ni son rôle, ni sa place.
-- Son code ne donne aucun accès : il crée une demande approval_pending que
-- le propriétaire approuve ou rejette. E-mail seulement pour un adulte
-- member ; un adolescent 13-16 ans n'a jamais d'e-mail d'invitation et
-- exige le consentement parental version 2026-12-18, comme avant.
-- Token : 32 hexadécimaux, seul son empreinte SHA-256 est stockée,
-- expiration 7 jours maximum, un seul code actif par participant.

begin;

-- Garde-fous d'ordre d'application : échouer proprement, sans rien changer,
-- si les lots précédents ne sont pas en place.
do $$
begin
  if not exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'trips'
                   and column_name = 'share_token')
     or not exists (select 1 from information_schema.columns
                    where table_schema = 'public' and table_name = 'trip_participants'
                      and column_name = 'invite_email')
     or not exists (select 1 from information_schema.columns
                    where table_schema = 'public' and table_name = 'trip_participants'
                      and column_name = 'parental_consent_version')
     or not exists (select 1 from information_schema.tables
                    where table_schema = 'public' and table_name = 'trip_invite_emails')
     -- to_regprocedure résout les alias de types (timestamptz notamment)
     -- et la signature exacte, contrairement à une comparaison de texte
     -- avec pg_get_function_identity_arguments, qui canonicalise
     -- timestamptz en « timestamp with time zone ».
     or to_regprocedure('public.join_nomadly_trip_interne(text,text,text,integer)') is null
     or to_regprocedure('public.save_nomadly_trip_interne(uuid,text,text,date,date,text,text,text,jsonb,jsonb,jsonb,jsonb,timestamptz)') is null then
    raise exception 'apply lot C, emails adultes, invitations email and protection enfants first';
  end if;
end $$;

create table if not exists public.trip_invitations (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  -- adult-0 est le propriétaire : jamais invitable. child-N seulement en teen.
  participant_client_key text not null
    check (participant_client_key ~ '^(adult-[1-9][0-9]*|child-[0-9]+)$'),
  invited_name text not null
    check (length(trim(invited_name)) between 1 and 60),
  role text not null check (role in ('member', 'teen')),
  age integer,
  invite_email text,
  token_hash text not null unique
    check (token_hash ~ '^[a-f0-9]{64}$'),
  status text not null default 'pending'
    check (status in ('pending', 'approval_pending', 'approved',
                      'rejected', 'revoked', 'expired', 'superseded')),
  expires_at timestamptz not null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  requested_by uuid references auth.users(id) on delete set null,
  requested_name text check (requested_name is null or length(trim(requested_name)) between 1 and 30),
  requested_age integer check (requested_age is null or requested_age between 13 and 16),
  requested_at timestamptz,
  parental_consent_version text,
  parental_consent_at timestamptz,
  decided_by uuid references auth.users(id) on delete set null,
  decided_at timestamptz,
  revoked_at timestamptz,
  revoke_reason text check (revoke_reason is null or length(revoke_reason) <= 80),
  check (
    (role = 'member' and participant_client_key ~ '^adult-[1-9][0-9]*$' and age is null)
    or (role = 'teen' and participant_client_key ~ '^child-[0-9]+$' and age between 13 and 16)
  ),
  -- Aucun e-mail adolescent, jamais. E-mail adulte facultatif (code manuel
  -- possible), mais toujours normalisé et valide quand il est présent.
  check (
    (role = 'teen' and invite_email is null)
    or (role = 'member' and (
      invite_email is null or (
        length(invite_email) <= 120
        and invite_email = lower(trim(invite_email))
        and invite_email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'
      )
    ))
  ),
  -- Consentement parental versionné obligatoire dès la demande teen.
  check (
    role <> 'teen'
    or status not in ('approval_pending', 'approved')
    or (
      requested_age between 13 and 16
      and parental_consent_version = '2026-12-18'
      and parental_consent_at is not null
      and invite_email is null
    )
  ),
  check (expires_at > created_at and expires_at <= created_at + interval '7 days')
);

-- Un seul code actif par participant déclaré, une seule demande en attente
-- par compte et par voyage : impossible de demander deux places à la fois.
create unique index if not exists trip_invitations_active_participant_idx
  on public.trip_invitations (trip_id, participant_client_key)
  where status in ('pending', 'approval_pending');
create unique index if not exists trip_invitations_pending_requester_idx
  on public.trip_invitations (trip_id, requested_by)
  where status = 'approval_pending' and requested_by is not null;
create index if not exists trip_invitations_trip_status_idx
  on public.trip_invitations (trip_id, status, created_at desc);
create index if not exists trip_invitations_requester_idx
  on public.trip_invitations (requested_by, status);

alter table public.trip_invitations enable row level security;
revoke all on public.trip_invitations from public, anon, authenticated;
-- Aucune policy directe : propriétaire par RPC, demande par RPC, le hash
-- du token n'est lisible par aucun compte connecté.

-- Invalider l'ancien lien générique partout : nouveau hash aléatoire dont
-- personne ne connaît le code, partage générique fermé, expiration effacée.
-- Les invitations nominatives ci-dessous sont désormais le seul chemin.
update public.trips
set share_token = encode(sha256(convert_to(encode(gen_random_bytes(16), 'hex'), 'UTF8')), 'hex'),
    share_enabled = false,
    share_expires_at = null,
    share_rotated_at = now();

-- Participant déclaré invitable, source unique de vérité pour création,
-- envoi e-mail, cohérence après sauvegarde et approbation.
-- member : adult-N (N >= 1), déclaré, non relié. teen : child-N déclaré
-- teen 13-16 ans, non relié, sans e-mail. Un prénom placeholder généré
-- (« Parent 2 », « Enfant 1 ») n'est pas nominatif : pas d'invitation tant
-- que le propriétaire n'a pas saisi le vrai prénom.
create or replace function public.nomadly_participant_invitable(
  p_trip_id uuid, p_client_key text
)
returns table(invited_name text, role text, age integer, invite_email text)
language sql
stable
security definer
set search_path = public, extensions
as $$
  select left(trim(p.name), 60),
    case when p.client_key like 'adult-%' then 'member' else 'teen' end,
    case when p.client_key like 'child-%' then p.age else null end,
    case
      when p.client_key like 'adult-%'
       and lower(trim(coalesce(p.invite_email, ''))) ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'
        then lower(trim(p.invite_email))
      else null
    end
  from public.trip_participants p
  where p.trip_id = p_trip_id
    and p.client_key = p_client_key
    and p.user_id is null
    and coalesce(p.invite_status, 'declared') in ('declared', 'pending')
    and nullif(trim(p.name), '') is not null
    and trim(p.name) !~* '^(parent|voyageur|enfant) [0-9]+$'
    and (
      (p.client_key ~ '^adult-[1-9][0-9]*$' and p.role = 'member')
      or (p.client_key ~ '^child-[0-9]+$' and p.role = 'teen' and p.age between 13 and 16)
    );
$$;

-- Une invitation active reste cohérente tant que le participant déclaré
-- porte toujours même prénom (casse ignorée), même rôle, même âge teen et,
-- si l'invitation a été adressée à un e-mail, toujours cet e-mail.
create or replace function public.nomadly_invitation_coherente(p_invitation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, extensions
as $$
  select exists (
    select 1
    from public.trip_invitations i
    cross join lateral public.nomadly_participant_invitable(i.trip_id, i.participant_client_key) e
    where i.id = p_invitation_id
      and lower(e.invited_name) = lower(i.invited_name)
      and e.role = i.role
      and e.age is not distinct from i.age
      and (i.invite_email is null or e.invite_email = i.invite_email)
  );
$$;

-- Réconciliation : expire les codes dépassés et révoque les invitations
-- devenues incohérentes (participant retiré, renommé, âge teen ou e-mail
-- adulte changé, place déjà reliée à un compte). Appelée après sauvegarde
-- propriétaire, avant liste propriétaire et avant préparation d'envoi.
-- L'appelant doit déjà tenir le verrou de la ligne trips du voyage.
create or replace function public.nomadly_reconcilier_invitations(p_trip_id uuid)
returns integer
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  total integer := 0;
  nb integer;
begin
  update public.trip_invitations
  set status = 'expired', updated_at = now()
  where trip_id = p_trip_id
    and status in ('pending', 'approval_pending')
    and expires_at <= now();
  get diagnostics nb = row_count;
  total := total + nb;

  update public.trip_invitations i
  set status = 'revoked', revoked_at = now(),
      revoke_reason = 'participant_changed', updated_at = now()
  where i.trip_id = p_trip_id
    and i.status in ('pending', 'approval_pending')
    and not public.nomadly_invitation_coherente(i.id);
  get diagnostics nb = row_count;
  total := total + nb;

  return total;
end;
$$;

-- Création interne d'un code nominatif. Remplace seulement le code actif
-- de ce participant : les codes des autres participants restent valides.
-- Une demande approval_pending n'est écrasée que si le propriétaire crée
-- explicitement un nouveau code à la main (p_remplacer_demande), jamais
-- par un simple renvoi d'e-mail.
create or replace function public.nomadly_creer_invitation_interne(
  p_trip_id uuid,
  p_client_key text,
  p_created_by uuid,
  p_days integer default 7,
  p_remplacer_demande boolean default false
)
returns table(
  invitation_id uuid, code text, expires_at timestamptz,
  participant_client_key text, invited_name text, role text,
  age integer, invite_email text
)
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  voyage public.trips%rowtype;
  cible record;
  nouveau text;
  expiration timestamptz;
  nouvel_id uuid;
begin
  select * into voyage from public.trips where id = p_trip_id for update;
  if voyage.id is null or voyage.owner_id is distinct from p_created_by then
    raise exception 'not trip owner';
  end if;

  select * into cible
  from public.nomadly_participant_invitable(p_trip_id, p_client_key);
  if cible.invited_name is null then
    raise exception 'invite participant unavailable';
  end if;
  if cible.role = 'member' and cible.invite_email is not null
     and cible.invite_email = (select lower(email) from auth.users where id = p_created_by) then
    raise exception 'invite email is owner';
  end if;

  update public.trip_invitations i
  set status = 'expired', updated_at = now()
  where i.trip_id = p_trip_id and i.participant_client_key = p_client_key
    and i.status in ('pending', 'approval_pending') and i.expires_at <= now();

  if not coalesce(p_remplacer_demande, false) and exists (
    select 1 from public.trip_invitations i
    where i.trip_id = p_trip_id and i.participant_client_key = p_client_key
      and i.status = 'approval_pending'
  ) then
    raise exception 'invite approval pending';
  end if;

  update public.trip_invitations i
  set status = case when i.status = 'approval_pending' then 'revoked' else 'superseded' end,
      revoked_at = case when i.status = 'approval_pending' then now() else i.revoked_at end,
      revoke_reason = 'replaced_by_owner', updated_at = now()
  where i.trip_id = p_trip_id and i.participant_client_key = p_client_key
    and i.status in ('pending', 'approval_pending');

  nouveau := encode(gen_random_bytes(16), 'hex');
  expiration := now() + make_interval(days => greatest(1, least(7, coalesce(p_days, 7))));

  insert into public.trip_invitations (
    trip_id, participant_client_key, invited_name, role, age, invite_email,
    token_hash, status, expires_at, created_by
  ) values (
    p_trip_id, p_client_key, cible.invited_name, cible.role, cible.age,
    cible.invite_email,
    encode(sha256(convert_to(nouveau, 'UTF8')), 'hex'),
    'pending', expiration, p_created_by
  ) returning id into nouvel_id;

  return query select nouvel_id, nouveau, expiration, p_client_key,
    cible.invited_name, cible.role, cible.age, cible.invite_email;
end;
$$;

-- Création manuelle par le propriétaire, pour un participant précis.
-- p_days est borné entre 1 et 7. Le code n'est retourné qu'ici, une fois :
-- ensuite seul son hash existe côté serveur. Recréer un code pour le même
-- participant remplace son ancien code (et annule sa demande en attente) ;
-- les codes des autres participants ne bougent pas.
create or replace function public.create_nomadly_participant_invite(
  p_trip_id uuid, p_client_key text, p_days integer default 7
)
returns table(
  invitation_id uuid, code text, expires_at timestamptz,
  participant_client_key text, invited_name text, role text
)
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  return query
  select i.invitation_id, i.code, i.expires_at,
    i.participant_client_key, i.invited_name, i.role
  from public.nomadly_creer_invitation_interne(
    p_trip_id, p_client_key, auth.uid(), p_days, true
  ) i;
end;
$$;

-- Aperçu pour la personne invitée connectée : à quel prénom, quel rôle
-- imposé, quel âge teen, jusqu'à quand, invité par qui, pour quel voyage.
-- Code inconnu, révoqué, remplacé ou déjà utilisé par quelqu'un d'autre :
-- erreur 'invite invalid' sans aucune métadonnée ; expiré 'invite expired',
-- refusé 'invite rejected'. Statuts retournés : pending, approval_pending,
-- accepted (déjà approuvé pour ce compte). Aucun accès n'est ouvert ici.
create or replace function public.preview_nomadly_invite(p_code text)
returns table(
  status text, invited_name text, role text, age integer,
  expires_at timestamptz, owner_name text, trip_title text
)
language plpgsql
stable
security definer
set search_path = public, extensions
as $$
declare
  moi uuid := auth.uid();
  code_propre text := lower(regexp_replace(coalesce(p_code, ''), '[^a-fA-F0-9]', '', 'g'));
  inv record;
begin
  if moi is null then raise exception 'not authenticated'; end if;
  if code_propre !~ '^[a-f0-9]{32}$' then
    raise exception 'invite invalid';
  end if;

  select i.status, i.invited_name, i.role, i.age, i.expires_at,
    i.requested_by,
    coalesce(nullif(trim(pr.first_name), ''), nullif(trim(op.name), ''), 'Le propriétaire') as owner_name,
    t.title as trip_title
  into inv
  from public.trip_invitations i
  join public.trips t on t.id = i.trip_id
  left join public.profiles pr on pr.id = t.owner_id
  left join public.trip_participants op
    on op.trip_id = t.id and op.client_key = 'adult-0'
  where i.token_hash = encode(sha256(convert_to(code_propre, 'UTF8')), 'hex');

  if inv.status is null
     or (inv.status in ('approval_pending', 'approved', 'rejected')
         and inv.requested_by is distinct from moi)
     or inv.status in ('revoked', 'superseded', 'expired') then
    raise exception 'invite invalid';
  end if;
  if inv.status = 'rejected' then
    raise exception 'invite rejected';
  end if;
  if inv.status in ('pending', 'approval_pending') and inv.expires_at <= now() then
    raise exception 'invite expired';
  end if;

  return query select
    case when inv.status = 'approved' then 'accepted' else inv.status end,
    inv.invited_name, inv.role, inv.age,
    inv.expires_at, inv.owner_name, inv.trip_title;
end;
$$;

-- Cœur de la demande d'accès. Le rôle vient de l'invitation, jamais du
-- client. Résultat approval_pending = demande enregistrée, aucun accès
-- au voyage tant que le propriétaire n'a pas approuvé (nomadly_trip_role
-- ne reconnaît que les participants accepted) ; accepted = accès déjà là.
-- Nominatif strict : le prénom saisi doit être celui de l'invitation et,
-- pour un adulte invité par e-mail, le compte doit porter cet e-mail.
-- Toute erreur (invalid, expired, rejected, revoked, name/email mismatch,
-- participant unavailable, âge teen, consentement) ne consomme rien.
create or replace function public.nomadly_demander_acces_interne(
  p_code text,
  p_name text,
  p_age integer default null,
  p_parental_consent boolean default false,
  p_parental_consent_version text default null
)
returns table(
  trip_id uuid, status text, role text,
  participant_client_key text, invited_name text
)
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  moi uuid := auth.uid();
  code_propre text := lower(regexp_replace(coalesce(p_code, ''), '[^a-fA-F0-9]', '', 'g'));
  prenom text := trim(coalesce(p_name, ''));
  voyage public.trips%rowtype;
  inv public.trip_invitations%rowtype;
  v_trip_id uuid;
  existant public.trip_participants%rowtype;
begin
  if moi is null then raise exception 'not authenticated'; end if;
  if prenom = '' then raise exception 'first name required'; end if;
  if code_propre !~ '^[a-f0-9]{32}$' then
    raise exception 'invite invalid';
  end if;

  -- Verrouillage toujours dans le même ordre : voyage puis invitation,
  -- comme création, préparation e-mail et sauvegarde propriétaire.
  select i.trip_id into v_trip_id
  from public.trip_invitations i
  where i.token_hash = encode(sha256(convert_to(code_propre, 'UTF8')), 'hex');
  if v_trip_id is null then
    raise exception 'invite invalid';
  end if;
  select * into voyage from public.trips where id = v_trip_id for update;
  select * into inv from public.trip_invitations
  where token_hash = encode(sha256(convert_to(code_propre, 'UTF8')), 'hex')
  for update;
  if inv.id is null or voyage.id is null then
    raise exception 'invite invalid';
  end if;

  -- Re-soumission par la même personne : réponse idempotente, sans doublon.
  if inv.status = 'approval_pending' and inv.requested_by = moi then
    if inv.expires_at <= now() then
      raise exception 'invite expired';
    else
      return query select voyage.id, 'approval_pending'::text, inv.role,
        inv.participant_client_key, inv.invited_name;
    end if;
    return;
  end if;
  if inv.status = 'approved' and inv.requested_by = moi then
    select * into existant from public.trip_participants tp
    where tp.trip_id = voyage.id and tp.user_id = moi and tp.invite_status = 'accepted';
    if existant.id is not null then
      return query select voyage.id, 'accepted'::text, existant.role,
        existant.client_key, inv.invited_name;
    else
      raise exception 'invite revoked';
    end if;
    return;
  end if;
  if inv.status = 'rejected' and inv.requested_by = moi then
    raise exception 'invite rejected';
  end if;
  if inv.status <> 'pending' then
    raise exception 'invite invalid';
  end if;
  if inv.expires_at <= now() then
    raise exception 'invite expired';
  end if;

  -- Le propriétaire qui ouvre son propre lien ne consomme pas l'invitation.
  if voyage.owner_id = moi then
    return query select voyage.id, 'accepted'::text, 'owner'::text,
      'adult-0'::text, inv.invited_name;
    return;
  end if;

  -- Déjà membre accepté de ce voyage : accès déjà là, code non consommé.
  select * into existant from public.trip_participants tp
  where tp.trip_id = voyage.id and tp.user_id = moi and tp.invite_status = 'accepted';
  if existant.id is not null then
    return query select voyage.id, 'accepted'::text, existant.role,
      existant.client_key, inv.invited_name;
    return;
  end if;

  -- Le participant déclaré a changé depuis l'émission : code mort.
  -- La révocation effective est faite par la réconciliation propriétaire
  -- (liste, sauvegarde, préparation) ; ici on refuse sans rien consommer.
  if not public.nomadly_invitation_coherente(inv.id) then
    raise exception 'invite participant unavailable';
  end if;

  -- Nominatif : prénom de l'invitation et, pour un adulte invité par
  -- e-mail, e-mail du compte doivent correspondre à la personne déclarée.
  if lower(regexp_replace(prenom, '\s+', ' ', 'g'))
     <> lower(regexp_replace(trim(inv.invited_name), '\s+', ' ', 'g')) then
    raise exception 'invite name mismatch';
  end if;
  if inv.role = 'member' and inv.invite_email is not null
     and inv.invite_email is distinct from
       (select lower(email) from auth.users where id = moi) then
    raise exception 'invite email mismatch';
  end if;

  -- Protection enfants inchangée : teen 13-16 ans seulement, consentement
  -- parental explicite version 2026-12-18, aucun e-mail adolescent.
  if inv.role = 'teen' then
    if p_age is null or p_age < 13 or p_age > 16 then
      raise exception 'teen age required';
    end if;
    if coalesce(p_parental_consent, false) is not true
       or p_parental_consent_version is distinct from '2026-12-18' then
      raise exception 'parental consent required';
    end if;
  end if;

  if exists (
    select 1 from public.trip_invitations i
    where i.trip_id = voyage.id and i.requested_by = moi
      and i.status = 'approval_pending' and i.id <> inv.id
  ) then
    raise exception 'invite approval pending';
  end if;

  update public.trip_invitations
  set status = 'approval_pending',
      requested_by = moi,
      requested_name = left(prenom, 30),
      requested_age = case when inv.role = 'teen' then p_age else null end,
      requested_at = now(),
      parental_consent_version = case when inv.role = 'teen'
        then p_parental_consent_version else null end,
      parental_consent_at = case when inv.role = 'teen' then now() else null end,
      updated_at = now()
  where id = inv.id;

  return query select voyage.id, 'approval_pending'::text, inv.role,
    inv.participant_client_key, inv.invited_name;
end;
$$;

create or replace function public.request_nomadly_trip_access(
  p_code text,
  p_name text,
  p_age integer default null,
  p_parental_consent boolean default false,
  p_parental_consent_version text default null
)
returns table(trip_id uuid, status text, role text)
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  return query
  select d.trip_id, d.status, d.role
  from public.nomadly_demander_acces_interne(
    p_code, p_name, p_age, p_parental_consent, p_parental_consent_version
  ) d;
end;
$$;

-- Ancienne jonction générique redirigée : même signature qu'avant pour ne
-- pas casser les anciens clients, mais p_role est ignoré, le rôle vient de
-- l'invitation nominative et le résultat est une demande approval_pending,
-- plus un accès immédiat. status distingue les deux sans ambiguïté.
drop function if exists public.join_nomadly_trip(text, text, text, integer, boolean, text);
create or replace function public.join_nomadly_trip(
  p_code text,
  p_name text,
  p_role text default 'member',
  p_age integer default null,
  p_parental_consent boolean default false,
  p_parental_consent_version text default null
)
returns table(
  trip_id uuid, role text, status text,
  participant_client_key text, invited_name text
)
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  -- p_role volontairement ignoré : rôle imposé par l'invitation.
  return query
  select d.trip_id, d.role, d.status, d.participant_client_key, d.invited_name
  from public.nomadly_demander_acces_interne(
    p_code, p_name, p_age, p_parental_consent, p_parental_consent_version
  ) d;
end;
$$;

-- L'ancienne jonction interne générique est fermée définitivement : même
-- un appel direct ne peut plus transformer trips.share_token en accès.
create or replace function public.join_nomadly_trip_interne(
  p_code text, p_name text, p_role text default 'member', p_age integer default null
)
returns table(trip_id uuid, role text)
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  raise exception 'generic invite closed';
end;
$$;

-- Création générique fermée : sans participant nommé, pas de code.
create or replace function public.create_nomadly_invite(
  p_trip_id uuid, p_days integer default 7
)
returns table(code text, expires_at timestamptz)
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  raise exception 'invite participant required';
end;
$$;

-- Interrupteur d'urgence propriétaire, signature conservée : révoque
-- toutes les invitations actives du voyage et referme le générique.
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
  perform 1 from public.trips where id = p_trip_id for update;
  update public.trip_invitations
  set status = 'revoked', revoked_at = now(),
      revoke_reason = 'owner_disabled_all', updated_at = now()
  where trip_id = p_trip_id and status in ('pending', 'approval_pending');
  update public.trips
  set share_enabled = false, share_expires_at = null, share_rotated_at = now(),
      share_token = encode(sha256(convert_to(encode(gen_random_bytes(16), 'hex'), 'UTF8')), 'hex')
  where id = p_trip_id;
end;
$$;

-- Liste propriétaire : demandes à approuver d'abord, puis codes actifs,
-- puis historique récent. requested_email seulement pour un adulte member
-- (aide le propriétaire à vérifier qui demande) ; jamais pour un teen.
-- La lecture réconcilie d'abord : expirées et incohérentes sont fermées.
create or replace function public.list_nomadly_trip_invitations(p_trip_id uuid)
returns table(
  id uuid, invitation_id uuid, trip_id uuid,
  participant_client_key text, invited_name text,
  role text, age integer, invited_age integer,
  invite_email text, invited_email text, status text,
  expires_at timestamptz, created_at timestamptz,
  requested_name text, requested_age integer, requested_email text,
  requested_at timestamptz, parental_consent_version text,
  parental_consent_at timestamptz, decided_at timestamptz,
  revoked_at timestamptz
)
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if auth.uid() is null or not public.nomadly_is_trip_owner(p_trip_id) then
    raise exception 'not trip owner';
  end if;
  perform 1 from public.trips t where t.id = p_trip_id for update;
  perform public.nomadly_reconcilier_invitations(p_trip_id);
  return query
  select i.id, i.id, i.trip_id, i.participant_client_key, i.invited_name,
    i.role, i.age, i.age, i.invite_email, i.invite_email,
    i.status, i.expires_at, i.created_at,
    i.requested_name, i.requested_age,
    case when i.role = 'member' then lower(u.email) else null end,
    i.requested_at, i.parental_consent_version, i.parental_consent_at,
    i.decided_at, i.revoked_at
  from public.trip_invitations i
  left join auth.users u on u.id = i.requested_by
  where i.trip_id = p_trip_id
  order by case i.status
      when 'approval_pending' then 0
      when 'pending' then 1
      when 'approved' then 2
      else 3
    end,
    i.created_at desc
  limit 100;
end;
$$;

-- Approbation propriétaire : seul moment où l'accès s'ouvre. La ligne
-- participant déclarée de la clé client devient le compte accepté, au
-- prénom et au rôle de l'invitation ; le snapshot suit pour que la
-- prochaine sauvegarde ne réécrive ni prénom ni âge teen. Ré-approuver
-- une invitation déjà approuvée renvoie approved sans rien changer.
-- Expirée, devenue incohérente ou demandeur déjà membre : erreur
-- explicite, aucun accès, la réconciliation fermera l'invitation.
create or replace function public.approve_nomadly_invite(p_invitation_id uuid)
returns table(
  invitation_id uuid, trip_id uuid, participant_client_key text,
  invited_name text, role text, status text
)
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  moi uuid := auth.uid();
  v_trip_id uuid;
  voyage public.trips%rowtype;
  inv public.trip_invitations%rowtype;
  idx integer;
  etat jsonb;
  assistant jsonb;
  prenoms jsonb;
  ages jsonb;
begin
  if moi is null then raise exception 'not authenticated'; end if;
  select i.trip_id into v_trip_id
  from public.trip_invitations i where i.id = p_invitation_id;
  if v_trip_id is null then raise exception 'invitation not found'; end if;
  select * into voyage from public.trips where id = v_trip_id for update;
  if voyage.owner_id is distinct from moi then
    raise exception 'not trip owner';
  end if;
  select * into inv from public.trip_invitations
  where id = p_invitation_id for update;

  if inv.status <> 'approval_pending' then
    return query select inv.id, inv.trip_id, inv.participant_client_key,
      inv.invited_name, inv.role, inv.status;
    return;
  end if;
  if inv.expires_at <= now() then
    raise exception 'invite expired';
  end if;
  if inv.requested_by is null or inv.requested_by = moi then
    raise exception 'invitation request invalid';
  end if;
  if inv.role = 'teen' and (
    inv.requested_age is null or inv.requested_age < 13 or inv.requested_age > 16
    or inv.parental_consent_version is distinct from '2026-12-18'
    or inv.parental_consent_at is null
  ) then
    raise exception 'parental consent required';
  end if;
  if not public.nomadly_invitation_coherente(inv.id) then
    raise exception 'invite participant unavailable';
  end if;
  if exists (
    select 1 from public.trip_participants tp
    where tp.trip_id = voyage.id and tp.user_id = inv.requested_by
      and tp.invite_status = 'accepted'
  ) then
    raise exception 'invite invalid';
  end if;

  -- Retour d'une personne précédemment révoquée ou partie : son ancienne
  -- ligne révoquée ne doit pas bloquer l'unicité (trip_id, user_id).
  delete from public.trip_participants tp
  where tp.trip_id = voyage.id and tp.user_id = inv.requested_by
    and tp.invite_status = 'revoked';

  update public.trip_participants tp
  set user_id = inv.requested_by,
      name = inv.invited_name,
      role = inv.role,
      age = case when inv.role = 'teen' then inv.requested_age else null end,
      setup = case when inv.role = 'teen' then 'supervised' else 'member' end,
      invite_status = 'accepted',
      joined_at = now(),
      revoked_at = null,
      invited_by = moi,
      invite_email = case when inv.role = 'member'
        then (select lower(email) from auth.users where id = inv.requested_by)
        else null end,
      parental_consent_version = case when inv.role = 'teen'
        then inv.parental_consent_version else null end,
      parental_consent_at = case when inv.role = 'teen'
        then inv.parental_consent_at else null end
  where tp.trip_id = voyage.id
    and tp.client_key = inv.participant_client_key
    and tp.user_id is null
    and coalesce(tp.invite_status, 'declared') in ('declared', 'pending');
  if not found then
    raise exception 'invite participant unavailable';
  end if;

  -- Snapshot aligné sur la place approuvée, sans jamais y remettre
  -- d'e-mail adulte. Snapshot illisible : la ligne participant fait foi.
  idx := (substring(inv.participant_client_key from '[0-9]+$'))::integer;
  etat := coalesce(voyage.client_state, '{}'::jsonb);
  if jsonb_typeof(etat) = 'object' and jsonb_typeof(etat -> 'assistant') = 'object' then
    assistant := etat -> 'assistant';
    if inv.role = 'member' then
      prenoms := coalesce(assistant -> 'prenomsAdultes', '[]'::jsonb);
      if jsonb_typeof(prenoms) <> 'array' then prenoms := '[]'::jsonb; end if;
      while jsonb_array_length(prenoms) <= idx loop
        prenoms := prenoms || '""'::jsonb;
      end loop;
      prenoms := jsonb_set(prenoms, array[idx::text], to_jsonb(inv.invited_name));
      assistant := jsonb_set(assistant, '{prenomsAdultes}', prenoms, true);
      assistant := jsonb_set(assistant, '{adultes}',
        to_jsonb(greatest(case when assistant ->> 'adultes' ~ '^[0-9]+$'
          then (assistant ->> 'adultes')::integer else 1 end, idx + 1)), true);
    else
      prenoms := coalesce(assistant -> 'prenomsEnfants', '[]'::jsonb);
      if jsonb_typeof(prenoms) <> 'array' then prenoms := '[]'::jsonb; end if;
      ages := coalesce(assistant -> 'agesEnfants', '[]'::jsonb);
      if jsonb_typeof(ages) <> 'array' then ages := '[]'::jsonb; end if;
      while jsonb_array_length(prenoms) <= idx loop
        prenoms := prenoms || '""'::jsonb;
      end loop;
      while jsonb_array_length(ages) <= idx loop
        ages := ages || '6'::jsonb;
      end loop;
      prenoms := jsonb_set(prenoms, array[idx::text], to_jsonb(inv.invited_name));
      ages := jsonb_set(ages, array[idx::text], to_jsonb(inv.requested_age));
      assistant := jsonb_set(assistant, '{prenomsEnfants}', prenoms, true);
      assistant := jsonb_set(assistant, '{agesEnfants}', ages, true);
      assistant := jsonb_set(assistant, '{enfants}',
        to_jsonb(greatest(case when assistant ->> 'enfants' ~ '^[0-9]+$'
          then (assistant ->> 'enfants')::integer else 0 end, idx + 1)), true);
    end if;
    assistant := jsonb_set(assistant, '{emailsAdultes}', '[]'::jsonb, true);
    etat := jsonb_set(etat, '{assistant}', assistant, true);
    update public.trips
    set client_state = etat, updated_at = now()
    where id = voyage.id;
  else
    update public.trips set updated_at = now() where id = voyage.id;
  end if;

  update public.trip_invitations
  set status = 'approved', decided_by = moi, decided_at = now(),
      updated_at = now()
  where id = inv.id;

  return query select inv.id, inv.trip_id, inv.participant_client_key,
    inv.invited_name, inv.role, 'approved'::text;
end;
$$;

-- Rejet propriétaire d'une demande en attente : le code meurt, la place
-- déclarée reste, le propriétaire pourra créer une nouvelle invitation.
create or replace function public.reject_nomadly_invite(p_invitation_id uuid)
returns table(
  invitation_id uuid, trip_id uuid, participant_client_key text,
  invited_name text, role text, status text
)
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  moi uuid := auth.uid();
  v_trip_id uuid;
  voyage public.trips%rowtype;
  inv public.trip_invitations%rowtype;
begin
  if moi is null then raise exception 'not authenticated'; end if;
  select i.trip_id into v_trip_id
  from public.trip_invitations i where i.id = p_invitation_id;
  if v_trip_id is null then raise exception 'invitation not found'; end if;
  select * into voyage from public.trips where id = v_trip_id for update;
  if voyage.owner_id is distinct from moi then
    raise exception 'not trip owner';
  end if;
  select * into inv from public.trip_invitations
  where id = p_invitation_id for update;

  if inv.status = 'pending' then
    raise exception 'invitation not approval pending';
  end if;
  if inv.status = 'approval_pending' then
    update public.trip_invitations
    set status = 'rejected', decided_by = moi, decided_at = now(),
        updated_at = now()
    where id = inv.id;
    inv.status := 'rejected';
  end if;
  return query select inv.id, inv.trip_id, inv.participant_client_key,
    inv.invited_name, inv.role, inv.status;
end;
$$;

-- Révocation propriétaire d'un code actif, avant ou après la demande.
-- Ne touche pas un accès déjà approuvé : pour cela, revoke_nomadly_member.
create or replace function public.revoke_nomadly_invite(p_invitation_id uuid)
returns table(
  invitation_id uuid, trip_id uuid, participant_client_key text,
  invited_name text, role text, status text
)
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  moi uuid := auth.uid();
  v_trip_id uuid;
  voyage public.trips%rowtype;
  inv public.trip_invitations%rowtype;
begin
  if moi is null then raise exception 'not authenticated'; end if;
  select i.trip_id into v_trip_id
  from public.trip_invitations i where i.id = p_invitation_id;
  if v_trip_id is null then raise exception 'invitation not found'; end if;
  select * into voyage from public.trips where id = v_trip_id for update;
  if voyage.owner_id is distinct from moi then
    raise exception 'not trip owner';
  end if;
  select * into inv from public.trip_invitations
  where id = p_invitation_id for update;

  if inv.status in ('pending', 'approval_pending') then
    update public.trip_invitations
    set status = 'revoked', revoked_at = now(),
        revoke_reason = 'owner_revoked',
        decided_by = moi, decided_at = now(), updated_at = now()
    where id = inv.id;
    inv.status := 'revoked';
  end if;
  return query select inv.id, inv.trip_id, inv.participant_client_key,
    inv.invited_name, inv.role, inv.status;
end;
$$;

-- Préparation d'envoi e-mail, service_role seulement, signature inchangée.
-- Changement central : plus de code global. Chaque destinataire reçoit
-- son propre code nominatif (recipients[].code / expires_at /
-- invitation_id) ; envoyer ou renvoyer à B ne remplace que le code de B,
-- le lien déjà reçu par A reste valable. code et expires_at globaux : null.
-- Anti-doublon journal inchangé : sent bloqué sans renvoi explicite,
-- renvoi sent après 10 minutes, sending frais bloqué, sending de plus de
-- 15 minutes récupérable, plafond 10 tentatives par 24 heures.
-- Adultes member déclarés seulement : aucun e-mail teen, jamais.
create or replace function public.prepare_nomadly_invite_emails(
  p_trip_id uuid,
  p_owner_id uuid,
  p_client_keys text[] default null,
  p_resend boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  voyage public.trips%rowtype;
  owner_email text;
  sender_name text;
  recipients jsonb := '[]'::jsonb;
  recipients_final jsonb := '[]'::jsonb;
  skipped jsonb := '[]'::jsonb;
  r jsonb;
  cree record;
begin
  if p_trip_id is null or p_owner_id is null then
    raise exception 'invalid invite request';
  end if;
  if p_client_keys is not null and (
    array_length(p_client_keys, 1) > 20
    or exists (
      select 1 from unnest(p_client_keys) as k
      where k !~ '^adult-[0-9]+$'
    )
  ) then
    raise exception 'invalid invite recipients';
  end if;

  select * into voyage
  from public.trips
  where id = p_trip_id
  for update;
  if voyage.id is null or voyage.owner_id <> p_owner_id then
    raise exception 'not trip owner';
  end if;

  -- E-mail, prénom, âge ou place changés depuis l'émission : l'ancien
  -- code nominatif meurt avant tout nouvel envoi, même sans envoi.
  perform public.nomadly_reconcilier_invitations(p_trip_id);

  select lower(email) into owner_email from auth.users where id = p_owner_id;
  select coalesce(
      nullif(trim(pr.first_name), ''),
      nullif(trim(p.name), ''),
      'Un voyageur Nomadly'
    )
  into sender_name
  from public.trip_participants p
  left join public.profiles pr on pr.id = p_owner_id
  where p.trip_id = p_trip_id and p.client_key = 'adult-0'
  limit 1;
  sender_name := coalesce(sender_name, 'Un voyageur Nomadly');

  -- Crée ou synchronise le journal des adultes déclarés éligibles.
  -- Si l'adresse change, l'ancien statut sent ne bloque pas la nouvelle.
  insert into public.trip_invite_emails (
    trip_id, participant_client_key, recipient_email, recipient_name
  )
  select p_trip_id, p.client_key, lower(trim(p.invite_email)), left(trim(p.name), 60)
  from public.trip_participants p
  where p.trip_id = p_trip_id
    and p.role = 'member'
    and coalesce(p.invite_status, 'declared') in ('declared', 'pending')
    and p.user_id is null
    and p.client_key ~ '^adult-[0-9]+$'
    and lower(trim(coalesce(p.invite_email, ''))) ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'
    and lower(trim(p.invite_email)) is distinct from owner_email
    and (p_client_keys is null or p.client_key = any(p_client_keys))
  on conflict (trip_id, participant_client_key) do update
  set recipient_name = excluded.recipient_name,
      recipient_email = excluded.recipient_email,
      status = case
        when public.trip_invite_emails.recipient_email <> excluded.recipient_email
          then 'pending'
        else public.trip_invite_emails.status
      end,
      provider_message_id = case
        when public.trip_invite_emails.recipient_email <> excluded.recipient_email
          then null
        else public.trip_invite_emails.provider_message_id
      end,
      error_code = case
        when public.trip_invite_emails.recipient_email <> excluded.recipient_email
          then null
        else public.trip_invite_emails.error_code
      end,
      last_sent_at = case
        when public.trip_invite_emails.recipient_email <> excluded.recipient_email
          then null
        else public.trip_invite_emails.last_sent_at
      end,
      updated_at = now();

  -- Une seule réservation par adresse, même si deux lignes déclarées la portent.
  with eligibles as (
    select distinct on (lower(j.recipient_email))
      j.id, j.participant_client_key, j.recipient_email, j.recipient_name,
      j.status, j.attempts, j.last_attempt_at, j.last_sent_at,
      (trim(p.name) ~* '^(parent|voyageur|enfant) [0-9]+$'
        or nullif(trim(p.name), '') is null) as prenom_placeholder,
      exists (
        select 1 from public.trip_invitations i
        where i.trip_id = j.trip_id
          and i.participant_client_key = j.participant_client_key
          and i.status = 'approval_pending'
          and i.expires_at > now()
      ) as demande_en_attente
    from public.trip_invite_emails j
    join public.trip_participants p
      on p.trip_id = j.trip_id and p.client_key = j.participant_client_key
    where j.trip_id = p_trip_id
      and p.role = 'member'
      and coalesce(p.invite_status, 'declared') in ('declared', 'pending')
      and p.user_id is null
      and lower(trim(coalesce(p.invite_email, ''))) = j.recipient_email
      and (p_client_keys is null or j.participant_client_key = any(p_client_keys))
    order by lower(j.recipient_email), j.participant_client_key
  ), decisions as (
    select e.*,
      case
        when e.prenom_placeholder then 'first_name_required'
        when e.demande_en_attente then 'approval_pending'
        when e.status = 'sending' and e.last_attempt_at > now() - interval '15 minutes'
          then 'in_progress'
        when e.attempts >= 10 and e.last_attempt_at > now() - interval '24 hours'
          then 'rate_limited'
        when e.status = 'sent' and not coalesce(p_resend, false)
          then 'already_sent'
        when e.status = 'sent' and e.last_sent_at > now() - interval '10 minutes'
          then 'cooldown'
        when e.status = 'failed' and e.last_attempt_at > now() - interval '1 minute'
          then 'cooldown'
        else null
      end as skip_reason
    from eligibles e
  )
  select
    coalesce(jsonb_agg(jsonb_build_object(
      'journal_id', id,
      'participant_client_key', participant_client_key,
      'email', recipient_email,
      'name', recipient_name,
      'attempt', case when last_attempt_at <= now() - interval '24 hours' then 1 else attempts + 1 end
    ) order by participant_client_key) filter (where skip_reason is null), '[]'::jsonb),
    coalesce(jsonb_agg(jsonb_build_object(
      'participant_client_key', participant_client_key,
      'email', recipient_email,
      'name', recipient_name,
      'status', status,
      'reason', skip_reason
    ) order by participant_client_key) filter (where skip_reason is not null), '[]'::jsonb)
  into recipients, skipped
  from decisions;

  if jsonb_array_length(recipients) = 0 then
    -- Clic anti-doublon : aucun code créé, aucun code existant invalidé.
    return jsonb_build_object(
      'code', null,
      'expires_at', null,
      'sender_name', sender_name,
      'sender_email', owner_email,
      'trip', jsonb_build_object(
        'id', voyage.id, 'title', voyage.title, 'destination', voyage.destination,
        'start_date', voyage.start_date, 'end_date', voyage.end_date
      ),
      'recipients', recipients,
      'skipped', skipped
    );
  end if;

  -- Un code nominatif frais par destinataire réservé. La création interne
  -- remplace seulement l'ancien code pending du même participant : le
  -- renvoi à B laisse le code de A intact, et inversement.
  for r in select value from jsonb_array_elements(recipients)
  loop
    select * into cree
    from public.nomadly_creer_invitation_interne(
      p_trip_id, r ->> 'participant_client_key', p_owner_id, 7, false
    );

    recipients_final := recipients_final || (r || jsonb_build_object(
      'invitation_id', cree.invitation_id,
      'code', cree.code,
      'expires_at', cree.expires_at,
      'role', cree.role,
      'invited_name', cree.invited_name
    ));

    update public.trip_invite_emails j
    set status = 'sending',
        attempts = case
          when j.last_attempt_at <= now() - interval '24 hours' then 1
          else j.attempts + 1
        end,
        last_attempt_at = now(),
        invite_expires_at = cree.expires_at,
        provider_message_id = null,
        error_code = null,
        updated_at = now()
    where j.id = (r ->> 'journal_id')::uuid;
  end loop;
  recipients := recipients_final;

  -- Défense en profondeur : le générique reste fermé, sans rotation qui
  -- pourrait surprendre un autre parcours.
  update public.trips
  set share_enabled = false, share_expires_at = null
  where id = p_trip_id and share_enabled;

  return jsonb_build_object(
    'code', null,
    'expires_at', null,
    'sender_name', sender_name,
    'sender_email', owner_email,
    'trip', jsonb_build_object(
      'id', voyage.id, 'title', voyage.title, 'destination', voyage.destination,
      'start_date', voyage.start_date, 'end_date', voyage.end_date
    ),
    'recipients', recipients,
    'skipped', skipped
  );
end;
$$;

-- Sauvegarde : le wrapper protection enfants existant est conservé tel
-- quel sous un nom interne, puis enveloppé. Après une sauvegarde du
-- propriétaire seulement, les invitations devenues incohérentes avec les
-- participants déclarés réécrits par la sauvegarde interne (suppression
-- puis réinsertion par client_key) sont révoquées ou expirées. Une
-- sauvegarde member/teen, possiblement sur snapshot ancien, ne révoque
-- rien : la cohérence sera revérifiée à la demande et à l'approbation.
do $$
declare
  fonction_save regprocedure := to_regprocedure(
    'public.save_nomadly_trip(uuid,text,text,date,date,text,text,text,jsonb,jsonb,jsonb,jsonb,timestamptz)'
  );
  definition text;
begin
  -- Ne jamais comparer pg_get_function_identity_arguments à une chaîne
  -- écrite avec l'alias timestamptz : PostgreSQL la canonicalise en
  -- « timestamp with time zone », ce qui faisait croire à tort que la
  -- fonction était absente. to_regprocedure résout l'alias et ne retient
  -- que la signature exacte, noms et valeurs par défaut des arguments
  -- indifférents.
  if fonction_save is not null then
    definition := pg_get_functiondef(fonction_save);
  end if;

  if definition is null then
    raise exception 'save_nomadly_trip missing: apply protection enfants first';
  elsif definition like '%save_nomadly_trip_interne%'
        and definition not like '%nomadly_reconcilier_invitations%' then
    if to_regprocedure(
      'public.save_nomadly_trip_protection_enfants(uuid,text,text,date,date,text,text,text,jsonb,jsonb,jsonb,jsonb,timestamptz)'
    ) is not null then
      raise exception 'save_nomadly_trip_protection_enfants already exists';
    end if;
    alter function public.save_nomadly_trip(
      uuid, text, text, date, date, text, text, text,
      jsonb, jsonb, jsonb, jsonb, timestamptz
    ) rename to save_nomadly_trip_protection_enfants;
  elsif definition like '%nomadly_reconcilier_invitations%' then
    -- Migration déjà appliquée : le wrapper ci-dessous est recréé à
    -- l'identique, aucun second renommage.
    null;
  else
    raise exception 'unexpected save_nomadly_trip definition: review before applying';
  end if;
end $$;

revoke execute on function public.save_nomadly_trip_protection_enfants(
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
  voyage uuid;
begin
  voyage := public.save_nomadly_trip_protection_enfants(
    p_trip_id, p_title, p_destination, p_start_date, p_end_date,
    p_transport, p_mode, p_profile, p_state,
    p_packing_items, p_trip_expenses, p_trip_participants,
    p_expected_updated_at
  );
  if p_trip_id is not null and public.nomadly_is_trip_owner(voyage) then
    perform public.nomadly_reconcilier_invitations(voyage);
  end if;
  return voyage;
end;
$$;

-- Droits : internes fermées à tout compte connecté, RPC nominatives aux
-- comptes connectés (contrôles propriétaire/demandeur dans chaque fonction),
-- préparation e-mail au service_role seulement, comme avant.
revoke execute on function public.nomadly_participant_invitable(uuid, text)
  from public, anon, authenticated;
revoke execute on function public.nomadly_invitation_coherente(uuid)
  from public, anon, authenticated;
revoke execute on function public.nomadly_reconcilier_invitations(uuid)
  from public, anon, authenticated;
revoke execute on function public.nomadly_creer_invitation_interne(uuid, text, uuid, integer, boolean)
  from public, anon, authenticated;
revoke execute on function public.nomadly_demander_acces_interne(text, text, integer, boolean, text)
  from public, anon, authenticated;
revoke execute on function public.join_nomadly_trip_interne(text, text, text, integer)
  from public, anon, authenticated;

revoke execute on function public.create_nomadly_participant_invite(uuid, text, integer)
  from public, anon;
revoke execute on function public.preview_nomadly_invite(text)
  from public, anon;
revoke execute on function public.request_nomadly_trip_access(text, text, integer, boolean, text)
  from public, anon;
revoke execute on function public.join_nomadly_trip(text, text, text, integer, boolean, text)
  from public, anon;
revoke execute on function public.create_nomadly_invite(uuid, integer)
  from public, anon;
revoke execute on function public.disable_nomadly_invite(uuid)
  from public, anon;
revoke execute on function public.list_nomadly_trip_invitations(uuid)
  from public, anon;
revoke execute on function public.approve_nomadly_invite(uuid)
  from public, anon;
revoke execute on function public.reject_nomadly_invite(uuid)
  from public, anon;
revoke execute on function public.revoke_nomadly_invite(uuid)
  from public, anon;
revoke execute on function public.save_nomadly_trip(
  uuid, text, text, date, date, text, text, text, jsonb, jsonb, jsonb, jsonb, timestamptz
) from public, anon;
revoke execute on function public.prepare_nomadly_invite_emails(uuid, uuid, text[], boolean)
  from public, anon, authenticated;

grant execute on function public.create_nomadly_participant_invite(uuid, text, integer)
  to authenticated;
grant execute on function public.preview_nomadly_invite(text)
  to authenticated;
grant execute on function public.request_nomadly_trip_access(text, text, integer, boolean, text)
  to authenticated;
grant execute on function public.join_nomadly_trip(text, text, text, integer, boolean, text)
  to authenticated;
grant execute on function public.create_nomadly_invite(uuid, integer)
  to authenticated;
grant execute on function public.disable_nomadly_invite(uuid)
  to authenticated;
grant execute on function public.list_nomadly_trip_invitations(uuid)
  to authenticated;
grant execute on function public.approve_nomadly_invite(uuid)
  to authenticated;
grant execute on function public.reject_nomadly_invite(uuid)
  to authenticated;
grant execute on function public.revoke_nomadly_invite(uuid)
  to authenticated;
grant execute on function public.save_nomadly_trip(
  uuid, text, text, date, date, text, text, text, jsonb, jsonb, jsonb, jsonb, timestamptz
) to authenticated;
grant execute on function public.prepare_nomadly_invite_emails(uuid, uuid, text[], boolean)
  to service_role;

commit;

-- =====================================================================
-- Tests négatifs à jouer après application, sur un voyage de test, avec
-- trois comptes : propriétaire, adulte A (adult-1), adulte B (adult-2),
-- plus un adolescent déclaré child-0 âgé de 14 ans. Aucun de ces appels
-- ne doit ouvrir d'accès avant approve_nomadly_invite du propriétaire.
-- Simulation d'un compte en SQL : set local role authenticated;
-- select set_config('request.jwt.claim.sub', '<uuid-compte>', true);
--
-- 1. Ancien lien générique : request_nomadly_trip_access('<ancien code>',
--    'A', null, false, null) -> erreur 'invite invalid', aucun accès.
--    create_nomadly_invite('<trip>', 7) -> erreur 'invite participant required'.
--    join_nomadly_trip_interne(...) -> erreur 'generic invite closed'
--    et de toute façon non exécutable par authenticated.
-- 2. Non-propriétaire : create_nomadly_participant_invite, list, approve,
--    reject, revoke et disable par A -> erreur 'not trip owner'.
-- 3. Places non invitables : adult-0, child-0 âgé de 9 ans, prénom
--    « Parent 2 », participant déjà accepted
--    -> erreur 'invite participant unavailable'.
--    p_days = 30 -> expires_at borné à 7 jours, jamais plus.
-- 4. Rôle imposé : code teen child-0 soumis via join_nomadly_trip avec
--    p_role 'member', âge 14, consentement version 2026-12-18
--    -> status 'approval_pending', role 'teen', aucun accès au voyage
--    (list_nomadly_trips du demandeur ne contient pas le voyage).
-- 5. Teen sans consentement, version différente, âge 12 ou 17
--    -> erreurs 'parental consent required' / 'teen age required',
--    invitation toujours pending, aucun e-mail teen nulle part.
-- 6. Code A utilisé par B : prénom B différent -> 'invite name mismatch' ;
--    prénom A mais compte e-mail B -> 'invite email mismatch' ; rien
--    n'est consommé. Après rejet propriétaire, re-soumission même code
--    par le demandeur -> 'invite rejected' ; par un tiers -> 'invite invalid'.
-- 7. Deux demandes même compte même voyage (codes A et B)
--    -> seconde erreur 'invite approval pending'.
-- 8. Renvoi e-mail B seulement (prepare p_client_keys array['adult-2'],
--    p_resend true après cooldown) : recipients[0].code nouveau pour B,
--    code global null, l'ancien code de A demande toujours avec succès,
--    l'ancien code de B -> erreur 'invite invalid'. Renvoi sans p_resend
--    -> skipped already_sent, aucun code invalidé.
-- 9. Demande en attente puis renvoi e-mail même participant
--    -> skipped reason 'approval_pending', demande intacte.
-- 10. Sauvegarde propriétaire renommant adult-1, changeant son e-mail,
--     retirant adult-2 ou changeant l'âge child-0 : invitations actives
--     concernées 'revoked' reason participant_changed ; sauvegarde
--     propriétaire sans changement d'identité : codes toujours valables
--     malgré suppression/réinsertion des participants déclarés.
-- 11. Expiration : expires_at dépassé (voyage de test) -> preview,
--     request et approve en erreur 'invite expired', aucun accès.
-- 12. Approbation puis sauvegarde propriétaire : participant accepted
--     conservé, prénom et âge teen du snapshot inchangés, consentement
--     2026-12-18 visible par propriétaire et adolescent concerné seuls.
-- 13. Lecture directe : select sur trip_invitations par authenticated
--     -> permission refusée ; token_hash jamais retourné par une RPC.
-- =====================================================================
