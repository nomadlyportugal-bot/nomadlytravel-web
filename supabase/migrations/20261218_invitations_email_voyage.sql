-- Invitations e-mail Nomadly, adultes seulement.
-- À appliquer après lot C partage réel + e-mails adultes.
-- Le journal ne contient aucun code d'invitation. Le code frais est généré
-- dans prepare_nomadly_invite_emails, seul son hash est stocké dans trips.
-- Aucun e-mail enfant : seuls les participants role='member', déclarés,
-- non reliés et avec invite_email peuvent être réservés pour envoi.

begin;

create table if not exists public.trip_invite_emails (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  participant_client_key text not null
    check (participant_client_key ~ '^adult-[0-9]+$'),
  recipient_email text not null
    check (
      length(recipient_email) <= 120
      and recipient_email = lower(trim(recipient_email))
      and recipient_email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'
    ),
  recipient_name text,
  status text not null default 'pending'
    check (status in ('pending', 'sending', 'sent', 'failed')),
  provider_message_id text,
  error_code text,
  attempts integer not null default 0 check (attempts >= 0),
  last_attempt_at timestamptz,
  last_sent_at timestamptz,
  invite_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (trip_id, participant_client_key)
);

create index if not exists trip_invite_emails_trip_status_idx
  on public.trip_invite_emails (trip_id, status, updated_at desc);
create index if not exists trip_invite_emails_email_idx
  on public.trip_invite_emails (trip_id, lower(recipient_email));

alter table public.trip_invite_emails enable row level security;
revoke all on public.trip_invite_emails from public, anon, authenticated;
-- Aucune policy directe : lecture propriétaire par RPC ci-dessous,
-- écriture uniquement par les fonctions service_role ci-dessous.

create or replace function public.list_nomadly_invite_email_status(p_trip_id uuid)
returns table(
  participant_client_key text,
  recipient_email text,
  status text,
  attempts integer,
  last_attempt_at timestamptz,
  last_sent_at timestamptz,
  invite_expires_at timestamptz,
  error_code text
)
language plpgsql
stable
security definer
set search_path = public, extensions
as $$
begin
  if auth.uid() is null or not public.nomadly_is_trip_owner(p_trip_id) then
    raise exception 'not trip owner';
  end if;
  return query
  select j.participant_client_key, j.recipient_email, j.status, j.attempts,
    j.last_attempt_at, j.last_sent_at, j.invite_expires_at, j.error_code
  from public.trip_invite_emails j
  join public.trip_participants p
    on p.trip_id = j.trip_id and p.client_key = j.participant_client_key
  where j.trip_id = p_trip_id
    and p.role = 'member'
    and coalesce(p.invite_status, 'declared') in ('declared', 'pending')
    and p.user_id is null
    and lower(trim(coalesce(p.invite_email, ''))) = j.recipient_email
  order by j.participant_client_key;
end;
$$;

revoke execute on function public.list_nomadly_invite_email_status(uuid) from public, anon;
grant execute on function public.list_nomadly_invite_email_status(uuid) to authenticated;

-- Réservation atomique des envois. Appelée uniquement par l'Edge Function
-- avec la clé service_role, après vérification JWT du propriétaire.
-- Anti-doublon : sent bloqué sans renvoi explicite, renvoi sent seulement
-- après 10 minutes, sending frais bloqué, sending de plus de 15 minutes
-- récupérable, plafond 10 tentatives par 24 heures et par destinataire.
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
  nouveau_code text;
  expiration timestamptz;
  recipients jsonb := '[]'::jsonb;
  skipped jsonb := '[]'::jsonb;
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
      j.status, j.attempts, j.last_attempt_at, j.last_sent_at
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
    return jsonb_build_object(
      'code', null,
      'expires_at', voyage.share_expires_at,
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

  -- Nouveau code seulement si au moins un e-mail part : un clic anti-doublon
  -- ne doit jamais invalider le lien déjà reçu par les autres.
  nouveau_code := encode(gen_random_bytes(16), 'hex');
  expiration := now() + interval '7 days';
  update public.trips
  set share_token = encode(sha256(convert_to(nouveau_code, 'UTF8')), 'hex'),
      share_enabled = true,
      share_expires_at = expiration,
      share_rotated_at = now()
  where id = p_trip_id;

  update public.trip_invite_emails j
  set status = 'sending',
      attempts = case
        when j.last_attempt_at <= now() - interval '24 hours' then 1
        else j.attempts + 1
      end,
      last_attempt_at = now(),
      invite_expires_at = expiration,
      provider_message_id = null,
      error_code = null,
      updated_at = now()
  where j.id in (
    select (r ->> 'journal_id')::uuid
    from jsonb_array_elements(recipients) as r
  );

  return jsonb_build_object(
    'code', nouveau_code,
    'expires_at', expiration,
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

create or replace function public.complete_nomadly_invite_email(
  p_journal_id uuid,
  p_status text,
  p_provider_message_id text default null,
  p_error_code text default null
)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if p_status not in ('sent', 'failed') then
    raise exception 'invalid invite email status';
  end if;
  update public.trip_invite_emails
  set status = p_status,
      provider_message_id = case
        when p_status = 'sent' then left(nullif(trim(p_provider_message_id), ''), 160)
        else null
      end,
      error_code = case
        when p_status = 'failed'
          then left(regexp_replace(coalesce(p_error_code, 'send_failed'), '[^a-z0-9_:-]', '_', 'gi'), 80)
        else null
      end,
      last_sent_at = case when p_status = 'sent' then now() else last_sent_at end,
      updated_at = now()
  where id = p_journal_id and status = 'sending';
  if not found then
    raise exception 'invite email not sending';
  end if;
end;
$$;

revoke execute on function public.prepare_nomadly_invite_emails(uuid, uuid, text[], boolean)
  from public, anon, authenticated;
revoke execute on function public.complete_nomadly_invite_email(uuid, text, text, text)
  from public, anon, authenticated;
grant execute on function public.prepare_nomadly_invite_emails(uuid, uuid, text[], boolean)
  to service_role;
grant execute on function public.complete_nomadly_invite_email(uuid, text, text, text)
  to service_role;

commit;
