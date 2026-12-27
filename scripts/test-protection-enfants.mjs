import { readFileSync } from 'node:fs';
const lire = (p) => readFileSync(p, 'utf8');
const account = lire('src/pages/Account.tsx');
const partage = lire('src/components/PartageVoyage.tsx');
const quiz = lire('src/components/Quiz.tsx');
const enfant = lire('src/pages/EspaceEnfant.tsx') + lire('src/components/MissionNoma.tsx');
const legal = lire('src/pages/LegalPages.tsx');
const sql = lire('supabase/migrations/20261218_protection_enfants.sql');
let echecs = 0;
const check = (nom, ok) => { console.log(`${ok ? 'OK ' : 'ÉCHEC'} ${nom}`); if (!ok) echecs++; };

check('jonction teen 13-16 consentement parent et règles', account.includes('Compte adolescent réservé aux 13 à 16 ans') && account.includes('Rôle imposé par le propriétaire') && account.includes('consentementParental') && account.includes('reglesSecuriteLues') && account.includes('aucun e-mail enfant'));
check('propriétaire atteste avant invitation', partage.includes('attestationEnfant') && partage.includes('VERSION_CONSENTEMENT_PARENTAL'));
check('signalement abus visible partage et jonction', partage.includes('Signalement sécurité') && account.includes('Sécurité enfant'));
check('validation propositions propriétaire seulement UI', quiz.includes("voyageActuel.my_role === 'owner'") && quiz.includes('disabled={!peutValiderPropositions}'));
check('textes enfant 4-12 parent 13-16 supervisé', enfant.includes('De 4 à 12 ans via le compte du parent') && enfant.includes('13 à 16 ans'));
check('aucun upload photo messagerie enfant', !/type=["']file["']/.test(enfant + account + partage) && !/messagerie|chat/i.test(enfant.replace(/aucune messagerie/gi, '')));
check('légal signalement révocation export consentement', legal.includes('Signalement et protection des enfants') && legal.includes('retirer ce consentement') && legal.includes('export'));
check('SQL révocation anciens teen non conformes', sql.includes("role = 'teen'") && sql.includes("invite_status = 'revoked'") && sql.includes('user_id = null'));
check('SQL enfant sans compte et teen sans e-mail', sql.includes('trip_participants_enfant_sans_compte_check') && sql.includes('invite_email is null'));
check('SQL consentement propriétaire ou soi seulement', sql.includes('nomadly_is_trip_owner(p_trip_id) or p.user_id = auth.uid()'));
check('SQL fonctions anon fermées', sql.includes('from public, anon') && sql.includes('to authenticated'));
const sqlConfiance = readFileSync('supabase/migrations/20261226_lot_confiance_invitations.sql', 'utf8');
check('SQL confiance teen nominatif consentement approbation', sqlConfiance.includes("role = 'teen'") && sqlConfiance.includes("parental_consent_version = '2026-12-18'") && sqlConfiance.includes("status = 'approval_pending'") && sqlConfiance.includes('approve_nomadly_invite'));
check('SQL confiance aucun e-mail teen table invitations', sqlConfiance.includes("role = 'teen' and invite_email is null") && sqlConfiance.includes('requested_email') && sqlConfiance.includes("case when i.role = 'member' then lower(u.email) else null end"));
check('SQL confiance âge teen correspondant 13-16', sqlConfiance.includes('age between 13 and 16') && sqlConfiance.includes("raise exception 'teen age required'"));

console.log(echecs ? `\n${echecs} échec(s)` : '\nTous les tests protection enfants passent.');
process.exit(echecs ? 1 : 0);
