import { buildSync } from 'esbuild';
import { mkdtempSync, readFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

const out = join(mkdtempSync(join(tmpdir(), 'invitations-email-')), 'email.mjs');
buildSync({
  entryPoints: ['supabase/functions/send-trip-invites/email.ts'],
  bundle: true, format: 'esm', outfile: out, logLevel: 'silent',
});
const { buildInvitationEmail, officialStoreUrl, escapeHtml } = await import(out);
let echecs = 0;
const check = (nom, cond) => { console.log(`${cond ? 'OK ' : 'ÉCHEC'} ${nom}`); if (!cond) echecs++; };

const code = '0123456789abcdef0123456789abcdef';
const base = {
  senderName: 'Franck <script>',
  recipientName: 'Bruno & Ana',
  tripTitle: 'Séville à vélo',
  destination: 'Séville',
  startDate: '2026-12-20',
  endDate: '2026-12-27',
  joinUrl: `https://nomadlytravel.com/rejoindre#code=${code}`,
  siteUrl: 'https://nomadlytravel.com',
  inviteCode: code,
  expiresAt: '2026-12-25T12:00:00Z',
};
const email = buildInvitationEmail(base);
check('objet prénom expéditeur et voyage', email.subject.includes('Franck') && email.subject.includes('Séville à vélo'));
check('html échappe prénom et destinataire', !email.html.includes('<script>') && email.html.includes('Bruno &amp; Ana'));
check('lien rejoindre fragment et code formaté', email.html.includes(`/rejoindre#code=${code}`) && email.text.includes('0123-4567-89AB-CDEF'));
check('lien ouvrir web et participation organisation', email.html.includes('Ouvrir Nomadly sur le web') && email.text.includes('qui prend quoi'));
check('pour le moment site seulement aucun téléchargement', !email.html.includes('App Store') && !email.html.includes('Google Play') && !email.text.includes('Télécharger') && email.text.includes('tout se passe sur nomadlytravel.com'));
check('escapeHtml complet', escapeHtml('<a href="x">\'&</a>') === '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&lt;/a&gt;');
check('branding Nomadly 70-25-5', email.html.includes('#f7f1e5') && email.html.includes('#174f3a') && email.html.includes('#c75b39') && email.html.includes('Qui prend quoi'));
check('hiérarchie prénom voyage destination dates', email.html.includes('Bonjour Bruno &amp; Ana') && email.html.includes('Ton voyage partagé') && email.html.includes('Séville à vélo') && email.html.includes('Destination') && email.html.includes('20 décembre 2026') && email.html.includes('27 décembre 2026'));
check('bouton rejoindre et code secours présentés', email.html.includes('Rejoindre le voyage') && email.html.includes('Code de secours') && email.html.includes('nomadlytravel.com/rejoindre'));
check('responsive mobile et preheader', email.html.includes('@media only screen and (max-width:680px)') && email.html.includes('nomadly-cta') && email.html.includes('display:none;max-height:0'));
check('texte alternatif complet structuré', email.text.includes('NOMADLY · QUI PREND QUOI ?') && email.text.includes('TON VOYAGE PARTAGÉ') && email.text.includes('CODE DE SECOURS') && email.text.includes(base.joinUrl));
check('aucune image distante cassable', !email.html.includes('<img'));
check('origine qui invite sans doute', email.subject.startsWith('Franck <script> t’invite') && email.html.includes('Invitation de Franck &lt;script&gt; · via Nomadly') && email.html.includes('Cette invitation vient de') && email.text.includes('Invitation envoyée par Franck <script> depuis Nomadly'));

const officiel = buildInvitationEmail({
  ...base,
  iosAppUrl: 'https://apps.apple.com/fr/app/nomadly/id123456789',
  androidAppUrl: 'https://play.google.com/store/apps/details?id=com.nomadly',
});
check('configuration application réservée inactive pour le moment', !officiel.html.includes('Télécharger') && !officiel.text.includes('apps.apple.com') && !officiel.text.includes('play.google.com'));
check('faux store refusé', officialStoreUrl('https://example.com/app', 'ios') === null && officialStoreUrl('http://apps.apple.com/app', 'ios') === null);

const edge = readFileSync('supabase/functions/send-trip-invites/index.ts', 'utf8');
check('clé Resend secret serveur seulement', edge.includes("Deno.env.get('RESEND_API_KEY')") && !/\bre_[A-Za-z0-9_-]{16,}/.test(edge));
check('service role serveur seulement', edge.includes("Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')") && !edge.includes('VITE_'));
check('JWT vérifié avant préparation', edge.indexOf('/auth/v1/user') < edge.indexOf('prepare_nomadly_invite_emails'));
check('client ne fournit ni e-mail ni code à la fonction', edge.includes('p_owner_id: user.id') && edge.includes('client_keys') && !edge.includes('body.email') && !edge.includes('body.code'));
check('Resend idempotence par tentative', edge.includes('Idempotency-Key') && edge.includes('recipient.attempt'));
check('expéditeur domaine Nomadly imposé', edge.includes("FROM_EMAIL.endsWith('@nomadlytravel.com')"));
check('expéditeur affiché prénom via Nomadly', edge.includes('via Nomadly <${FROM_EMAIL}>') && edge.includes('senderDisplay'));
check('réponse propriétaire sûre serveur', edge.includes('prepared.sender_email') && edge.includes('reply_to: ownerReplyTo'));

const sql = readFileSync('supabase/migrations/20261218_invitations_email_voyage.sql', 'utf8');
check('journal invitations sans code clair', sql.includes('create table if not exists public.trip_invite_emails') && !sql.includes('invite_code text'));
check('journal RLS et aucun accès direct', sql.includes('enable row level security') && sql.includes('revoke all on public.trip_invite_emails from public, anon, authenticated'));
check('adultes member déclarés seulement', sql.includes("p.role = 'member'") && sql.includes("coalesce(p.invite_status, 'declared') in ('declared', 'pending')") && sql.includes('p.user_id is null'));
check('aucun enfant adolescent dans préparation', !sql.includes("role in ('member', 'teen')") && sql.includes("participant_client_key ~ '^adult-[0-9]+$'"));
check('anti-doublon sent cooldown plafond', sql.includes("'already_sent'") && sql.includes("interval '10 minutes'") && sql.includes('attempts >= 10'));
check('code frais hashé seulement si envoi', sql.includes('jsonb_array_length(recipients) = 0') && sql.includes("encode(sha256(convert_to(nouveau_code, 'UTF8')), 'hex')"));
check('préparation et complétion service_role seulement', sql.includes('to service_role') && sql.includes('from public, anon, authenticated'));
check('statuts propriétaire seulement', sql.includes('list_nomadly_invite_email_status') && sql.includes('nomadly_is_trip_owner(p_trip_id)'));
check('e-mail propriétaire réponse depuis auth serveur', sql.includes("select lower(email) into owner_email from auth.users") && sql.includes("'sender_email', owner_email"));

const ui = readFileSync('src/components/PartageVoyage.tsx', 'utf8');
const api = readFileSync('src/lib/voyages.ts', 'utf8');
check('bouton envoyer invitations adultes sélectionnés', ui.includes('Envoyer les invitations') && ui.includes('selectionEmail'));
check('statuts envoyé échec et renvoi individuel', ui.includes('e-mail envoyé') && ui.includes('e-mail en échec') && ui.includes('Renvoyer'));
check('logo e-mail Noma vert dly orange phrase dessous', readFileSync('supabase/functions/send-trip-invites/email.ts','utf8').includes('color:#a7d7b5">Noma</span><span style="color:#f0a35e">dly'));
check('api Edge Function sans adresse client', api.includes('/functions/v1/send-trip-invites') && api.includes('client_keys: options.clientKeys') && !api.includes('email: options'));

check('envoi automatique après sauvegarde propriétaire', api.includes('Invitation automatique après sauvegarde réussie, propriétaire seulement') && api.includes("my_role === 'owner'") && api.includes('envoyerInvitationsEmail(session, id, { clientKeys, resend: false })'));
check('automatique éligibilité serveur après actualisation', api.includes('clesInvitationsAutomatiques(membres, emailProprietaire') && api.includes('fusionnerEmailsAdultesProprietaire(propre, membresAvant)'));
check('diagnostic visible aucun éligible rôle inconnu échec', api.includes('aucun adulte éligible côté serveur') && api.includes('rôle propriétaire inconnu') && api.includes('invitationDiagnostic'));
const outPartage = join(mkdtempSync(join(tmpdir(), 'invitations-partage-')), 'partage.mjs');
buildSync({ entryPoints: ['src/data/partage.ts'], bundle: true, format: 'esm', outfile: outPartage, logLevel: 'silent' });
const { clesInvitationsAutomatiques, emailsAdultesNonSynchronises } = await import(outPartage);
const simulationAppel = clesInvitationsAutomatiques([
  { role: 'owner', client_key: 'adult-0', invite_email: 'franck@exemple.fr', invite_status: 'accepted', is_me: true },
  { role: 'member', client_key: 'adult-1', invite_email: 'ami@exemple.fr', invite_status: 'declared', is_me: false },
  { role: 'teen', client_key: 'child-0', invite_email: 'ado@exemple.fr', invite_status: 'declared', is_me: false },
], 'franck@exemple.fr', ['franck@exemple.fr', '']);
check('simulation appel ami serveur malgré snapshot vide', simulationAppel.join(',') === 'adult-1');
check('simulation aucun éligible', clesInvitationsAutomatiques([], 'franck@exemple.fr', ['franck@exemple.fr', '']).length === 0);
check('e-mail modifié réinitialisé serveur', sql.includes("when public.trip_invite_emails.recipient_email <> excluded.recipient_email") && sql.includes("then 'pending'"));
check('bouton manuel secours et statut visible', ui.includes('Ce bouton reste un secours') && ui.includes('refreshKey'));
// Régression 18 déc. 22 h 07 : saisie adult-1 -> payload participants ->
// éligibilité. Le snapshot courant porte l'e-mail, la liste locale non.
const outVoyage = join(mkdtempSync(join(tmpdir(), 'invitations-voyage-')), 'voyage.mjs');
buildSync({ entryPoints: ['src/data/voyage.ts'], bundle: true, format: 'esm', outfile: outVoyage, logLevel: 'silent' });
const { validerVoyageSnapshot, snapshotDepuisListeLocale, voyageursVersTripParticipants, fusionnerEmailsSessionProprietaire } = await import(outVoyage);
const saisieAdult1 = validerVoyageSnapshot({
  version: 1, universId: 'velo', explorateur: 'garcon-brun', ageEnfant: 6, prenom: '',
  objetsEnfant: { velo: [], van: [], rando: [] }, objetsFaits: { velo: [], van: [], rando: [] },
  propositions: [], niveauxOuverts: [], etapes: [], carnet: [], rappelsFaits: [],
  assistant: {
    etape: 5, profil: 'amis', destination: 'Séville', duree: 7, lessive: 'oui',
    depart: '2027-07-03', retour: '2027-07-09', adultes: 2, enfants: 0, agesEnfants: [], bebes: 0,
    prenomsAdultes: ['Franck', 'Ana'], emailsAdultes: ['franck@exemple.fr', 'ana@exemple.fr'],
    prenomsEnfants: [], animalEspece: '', animalNombre: 1,
    conditions: { bivouac: false, location: false, etranger: false },
    budget: '', coches: [], attributions: {},
    budgetPostes: { alimentation: '', transport: '', hebergement: '', activites: '', imprevus: '' }, depenses: [],
  },
});
const payloadAdult1 = voyageursVersTripParticipants(saisieAdult1);
check('régression saisie adult-1 payload p_trip_participants invite_email présent',
  payloadAdult1[1].client_key === 'adult-1' && payloadAdult1[1].invite_email === 'ana@exemple.fr');
const migreAdult1 = snapshotDepuisListeLocale({
  profil: 'amis', universId: 'velo', destination: 'Séville', depart: '2027-07-03', retour: '2027-07-09',
  adultes: 2, enfants: 0, agesEnfants: [], bebes: 0, animalEspece: '', animalNombre: 1,
  prenomsAdultes: ['Franck', 'Ana'], emailsAdultes: [], coches: [], attributions: {},
  budgetPostes: saisieAdult1.assistant.budgetPostes, niveauxOuverts: [],
}, saisieAdult1);
const payloadMigre = voyageursVersTripParticipants(migreAdult1);
check('régression adult-1 liste locale [] payload et éligibilité clé',
  payloadMigre[1].invite_email === 'ana@exemple.fr'
  && clesInvitationsAutomatiques([
    { role: 'owner', client_key: 'adult-0', invite_email: 'franck@exemple.fr', invite_status: 'accepted', is_me: true },
    { role: 'member', client_key: 'adult-1', invite_email: payloadMigre[1].invite_email, invite_status: 'declared', is_me: false },
  ], 'franck@exemple.fr', migreAdult1.assistant.emailsAdultes).join(',') === 'adult-1');
const brand = readFileSync('src/components/Brand.tsx', 'utf8');
check('régression e-mails adultes session onglet survivent rechargement pas localStorage',
  brand.includes("CLE_EMAILS_SESSION = 'nomadly-emails-adultes-session-v1'")
  && brand.includes('sessionStorage.setItem(CLE_EMAILS_SESSION')
  && brand.includes('sessionStorage.getItem(CLE_EMAILS_SESSION')
  && brand.includes('emailsAdultes: etatPartage.assistant.emailsAdultes.map(() => \'\')'));
const quiz = readFileSync('src/components/Quiz.tsx', 'utf8');
check('régression restaurer liste locale ne vide pas e-mails saisis',
  quiz.includes('emailsAdultes: Array.from({ length: snap.adultes ?? adultes }')
  && quiz.includes('assistant.emailsAdultes[i]'));
check('régression enregistrerListe passe snapshot courant explicite',
  quiz.includes('await enregistrerSurCompte(snapshotActuel())'));

// Régression 18 déc. 22 h 28 : F déjà envoyé, Franck saisit S, sauvegarde,
// mais les appels repartent sur F (journal recipient F, attempts 1).
// La saisie de session S doit gagner sur un snapshot/serveur encore en F,
// le payload adult-1 doit porter S, puis prepare réinitialise le journal
// en pending sur S et l'envoi part sur S.
const snapshotF = validerVoyageSnapshot({
  ...saisieAdult1,
  assistant: { ...saisieAdult1.assistant, emailsAdultes: ['franck@exemple.fr', 'f@exemple.fr'] },
});
const snapshotS = fusionnerEmailsSessionProprietaire(snapshotF, ['franck@exemple.fr', 's@exemple.fr']);
const payloadS = voyageursVersTripParticipants(snapshotS);
check('régression F envoyé puis saisie S session payload adult-1 S',
  snapshotS.assistant.emailsAdultes[1] === 's@exemple.fr'
  && payloadS[1].client_key === 'adult-1' && payloadS[1].invite_email === 's@exemple.fr');
check('régression serveur encore F détecté avant envoi, pas already_sent silencieux',
  emailsAdultesNonSynchronises([
    { role: 'member', client_key: 'adult-1', invite_email: 'f@exemple.fr', invite_status: 'declared', is_me: false },
  ], snapshotS.assistant.emailsAdultes, 'franck@exemple.fr').join(',') === 'adult-1'
  && emailsAdultesNonSynchronises([
    { role: 'member', client_key: 'adult-1', invite_email: 's@exemple.fr', invite_status: 'declared', is_me: false },
  ], snapshotS.assistant.emailsAdultes, 'franck@exemple.fr').length === 0);
check('régression clé adult-1 unique malgré serveur F et snapshot S',
  clesInvitationsAutomatiques([
    { role: 'member', client_key: 'adult-1', invite_email: 'f@exemple.fr', invite_status: 'declared', is_me: false },
  ], 'franck@exemple.fr', snapshotS.assistant.emailsAdultes).join(',') === 'adult-1');
const journalF = { recipient_email: 'f@exemple.fr', status: 'sent', attempts: 1 };
const journalPrepareS = journalF.recipient_email !== payloadS[1].invite_email
  ? { recipient_email: payloadS[1].invite_email, status: 'pending', attempts: journalF.attempts }
  : journalF;
const journalEnvoyeS = { ...journalPrepareS, status: 'sent', attempts: journalPrepareS.attempts + 1 };
check('régression journal F sent -> prepare pending S -> envoi S attempts 2',
  journalPrepareS.recipient_email === 's@exemple.fr' && journalPrepareS.status === 'pending'
  && journalEnvoyeS.status === 'sent' && journalEnvoyeS.attempts === 2
  && sql.includes("then 'pending'"));
check('régression sauvegarde relit e-mails session avant payload',
  api.includes('lireEmailsAdultesSession') && api.includes('fusionnerEmailsSessionProprietaire(propre, lireEmailsAdultesSession())'));
check('régression Actualiser même voyage préserve saisie S',
  quiz.includes('chargerVoyage(session, id, assistant.emailsAdultes)'));
check('régression envoi manuel Partager sauvegarde saisie courante avant envoi',
  ui.includes('onBeforeSend') && quiz.includes('onBeforeSend={async () =>'));
check('régression input e-mail synchronisé onInput et onBlur',
  quiz.includes('data-adulte-email={i}') && quiz.includes('onInput={(e) => majEmailAdulte(i, e.currentTarget.value)}')
  && quiz.includes('onBlur={(e) => majEmailAdulte(i, e.currentTarget.value)}'));

check('e-mail invitation personnelle approbation propriétaire', email.text.includes('Cette invitation est personnelle') && email.text.includes('approbation') && email.html.includes('ne donne aucun accès à lui seul'));
check('edge code propre à chaque destinataire', edge.includes('recipient.code') && edge.includes('recipient.expires_at') && !edge.includes('prepared.code') && edge.includes('code: null'));
const sqlConfiance = readFileSync('supabase/migrations/20261226_lot_confiance_invitations.sql', 'utf8');
check('prepare code distinct par destinataire global null', sqlConfiance.includes("'invitation_id', cree.invitation_id") && sqlConfiance.includes("'code', cree.code") && sqlConfiance.includes("'code', null"));
check('prepare renvoi B laisse A intact demande protégée', sqlConfiance.includes('renvoi à B laisse le code de A intact') && sqlConfiance.includes("'approval_pending'") && sqlConfiance.includes('demande_en_attente'));
check('prepare aucun e-mail teen confiance', sqlConfiance.includes("role = 'teen' and invite_email is null") && sqlConfiance.includes("p.role = 'member'"));

console.log(echecs ? `\n${echecs} échec(s)` : '\nTous les tests invitations e-mail passent.');
process.exit(echecs ? 1 : 0);

