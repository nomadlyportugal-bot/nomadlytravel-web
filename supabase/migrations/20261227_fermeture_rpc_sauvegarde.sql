-- Fermeture RPC sauvegarde Nomadly, 27 décembre 2026.
-- À appliquer APRÈS lot C partage réel, e-mails adultes, invitations
-- e-mail, protection enfants et lot confiance invitations (26 déc.).
--
-- Constats audit 26 déc. fermés ici, côté serveur uniquement :
-- 1. Le filtre coordonnées des propositions enfant lisait le champ
--    « label », qui n'existe pas : le vrai champ est « objet ». Une
--    proposition contenant e-mail, URL ou téléphone passait donc.
-- 2. Une sauvegarde member/teen pouvait renommer les participants
--    acceptés (propriétaire compris) et changer leurs âges via le
--    payload participants.
-- 3. Une sauvegarde member/teen supprimait puis réinsérait les
--    participants déclarés depuis son payload : ajout, retrait,
--    renommage d'adultes déclarés et d'enfants possibles, donc
--    contournement des invitations nominatives et de l'identité enfant.
-- 4. La composition du snapshot (profil, adultes, enfants, âges,
--    bébés, prénoms adultes/enfants, animal) et l'identité explorateur
--    de premier niveau (prenom, ageEnfant, explorateur, objetsEnfant)
--    n'étaient pas figées pour les non-propriétaires : un membre
--    pouvait valider de fait un objet enfant en l'écrivant directement
--    dans objetsEnfant.
--
-- Règle après migration : seul le propriétaire contrôle participants,
-- composition, identité enfant et décision sur les propositions.
-- Member/teen gardent liste, coches, attributions, budget, dépenses,
-- étapes, carnet, rappels, objets trouvés et propositions nouvelles
-- forcées « attente ». Aucun changement client nécessaire : le client
-- actuel envoie le même payload, le serveur remplace ce qui ne lui
-- appartient pas. Ordre de déploiement : migration d'abord, client
-- inchangé ensuite (aucune publication client requise pour ce lot).

begin;

do $$
declare
  fonction_save regprocedure := to_regprocedure(
    'public.save_nomadly_trip(uuid,text,text,date,date,text,text,text,jsonb,jsonb,jsonb,jsonb,timestamptz)'
  );
  definition text;
begin
  -- Gardes par résolution de signature uniquement : jamais de
  -- comparaison de signature en texte (alias de types canonicalisés).
  if fonction_save is null
     or to_regprocedure('public.save_nomadly_trip_protection_enfants(uuid,text,text,date,date,text,text,text,jsonb,jsonb,jsonb,jsonb,timestamptz)') is null
     or to_regprocedure('public.save_nomadly_trip_interne(uuid,text,text,date,date,text,text,text,jsonb,jsonb,jsonb,jsonb,timestamptz)') is null
     or to_regprocedure('public.nomadly_trip_role(uuid)') is null
     or to_regprocedure('public.nomadly_is_trip_owner(uuid)') is null then
    raise exception 'apply lot C, protection enfants and lot confiance first';
  end if;
  definition := pg_get_functiondef(fonction_save);
  if definition like '%save_nomadly_trip_confiance%' then
    -- Migration déjà appliquée : le wrapper ci-dessous est recréé à
    -- l'identique, aucun second renommage.
    null;
  elsif definition like '%nomadly_reconcilier_invitations%' then
    if to_regprocedure(
      'public.save_nomadly_trip_confiance(uuid,text,text,date,date,text,text,text,jsonb,jsonb,jsonb,jsonb,timestamptz)'
    ) is not null then
      raise exception 'save_nomadly_trip_confiance already exists';
    end if;
    alter function public.save_nomadly_trip(
      uuid, text, text, date, date, text, text, text,
      jsonb, jsonb, jsonb, jsonb, timestamptz
    ) rename to save_nomadly_trip_confiance;
  else
    raise exception 'unexpected save_nomadly_trip definition: review before applying';
  end if;
end $$;

