import { buildSync } from 'esbuild';
import { mkdtempSync, readFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
const out = join(mkdtempSync(join(tmpdir(), 'confiance-')), 'appareil.mjs');
buildSync({ entryPoints: ['src/lib/appareil.ts'], bundle: true, format: 'esm', outfile: out, logLevel: 'silent' });
const { enregistrerRetourInvitation, lireRetourInvitation, effacerDonneesVoyageAppareil, CLES_LOCALES_VOYAGE } = await import(out);
let echecs = 0;
const check = (nom, cond) => { console.log(`${cond ? 'OK ' : 'ÉCHEC'} ${nom}`); if (!cond) echecs++; };
const stockage = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k), map: m }; };
const local = stockage(); const session = stockage();
const code = '0123456789abcdef0123456789abcdef';
check('retour invitation conservé autre onglet', enregistrerRetourInvitation(code, local, 1000) && lireRetourInvitation(local, session, 2000) === code);
check('retour invitation expiré après 7 jours', lireRetourInvitation(local, session, 1000 + 7 * 24 * 60 * 60 * 1000) === '');
session.setItem('nomadly-invitation-code-v1', code);
check('ancien code session migré local', lireRetourInvitation(local, session, 3000) === code && !session.getItem('nomadly-invitation-code-v1'));
for (const cle of CLES_LOCALES_VOYAGE) local.setItem(cle, 'secret-voyage');
session.setItem('nomadly-emails-adultes-session-v1', '["ana@exemple.fr"]');
session.setItem('nomadly-session-v1', 'ancien');
effacerDonneesVoyageAppareil({ garderRetourInvitation: true, local, session });
check('déconnexion efface voyage enfant budget carnet identifiant', CLES_LOCALES_VOYAGE.every((cle) => !local.getItem(cle)) && !session.getItem('nomadly-emails-adultes-session-v1') && !session.getItem('nomadly-session-v1'));
check('déconnexion garde seulement invitation en attente', lireRetourInvitation(local, session, 4000) === code);
effacerDonneesVoyageAppareil({ local, session });
check('effacer appareil retire aussi invitation', lireRetourInvitation(local, session, 5000) === '');
const account = readFileSync('src/pages/Account.tsx', 'utf8');
const auth = readFileSync('src/lib/auth.tsx', 'utf8');
const supabase = readFileSync('src/lib/supabase.ts', 'utf8');
check('inscription confirmation retour rejoindre', supabase.includes('/connexion?confirme=1&retour=/rejoindre') && account.includes('autre onglet') && account.includes("destinationApresCompte"));
check('bouton effacer appareil visible compte', account.includes('Effacer cet appareil') && account.includes('BoutonEffacerAppareil'));
check('déconnexion et suppression nettoient appareil', auth.includes('garderRetourInvitation: true') && auth.includes('effacerDonneesVoyageAppareil()'));
check('promesse enfants nuancée', !account.includes('jamais visibles par des inconnus') && account.includes('membres acceptés du voyage voient le prénom'));
const partage = readFileSync('src/components/PartageVoyage.tsx', 'utf8');
const voyages = readFileSync('src/lib/voyages.ts', 'utf8');
check('invitations nominatives approbation interface', partage.includes('Invitations nominatives et approbation') && partage.includes('Demandes d’accès à approuver') && partage.includes('envoyer à B ne casse pas le lien de A'));
check('rôle imposé pas choisi arrivant', account.includes('Rôle imposé par le propriétaire') && !account.includes('Tu rejoins comme') && voyages.includes('request_nomadly_trip_access'));
check('aucun repli ancien lien générique client', !voyages.includes("'/rest/v1/rpc/create_nomadly_invite'") && !voyages.includes("'/rest/v1/rpc/join_nomadly_trip'"));
const sqlConfiance = readFileSync('supabase/migrations/20261226_lot_confiance_invitations.sql', 'utf8');
const edge = readFileSync('supabase/functions/send-trip-invites/index.ts', 'utf8');
check('serveur expiration approbation rôles négatifs documentés', sqlConfiance.includes('Tests négatifs à jouer après application') && sqlConfiance.includes("'invite expired'") && sqlConfiance.includes("'not trip owner'") && sqlConfiance.includes("'invite approval pending'"));
// Non-régression échec Supabase 26 déc. : pg_get_function_identity_arguments
// canonicalise timestamptz en « timestamp with time zone », la comparaison
// texte ne matchait jamais et la migration concluait save_nomadly_trip
// missing alors que la fonction existait. Gardes par to_regprocedure,
// signature exacte, alias résolus par PostgreSQL.
check('gardes signatures to_regprocedure exactes sans comparaison texte', !sqlConfiance.includes('pg_get_function_identity_arguments(p.oid)') && !sqlConfiance.includes('p.proname') && sqlConfiance.includes("to_regprocedure('public.join_nomadly_trip_interne(text,text,text,integer)') is null") && sqlConfiance.includes("to_regprocedure('public.save_nomadly_trip_interne(uuid,text,text,date,date,text,text,text,jsonb,jsonb,jsonb,jsonb,timestamptz)') is null") && sqlConfiance.includes("'public.save_nomadly_trip(uuid,text,text,date,date,text,text,text,jsonb,jsonb,jsonb,jsonb,timestamptz)'") && sqlConfiance.includes("'public.save_nomadly_trip_protection_enfants(uuid,text,text,date,date,text,text,text,jsonb,jsonb,jsonb,jsonb,timestamptz)'") && sqlConfiance.includes('definition := pg_get_functiondef(fonction_save)'));
check('edge aucun code global retour client', edge.includes('recipient.code') && !edge.includes('prepared.code') && edge.includes('code: null'));

console.log(echecs ? `\n${echecs} échec(s)` : '\nTous les tests confiance passent.');
process.exit(echecs ? 1 : 0);
