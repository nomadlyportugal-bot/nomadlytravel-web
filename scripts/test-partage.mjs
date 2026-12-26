import { buildSync } from 'esbuild';
import { mkdtempSync, readFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
const out = join(mkdtempSync(join(tmpdir(), 'partage-')), 'partage.mjs');
buildSync({ entryPoints: ['src/data/partage.ts'], bundle: true, format: 'esm', outfile: out, logLevel: 'silent' });
const {
  normaliserCodeInvitation, codeInvitationValide, formaterCodeInvitation,
  lienInvitation, validerRejoindre, libelleRoleMembre,
  peutGererPartage, peutModifierVoyagePartage, peutSupprimerVoyagePartage,
  conflitVersion, normaliserEmailAdulte, emailAdulteValide,
} = await import(out);
let echecs = 0;
const check = (nom, cond) => { console.log(`${cond ? 'OK ' : 'ÉCHEC'} ${nom}`); if (!cond) echecs++; };
const code = '0123456789abcdef0123456789abcdef';

check('code normalisé depuis saisie groupée', normaliserCodeInvitation('0123-4567-89AB-CDEF-0123-4567-89AB-CDEF') === code);
check('code 128 bits valide, code court refusé', codeInvitationValide(code) && !codeInvitationValide('abc123'));
check('code formaté lisible', formaterCodeInvitation(code) === '0123-4567-89AB-CDEF-0123-4567-89AB-CDEF');
check('lien invitation en fragment, pas en requête', lienInvitation('https://nomadlytravel.com/', code) === `https://nomadlytravel.com/rejoindre#code=${code}`);
check('prénom minimum obligatoire', Boolean(validerRejoindre(' ', 'member', null, code)));
check('adulte prénom code acceptés', validerRejoindre('Ana', 'member', null, code) === null);
check('adolescent compte 13 à 16 avec consentement seulement', validerRejoindre('Noah', 'teen', 13, code, true) === null && Boolean(validerRejoindre('Noah', 'teen', 12, code, true)) && Boolean(validerRejoindre('Noah', 'teen', 13, code, false)) && Boolean(validerRejoindre('Noah', 'teen', 17, code, true)));
check('rôles propriétaire membre adolescent', libelleRoleMembre('owner') === 'Propriétaire' && libelleRoleMembre('member') === 'Membre' && libelleRoleMembre('teen').includes('supervisé'));
check('seul propriétaire gère invitation et suppression', peutGererPartage('owner') && !peutGererPartage('member') && !peutGererPartage('teen') && peutSupprimerVoyagePartage('owner') && !peutSupprimerVoyagePartage('member'));
check('membres acceptés modifient, inconnu non', peutModifierVoyagePartage('owner') && peutModifierVoyagePartage('member') && peutModifierVoyagePartage('teen') && !peutModifierVoyagePartage(null));
check('conflit version détecté', conflitVersion('2026-12-18T18:00:00Z', '2026-12-18T18:01:00Z') && !conflitVersion('2026-12-18T18:00:00Z', '2026-12-18T18:00:00Z'));

check('e-mail adulte normalisé, invalide refusé', normaliserEmailAdulte(' Ana@Exemple.fr ') === 'ana@exemple.fr' && emailAdulteValide('ana@exemple.fr') && !emailAdulteValide('ana'));
const sql = readFileSync('supabase/migrations/20261218_lot_c_partage_reel.sql', 'utf8');
check('migration code haché jamais clair', sql.includes("encode(sha256(convert_to(nouveau, 'UTF8')), 'hex')") && sql.includes('share_enabled = false'));
check('migration RLS membre seulement', sql.includes('nomadly_is_trip_member') && sql.includes("invite_status = 'accepted'") && !sql.includes('to anon using (true)'));
check('migration aucun accès anon fonctions', sql.includes('from public, anon') && sql.includes('to authenticated'));
check('migration révocation et régénération', sql.includes('revoke_nomadly_member') && sql.includes('create_nomadly_invite') && sql.includes('disable_nomadly_invite'));
check('migration sauvegarde préserve acceptés révoqués', sql.includes("p.invite_status in ('accepted', 'revoked')") && sql.includes("user_id is null"));
check('migration conflit explicite', sql.includes("raise exception 'trip_conflict'") && sql.includes('p_expected_updated_at'));
check('migration écritures directes fermées', sql.includes('revoke insert, update, delete on public.trips'));

const sqlEmails = readFileSync('supabase/migrations/20261218_lot_c_emails_adultes.sql', 'utf8');
check('migration e-mail colonne adulte seulement', sqlEmails.includes('add column if not exists invite_email text') && sqlEmails.includes("role in ('owner', 'member')"));
check('migration e-mail privé propriétaire seulement', sqlEmails.includes('revoke select (invite_email)') && sqlEmails.includes('nomadly_is_trip_owner(p_trip_id)') && sqlEmails.includes('then p.invite_email else null'));
check('migration snapshot sans e-mails et adolescent sans e-mail', sqlEmails.includes("'{assistant,emailsAdultes}', '[]'::jsonb") && sqlEmails.includes("role_demande = 'member'") && sqlEmails.includes('else null end'));
check('migration e-mail compte adulte prérempli serveur', sqlEmails.includes('select lower(email) from auth.users where id = moi'));
check('migration liste membres signature invite_email alignée', sqlEmails.includes('invite_status text, client_key text, is_me boolean, invite_email text,') && sqlEmails.includes('p.client_key, p.user_id = auth.uid(),'));

const sqlEnfants = readFileSync('supabase/migrations/20261218_protection_enfants.sql', 'utf8');
check('migration teen 13-16 consentement version date', sqlEnfants.includes('parental_consent_version') && sqlEnfants.includes('parental_consent_at = now()') && sqlEnfants.includes('age between 13 and 16'));
check('migration ancienne jonction interne non appelable', sqlEnfants.includes('join_nomadly_trip_interne') && sqlEnfants.includes('from public, anon, authenticated'));
check('migration propositions non-propriétaire figées', sqlEnfants.includes('Statuts existants figés') && sqlEnfants.includes('"attente"'));

const sqlConfiance = readFileSync('supabase/migrations/20261226_lot_confiance_invitations.sql', 'utf8');
check('confiance table nominative client_key hash RLS fermée', sqlConfiance.includes('create table if not exists public.trip_invitations') && sqlConfiance.includes('participant_client_key text not null') && sqlConfiance.includes('token_hash text not null unique') && sqlConfiance.includes('alter table public.trip_invitations enable row level security') && sqlConfiance.includes('revoke all on public.trip_invitations from public, anon, authenticated'));
check('confiance expiration serveur max 7 jours', sqlConfiance.includes("expires_at <= created_at + interval '7 days'") && sqlConfiance.includes('least(7, coalesce(p_days, 7))'));
check('confiance rôle imposé approbation avant accès', sqlConfiance.includes("status = 'approval_pending'") && sqlConfiance.includes('p_role volontairement ignoré') && sqlConfiance.includes('approve_nomadly_invite') && sqlConfiance.includes("invite_status = 'accepted'"));
check('confiance prénom e-mail âge nominatifs', sqlConfiance.includes("raise exception 'invite name mismatch'") && sqlConfiance.includes("raise exception 'invite email mismatch'") && sqlConfiance.includes("raise exception 'teen age required'"));
check('confiance ancien générique fermé', sqlConfiance.includes('share_enabled = false') && sqlConfiance.includes("raise exception 'generic invite closed'") && sqlConfiance.includes("raise exception 'invite participant required'"));
check('confiance B ne remplace pas A', sqlConfiance.includes('les codes des autres participants ne bougent pas') && sqlConfiance.includes("'recipients', recipients") && sqlConfiance.includes("'code', null"));
check('confiance sauvegarde réconcilie participants changés', sqlConfiance.includes('nomadly_reconcilier_invitations(voyage)') && sqlConfiance.includes("revoke_reason = 'participant_changed'"));
check('confiance grants RPC exacts internes fermées', sqlConfiance.includes('grant execute on function public.request_nomadly_trip_access') && sqlConfiance.includes('revoke execute on function public.nomadly_demander_acces_interne') && sqlConfiance.includes('to service_role'));

console.log(echecs ? `\n${echecs} échec(s)` : '\nTous les tests partage passent.');
process.exit(echecs ? 1 : 0);
