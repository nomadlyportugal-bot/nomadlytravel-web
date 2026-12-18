import { buildSync } from 'esbuild';
import { mkdtempSync, readFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

const out = join(mkdtempSync(join(tmpdir(), 'compte-')), 'supabase.mjs');
buildSync({
  entryPoints: ['src/lib/supabase.ts'],
  bundle: true,
  format: 'esm',
  outfile: out,
  logLevel: 'silent',
  define: { 'import.meta.env': '{}' },
});
const { nettoyerChampsProfil, chargeUtileProfil, messageErreurCompte, ErreurCompte } = await import(out);

let echecs = 0;
const check = (nom, cond) => {
  console.log(`${cond ? 'OK ' : 'ÉCHEC'} ${nom}`);
  if (!cond) echecs++;
};

const session = {
  access_token: 'jeton-test',
  refresh_token: 'refresh-test',
  expires_at: 9999999999,
  user: { id: '00000000-0000-4000-8000-000000000001', email: 'franck@exemple.fr' },
};

const champs = nettoyerChampsProfil({
  first_name: ' Franck ',
  last_name: 'Salomon',
  city: 'Quarteira',
  country: 'Portugal',
  avatar_url: 'adulte-brun',
  // Ces champs ne doivent jamais partir vers public.profiles.
  mode_famille: true,
  id: 'autre-compte',
  email: 'autre@exemple.fr',
});
check('profil prénom avatar ville pays nettoyés',
  champs.first_name === 'Franck' && champs.avatar_url === 'adulte-brun'
  && champs.city === 'Quarteira' && champs.country === 'Portugal');
check('mode famille et identité retirés du payload profiles',
  !('mode_famille' in champs) && !('id' in champs) && !('email' in champs));

const charge = chargeUtileProfil(session, champs);
check('upsert profiles id compte et e-mail session',
  charge.id === session.user.id && charge.email === session.user.email
  && charge.first_name === 'Franck' && charge.avatar_url === 'adulte-brun');

let avatarRefuse = false;
try {
  nettoyerChampsProfil({ avatar_url: 'https://exemple.fr/avatar.png' });
} catch (e) {
  avatarRefuse = e instanceof ErreurCompte && /Avatar inconnu/.test(e.message);
}
check('avatar non stable refusé avant serveur', avatarRefuse);

check('erreur session expirée précise',
  /session a expiré/.test(messageErreurCompte(401, { code: 'PGRST301', message: 'JWT expired' })));
check('erreur RLS profil précise',
  /droits du profil/.test(messageErreurCompte(403, { code: '42501', message: 'new row violates row-level security policy' })));
check('erreur colonne profil précise',
  /champ du profil/.test(messageErreurCompte(400, { code: 'PGRST204', message: "Could not find the 'city' column" })));
check('erreur avatar contrainte précise',
  /identifiant d'avatar/.test(messageErreurCompte(400, { code: '23514', message: 'check constraint' })));
check('erreur serveur précise sans secret',
  /serveur du compte/.test(messageErreurCompte(500, { message: 'internal' })));

const source = readFileSync('src/lib/supabase.ts', 'utf8');
check('upsert atomique profiles on_conflict id',
  source.includes("/rest/v1/profiles?on_conflict=id")
  && source.includes("resolution=merge-duplicates,return=representation"));
check('mode famille métadonnées Auth séparées',
  source.includes("'/auth/v1/user'") && source.includes('mode_famille: preferences.mode_famille'));

const migration = readFileSync('supabase/migrations/20261218_correction_profil_compte.sql', 'utf8');
check('migration profil RLS select insert update propriétaire',
  migration.includes('profiles_select_own')
  && migration.includes('profiles_insert_own')
  && migration.includes('profiles_update_own')
  && migration.includes('revoke all on public.profiles from anon'));

console.log(echecs ? `\n${echecs} échec(s)` : '\nTous les tests compte passent.');
process.exit(echecs ? 1 : 0);
