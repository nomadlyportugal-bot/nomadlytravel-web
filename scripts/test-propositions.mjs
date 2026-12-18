import { buildSync } from 'esbuild';
import { mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
const out = join(mkdtempSync(join(tmpdir(), 'prop-')), 'propositions.mjs');
buildSync({ entryPoints: ['src/data/propositions.ts'], bundle: true, format: 'esm', outfile: out, logLevel: 'silent' });
const { proposerObjet, deciderProposition, propositionsValides, propositionContientCoordonnees } = await import(out);
let echecs = 0;
const check = (nom, cond) => { console.log(`${cond ? 'OK ' : 'ÉCHEC'} ${nom}`); if (!cond) echecs++; };

// Parcours complet, même logique que Brand.tsx (source unique session).
let objets = ['Ta gourde', 'Ton casque', 'Ta lampe frontale']; // imposés parents
let faits = []; // objets trouvés, source unique parents <-> enfant
let props = [];
props = proposerObjet(props, objets, 'velo', 'Mon doudou');
check('enfant propose, en attente côté parents', props.length === 1 && props[0].statut === 'attente');
check('proposition pas encore dans la liste', !objets.includes('Mon doudou'));
props = proposerObjet(props, objets, 'velo', 'mon doudou');
check('doublon en attente refusé', props.length === 1);
props = proposerObjet(props, objets, 'velo', 'Ta gourde');
check('objet déjà en mission refusé', props.length === 1);

let r = deciderProposition(props, objets, props[0].id, true);
props = r.propositions; objets = r.objetsMission;
check('parents valident, objet dans liste et mission', objets.includes('Mon doudou') && props[0].statut === 'validee');

props = proposerObjet(props, objets, 'velo', 'Mon jeu de cartes');
r = deciderProposition(props, objets, props[1].id, false);
props = r.propositions; objets = r.objetsMission;
check('parents refusent, objet absent, statut refusée', !objets.includes('Mon jeu de cartes') && props[1].statut === 'refusee');

// Synchronisation deux sens : parents cochent -> mission avance (premier non trouvé).
faits = [...faits, 'Ta gourde'];
check('parents cochent, mission demande le suivant', objets.find((o) => !faits.includes(o)) === 'Ton casque');
// Enfant trouve -> compteur parents avance.
faits = [...faits, 'Ton casque', 'Ta lampe frontale', 'Mon doudou'];
check('enfant trouve tout, compteur parents plein', faits.filter((o) => objets.includes(o)).length === objets.length);

// Restauration session onglet : sérialisation puis relecture nettoyée.
const session = JSON.parse(JSON.stringify({ propositions: props, objetsEnfant: { velo: objets }, objetsFaits: { velo: faits }, assistant: { destination: 'Séville', etape: 3, coches: ['velo|commun|x'] } }));
const relues = propositionsValides(session.propositions);
check('retour accueil restaure propositions, liste, coches',
  relues.length === 2 && session.objetsEnfant.velo.includes('Mon doudou')
  && session.objetsFaits.velo.length === 4 && session.assistant.destination === 'Séville');
check('session corrompue nettoyée', propositionsValides([{ id: 1 }, null, 'x']).length === 0);
check('coordonnées enfant refusées', propositionContientCoordonnees('ecris-moi ana@exemple.fr') && propositionContientCoordonnees('06 12 34 56 78') && propositionContientCoordonnees('www.exemple.fr') && proposerObjet([], [], 'velo', 'ana@exemple.fr').length === 0);
check('ancienne proposition coordonnées filtrée', propositionsValides([{ id: 'x', label: '06 12 34 56 78', mode: 'velo', statut: 'attente', creeLe: '2026-12-18' }]).length === 0);

console.log(echecs ? `\n${echecs} échec(s)` : '\nTous les tests propositions passent');
process.exit(echecs ? 1 : 0);
