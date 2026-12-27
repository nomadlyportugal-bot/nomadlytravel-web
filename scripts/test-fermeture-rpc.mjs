import { readFileSync } from 'fs';
let echecs = 0;
const check = (nom, cond) => { console.log(`${cond ? 'OK ' : 'ÉCHEC'} ${nom}`); if (!cond) echecs++; };

const sql = readFileSync('supabase/migrations/20261227_fermeture_rpc_sauvegarde.sql', 'utf8');
const workflow = readFileSync('.github/workflows/deploy-pages.yml', 'utf8');

// Gardes signatures : to_regprocedure seulement, jamais comparaison texte
// (timestamptz canonicalisé par PostgreSQL, échec du 26 déc.).
check('gardes to_regprocedure sans comparaison texte', sql.includes("'public.save_nomadly_trip(uuid,text,text,date,date,text,text,text,jsonb,jsonb,jsonb,jsonb,timestamptz)'") && !sql.includes('pg_get_function_identity_arguments') && !sql.includes('p.proname'));
check('prérequis confiance exigé', sql.includes('nomadly_reconcilier_invitations') && sql.includes('save_nomadly_trip_confiance') && sql.includes('apply lot C, protection enfants and lot confiance first'));
check('renommage unique et idempotent', sql.includes('rename to save_nomadly_trip_confiance') && sql.includes("definition like '%save_nomadly_trip_confiance%'"));

// Filtre coordonnées sur le vrai champ objet, pas seulement label.
check('filtre coordonnées champ objet', sql.includes("coalesce(pr ->> 'objet', '') !~*") && sql.includes("length(regexp_replace(coalesce(pr ->> 'objet', ''), '[^0-9]', '', 'g')) < 8"));
check('forme proposition stricte', sql.includes("pr ->> 'univers' in ('velo', 'van', 'rando')") && sql.includes("pr ->> 'statut' in ('attente', 'validee', 'refusee')") && sql.includes("'objet', left(trim("));

// Non-propriétaire : participants serveur, propositions figées, nouvelles en attente.
check('participants non-propriétaire remplacés par lignes serveur', sql.includes("role_actuel in ('member', 'teen')") && sql.includes('from public.trip_participants p') && sql.includes('participants_propres,'));
check('propositions existantes figées nouvelles attente', sql.includes('propositions_existantes') && sql.includes(`jsonb_set(nouvelle, '{statut}', '"attente"'::jsonb, true)`));
check('identité enfant et mission figées', sql.includes("array['prenom', 'ageEnfant', 'explorateur', 'objetsEnfant']"));
check('composition figée non-propriétaire', sql.includes("'prenomsAdultes', 'prenomsEnfants', 'animalEspece', 'animalNombre'") && sql.includes("'{assistant,emailsAdultes}', '[]'::jsonb"));
check('propriétaire garde payload et décision', !sql.includes("role_actuel = 'owner'") && sql.includes('participants_propres jsonb := p_trip_participants'));
check('interne confiance fermée, publique authenticated', sql.includes('revoke execute on function public.save_nomadly_trip_confiance(') && sql.includes('from public, anon, authenticated') && sql.includes('grant execute on function public.save_nomadly_trip(') && sql.includes('to authenticated'));
check('tests négatifs documentés', sql.includes('Tests négatifs à jouer après application') && sql.includes('Pirate') && sql.includes('permission refusée'));

// CI bloquante avant build, déploiement dépendant du build.
const iTsc = workflow.indexOf('npx tsc --noEmit');
const iTests = workflow.indexOf('scripts/test-*.mjs');
const iBuild = workflow.indexOf('npm run build');
check('CI typecheck et tests avant build', iTsc > 0 && iTests > iTsc && iBuild > iTests);
check('déploiement dépend du build vérifié', workflow.includes('needs: build') && workflow.includes('actions/deploy-pages@v4'));
check('aucun continue-on-error CI', !workflow.includes('continue-on-error'));

if (echecs) { console.error(`${echecs} échec(s)`); process.exit(1); }
console.log('Fermeture RPC et CI : OK');
