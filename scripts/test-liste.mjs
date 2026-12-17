import { buildSync } from 'esbuild';
import { mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
const out = join(mkdtempSync(join(tmpdir(), 'liste-')), 'liste.mjs');
buildSync({ entryPoints: ['src/data/liste.ts'], bundle: true, format: 'esm', outfile: out, logLevel: 'silent' });
const { genererListe } = await import(out);
const base = { universId: 'velo', destination: 'Séville', adultes: 2, enfants: 2,
  objetsEnfant: ['Ta gourde', 'Ton casque', 'Ta casquette', 'Ta lampe frontale', 'Ton pull chaud'],
  prenomExplorateur: 'Lina' };
const cas = [
  ['Séville juillet', { ...base, depart: '2027-07-03', retour: '2027-07-09' }],
  ['Séville novembre', { ...base, depart: '2027-11-06', retour: '2027-11-12' }],
];
let echecs = 0;
const check = (nom, cond) => { console.log(`${cond ? 'OK ' : 'ÉCHEC'} ${nom}`); if (!cond) echecs++; };
for (const [nom, params] of cas) {
  const { lignes, duree, saison, tenues } = genererListe(params);
  console.log(`\n=== ${nom} : ${duree} jours, saison ${saison}, tenues ${tenues}, ${lignes.length} lignes ===`);
  lignes.forEach((l) => console.log(`- ${l.objet} x${l.quantite}${l.detail ? ` (${l.detail})` : ''} -> ${l.qui}`));
  const cles = lignes.map((l) => `${l.qui.toLowerCase()}|${l.objet.toLowerCase()}`);
  check('zéro doublon objet+responsable', new Set(cles).size === cles.length);
  check('durée 7 jours calculée des dates', duree === 7);
  check('tenues 4 (lessive tous les 4 jours)', tenues === 4);
  check('pas de tenue de rechange séparée', !lignes.some((l) => l.objet === 'Tenue de rechange'));
  check('une ligne par enfant, prénom explorateur', lignes.some((l) => l.qui.includes('Lina')) && lignes.some((l) => l.qui === 'Enfant 2'));
  check('pas de ta gourde x2 ambigu', !lignes.some((l) => l.enfant && l.quantite !== 1));
  check('gourde adultes x2 + 1 par enfant', lignes.filter((l) => l.objet.toLowerCase().includes('gourde')).length === 3);
  check('oublis complétés', ['Sous-vêtements', 'Chaussettes', 'T-shirts', 'Gel douche', 'Trousse de toilette'].every((o) => lignes.some((l) => l.objet === o)));
  if (saison === 'chaleur') {
    check('juillet casquette oui', lignes.some((l) => l.objet.toLowerCase().includes('casquette')));
    check('juillet bonnet non, pull chaud non, gants non', !lignes.some((l) => /bonnet|pull chaud|gants/i.test(l.objet)));
  } else {
    check('novembre bonnet veste chaude gants oui', ['Bonnet', 'Veste chaude', 'Gants'].every((o) => lignes.some((l) => l.objet.includes(o) || l.objet.toLowerCase().includes(o.toLowerCase()))));
    check('novembre casquette non', !lignes.some((l) => l.objet.toLowerCase().includes('casquette')));
  }
}
console.log(echecs ? `\n${echecs} échec(s)` : '\nTous les tests liste passent');
process.exit(echecs ? 1 : 0);
