import { readFileSync } from 'node:fs';

const legal = readFileSync('src/pages/LegalPages.tsx', 'utf8');
const routes = readFileSync('src/AppRoutes.tsx', 'utf8');
const auth = readFileSync('src/lib/auth.tsx', 'utf8');
const account = readFileSync('src/pages/Account.tsx', 'utf8');
let failures = 0;
const check = (name, ok) => {
  console.log(`${ok ? 'ok' : 'FAIL'} - ${name}`);
  if (!ok) failures += 1;
};

for (const phrase of [
  'Franck Salomon', 'Bruno Dos Santos', 'bonjour@nomadlytravel.com',
  'GitHub Pages', 'Supabase', 'Irlande (eu-west-1)', 'Open-Meteo',
  'OpenStreetMap', 'Google Maps', 'Comissão Nacional de Proteção de Dados',
  '13 ans au Portugal', 'aucune position d’enfant', 'Aucun paiement', 'De 4 à 12 ans, aucun compte autonome', 'consentement parental explicite enregistré', 'Signalement et protection des enfants',
  'droit de retirer un consentement', 'portabilité', 'clauses contractuelles types',
]) check(`texte légal contient ${phrase}`, legal.includes(phrase));

check('aucun crochet public', !/\[(?:à compléter|adresse|nom|nif|siret)/i.test(legal));
check('Resend invitations adultes actif', legal.includes('invitations de voyage aux adultes déclarés sont envoyées par <strong>Resend</strong>') && !legal.includes('envoi automatique d’invitations de voyage par e-mail n’est pas activé'));
check('routes légales dédiées', ['MentionsLegales', 'Confidentialite', 'ConditionsUtilisation'].every((name) => routes.includes(name)));
check('version conditions datée', auth.includes("VERSION_CONDITIONS = '2026-12-18'"));
check('déclaration âge inscription', account.includes('ageConfirme') && account.includes('Un enfant de moins de 13 ans ne doit pas créer de compte'));
check('acceptation seulement si version déclarée à l’inscription', auth.includes("terms_version === VERSION_CONDITIONS"));

if (failures) process.exit(1);
console.log('Tests légaux verts.');