revoke execute on function public.save_nomadly_trip_confiance(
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
  participants_propres jsonb := p_trip_participants;
  propositions_existantes jsonb;
  propositions_propres jsonb;
  champ text;
begin
  if moi is null then raise exception 'not authenticated'; end if;

  -- Propositions enfant : forme stricte et aucune coordonnée dans le
  -- vrai champ « objet » (et « label » hérité), quel que soit le compte.
  if jsonb_typeof(etat_propre -> 'propositions') = 'array' then
    select coalesce(jsonb_agg(pr), '[]'::jsonb)
    into propositions_propres
    from (
      select jsonb_build_object(
        'id', left(pr ->> 'id', 60),
        'univers', pr ->> 'univers',
        'objet', left(trim(regexp_replace(pr ->> 'objet', '\s+', ' ', 'g')), 40),
        'statut', pr ->> 'statut'
      ) as pr
      from jsonb_array_elements(etat_propre -> 'propositions') as pr
      where nullif(trim(coalesce(pr ->> 'id', '')), '') is not null
        and pr ->> 'univers' in ('velo', 'van', 'rando')
        and nullif(trim(coalesce(pr ->> 'objet', '')), '') is not null
        and pr ->> 'statut' in ('attente', 'validee', 'refusee')
        and coalesce(pr ->> 'objet', '') !~* '[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]]+'
        and coalesce(pr ->> 'objet', '') !~* '(https?://|www\.)'
        and length(regexp_replace(coalesce(pr ->> 'objet', ''), '[^0-9]', '', 'g')) < 8
        and coalesce(pr ->> 'label', '') !~* '[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]]+'
        and coalesce(pr ->> 'label', '') !~* '(https?://|www\.)'
        and length(regexp_replace(coalesce(pr ->> 'label', ''), '[^0-9]', '', 'g')) < 8
      limit 20
    ) propres;
    etat_propre := jsonb_set(etat_propre, '{propositions}', propositions_propres, true);
  else
    etat_propre := jsonb_set(etat_propre, '{propositions}', '[]'::jsonb, true);
  end if;

  if p_trip_id is not null then
    role_actuel := public.nomadly_trip_role(p_trip_id);
    if role_actuel in ('member', 'teen') then
      select client_state into etat_existant
      from public.trips
      where id = p_trip_id;

      -- Participants : le payload d'un non-propriétaire est ignoré et
      -- remplacé par les lignes serveur existantes. Ni renommage des
      -- acceptés, ni ajout/retrait/renommage des déclarés, ni changement
      -- d'âge, de rôle ou d'e-mail d'invitation par sauvegarde.
      select coalesce(jsonb_agg(jsonb_build_object(
        'name', p.name,
        'role', p.role,
        'age', p.age,
        'client_key', p.client_key,
        'setup', p.setup,
        'invite_status', p.invite_status,
        'invite_email', p.invite_email
      )), '[]'::jsonb)
      into participants_propres
      from public.trip_participants p
      where p.trip_id = p_trip_id and p.client_key is not null;

      if jsonb_array_length(participants_propres) = 0 then
        -- Voyage hérité sans ligne participant : reconstruire seulement
        -- la ligne propriétaire depuis le voyage, rien d'autre.
        select jsonb_build_array(jsonb_build_object(
          'name', coalesce(nullif(trim(etat_existant #>> '{assistant,prenomsAdultes,0}'), ''), 'Parent 1'),
          'role', 'owner',
          'age', null,
          'client_key', 'adult-0',
          'setup', 'declared',
          'invite_status', 'accepted',
          'invite_email', null
        ))
        into participants_propres
        from public.trips
        where id = p_trip_id;
      end if;

      if etat_existant is not null then
        -- Propositions : existantes figées telles quelles, nouvelles
        -- seulement en attente. Le propriétaire seul valide/refuse.
        propositions_existantes := coalesce(etat_existant -> 'propositions', '[]'::jsonb);
        select coalesce(jsonb_agg(pr), '[]'::jsonb)
        into propositions_propres
        from (
          select ancienne as pr
          from jsonb_array_elements(propositions_existantes) as ancienne
          union all
          select jsonb_set(nouvelle, '{statut}', '"attente"'::jsonb, true)
          from jsonb_array_elements(etat_propre -> 'propositions') as nouvelle
          where not exists (
            select 1
            from jsonb_array_elements(propositions_existantes) as ancienne
            where ancienne ->> 'id' = nouvelle ->> 'id'
          )
          limit 20
        ) fusion;
        etat_propre := jsonb_set(etat_propre, '{propositions}', propositions_propres, true);

        -- Identité enfant et mission figées : pas de validation de fait
        -- via objetsEnfant, pas de changement de prénom/âge/explorateur.
        foreach champ in array array['prenom', 'ageEnfant', 'explorateur', 'objetsEnfant']
        loop
          if etat_existant ? champ then
            etat_propre := jsonb_set(etat_propre, array[champ], etat_existant -> champ, true);
          end if;
        end loop;

        -- Composition figée : profil et voyageurs déclarés appartiennent
        -- au propriétaire, cohérents avec les participants serveur.
        foreach champ in array array[
          'profil', 'adultes', 'enfants', 'agesEnfants', 'bebes',
          'prenomsAdultes', 'prenomsEnfants', 'animalEspece', 'animalNombre'
        ]
        loop
          if etat_existant #> array['assistant', champ] is not null then
            etat_propre := jsonb_set(
              etat_propre, array['assistant', champ],
              etat_existant #> array['assistant', champ], true
            );
          end if;
        end loop;
      end if;

      etat_propre := jsonb_set(etat_propre, '{assistant,emailsAdultes}', '[]'::jsonb, true);
    end if;
  end if;

  return public.save_nomadly_trip_confiance(
    p_trip_id, p_title, p_destination, p_start_date, p_end_date,
    p_transport, p_mode, p_profile, etat_propre,
    p_packing_items, p_trip_expenses, participants_propres,
    p_expected_updated_at
  );
end;
$$;

revoke execute on function public.save_nomadly_trip(
  uuid, text, text, date, date, text, text, text, jsonb, jsonb, jsonb, jsonb, timestamptz
) from public, anon;
grant execute on function public.save_nomadly_trip(
  uuid, text, text, date, date, text, text, text, jsonb, jsonb, jsonb, jsonb, timestamptz
) to authenticated;

commit;

-- =====================================================================
-- Tests négatifs à jouer après application, sur un voyage de test,
-- comptes propriétaire, member accepté, teen accepté. Simulation :
-- set local role authenticated;
-- select set_config('request.jwt.claim.sub', '<uuid-compte>', true);
--
-- 1. Member sauvegarde participants renommés (adult-0 « Pirate »,
--    adult-1 supprimé, adult-9 ajouté, child-0 renommé/âge changé)
--    -> trip_participants inchangés après sauvegarde.
-- 2. Teen même payload -> inchangés, aucun participant ajouté.
-- 3. Member met proposition existante en « validee » et ajoute un
--    objet dans objetsEnfant -> statut existant inchangé,
--    objetsEnfant inchangé.
-- 4. Member/teen ajoute proposition nouvelle statut « validee »
--    -> enregistrée « attente » seulement.
-- 5. Proposition objet « écris à x@exemple.fr », « www.exemple.fr »
--    ou « 0612345678 », par member, teen et propriétaire
--    -> absente du snapshot enregistré.
-- 6. Member change assistant.adultes/prenomsAdultes/enfants/
--    agesEnfants/prenomsEnfants et prenom/ageEnfant/explorateur
--    -> valeurs existantes conservées.
-- 7. Member coche, attribue, ajoute dépense et étape -> enregistrés
--    normalement (pas de régression participation).
-- 8. Propriétaire renomme un déclaré, change composition, valide une
--    proposition -> enregistrés, invitations incohérentes réconciliées
--    par le wrapper confiance comme avant.
-- 9. anon et authenticated appellent save_nomadly_trip_confiance
--    directement -> permission refusée.
-- =====================================================================
