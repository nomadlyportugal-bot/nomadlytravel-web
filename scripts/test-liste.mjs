import { buildSync } from 'esbuild';
import { mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
const out = join(mkdtempSync(join(tmpdir(), 'liste-')), 'liste.mjs');
buildSync({ entryPoints: ['src/data/liste.ts'], bundle: true, format: 'esm', outfile: out, logLevel: 'silent' });
const { genererListe } = await import(out);
const mission = {
  velo: ['Ta gourde', 'Ton casque', 'Ta casquette', 'Ta lampe frontale', 'Ton pull chaud'],
  van: ['Ton pyjama', 'Ton doudou', 'Ta gourde', 'Ta brosse à dents', 'Ton livre du soir'],
  rando: ['Ta gourde', 'Ton goûter', 'Ta casquette', 'Tes jumelles', 'Ton pull chaud'],
};
let echecs = 0;
const check = (nom, cond) => { console.log(`${cond ? 'OK ' : 'ÉCHEC'} ${nom}`); if (!cond) echecs++; };
const tousNiveaux = (r) => Object.values(r.niveaux).flat();

const cas = [
  ['seul vélo sans animal, Séville juillet', { universId: 'velo', destination: 'Séville', depart: '2027-07-03', retour: '2027-07-09', adultes: 1, enfants: 0, profil: 'seul', objetsEnfant: mission.velo }],
  ['groupe randonnée 4 adultes, novembre', { universId: 'rando', destination: 'Alpes', depart: '2027-11-06', retour: '2027-11-12', adultes: 4, enfants: 0, profil: 'amis', objetsEnfant: mission.rando }],
  ['famille petit 6 ans + adolescent 12 ans camping-car', { universId: 'van', destination: 'Algarve', depart: '2027-07-03', retour: '2027-07-09', adultes: 2, enfants: 2, agesEnfants: [6, 12], objetsEnfant: mission.van, prenomExplorateur: 'Lina' }],
  ['famille bébé + chien vélo', { universId: 'velo', destination: 'Séville', depart: '2027-07-03', retour: '2027-07-09', adultes: 2, enfants: 1, agesEnfants: [5], bebes: 1, animal: { espece: 'chien', nombre: 1 }, objetsEnfant: mission.velo }],
  ['famille chat sans bébé', { universId: 'van', destination: 'Algarve', depart: '2027-07-03', retour: '2027-07-09', adultes: 2, enfants: 0, animal: { espece: 'chat', nombre: 1 }, objetsEnfant: mission.van }],
];
for (const [nom, params] of cas) {
  const r = genererListe(params);
  const tout = tousNiveaux(r);
  console.log(`\n=== ${nom} : ${r.duree} jours, ${r.saison}, essentiels ${r.lignes.length}, catalogue éligible ${r.totalCatalogue}, niveaux ${Object.entries(r.niveaux).map(([k, v]) => `${k}:${v.length}`).join(' ')} ===`);
  check('première liste moins de 50 lignes agrégées', r.lignes.length < 50);
  check('durée 7 jours, tenues 4 lessive', r.duree === 7 && r.tenues === 4);
  const cles = tout.map((l) => l.cle);
  check('zéro doublon de clé catalogue+mission', new Set(cles).size === cles.length);
  check('drap de sac une seule fois', tout.filter((l) => l.objet.startsWith('Drap de sac')).length <= 1);
  check('carte bancaire adultes seulement', tout.filter((l) => l.objet === 'Carte bancaire').every((l) => l.qui === 'Adultes' && l.quantite === params.adultes));
  if (!params.animal) check('zéro ligne animal sans animal déclaré', !tout.some((l) => l.categorie === 'Animal de compagnie'));
  if (!params.bebes) check('zéro ligne bébé sans bébé', !tout.some((l) => l.categorie === 'Bébé' || l.qui === 'Bébé'));
  if (!params.enfants) check('zéro ligne enfant sans enfant', !tout.some((l) => l.categorie === 'Enfants' || l.enfant));
  if (params.animal?.espece === 'chien') {
    check('chien : laisse et sacs à crottes présents, litière chat absente',
      tout.some((l) => l.objet.includes('Laisse et collier')) && tout.some((l) => l.objet === 'Sacs à crottes')
      && !tout.some((l) => l.objet.includes('Litière')));
    check('bébé : couches en essentiels', r.lignes.some((l) => l.objet === 'Couches'));
  }
  if (params.animal?.espece === 'chat') {
    check('chat : litière présente, muselière et sacs à crottes absents',
      tout.some((l) => l.objet.includes('Litière')) && !tout.some((l) => /Muselière|Sacs à crottes/.test(l.objet)));
  }
  if (params.enfants) {
    check('mission courte, une ligne par enfant et par objet',
      r.lignes.filter((l) => l.enfant).length === params.enfants * (params.universId === 'van' ? 5 : r.saison === 'chaleur' ? 4 : 5));
  }
  if (r.saison === 'chaleur') check('chaleur : casquette oui, bonnet et pull chaud non',
    r.lignes.some((l) => l.objet.toLowerCase().includes('casquette'))
    && !r.lignes.some((l) => /bonnet|pull chaud/i.test(l.objet)));
  if (r.saison === 'froid') check('froid : pas de casquette en essentiels',
    !r.lignes.some((l) => l.objet.toLowerCase().includes('casquette')));
}
const sansConditions = genererListe({ ...cas[3][1] });
const avecConditions = genererListe({ ...cas[3][1], conditions: { bivouac: true, etranger: true } });
check('sans bivouac ni étranger, lignes structurées absentes',
  !tousNiveaux(sansConditions).some((l) => /Petite pelle|Repas lyophilisés|Passeport européen de l'animal/.test(l.objet)));
check('bivouac et étranger déclarés, lignes présentes',
  tousNiveaux(avecConditions).some((l) => l.objet.includes('Petite pelle'))
  && tousNiveaux(avecConditions).some((l) => l.objet.includes('Passeport européen de l')));
const vanSansLocation = genererListe({ ...cas[2][1] });
const vanLocation = genererListe({ ...cas[2][1], conditions: { location: true } });
check('contrat location seulement si location déclarée',
  !tousNiveaux(vanSansLocation).some((l) => l.objet.includes('Contrat de location'))
  && tousNiveaux(vanLocation).some((l) => l.objet.includes('Contrat de location')));
// Attribution commune réattribuable préservée
const attr = genererListe({ ...cas[0][1], attributions: { 'velo|catalogue|N026': 'Parent 1' } });
check('seul : jamais Parent 1, attribution Toi', (() => { const r = genererListe(cas[0][1]); return !tousNiveaux(r).some((l) => /Parent/.test(l.qui)) && r.lignes.some((l) => l.qui === 'Toi'); })());
check('amis : Voyageur 1, jamais Parent', (() => { const r = genererListe(cas[1][1]); return r.lignes.some((l) => l.qui === 'Voyageur 1') && !tousNiveaux(r).some((l) => /Parent/.test(l.qui)); })());
check('commun réattribuable, attribution invalide seul nettoyée', attr.lignes.find((l) => l.cle === 'velo|catalogue|N026')?.qui === 'Toi'
  && attr.lignes.find((l) => l.cle === 'velo|catalogue|N026')?.commun === true);
const familleComplete = genererListe({
  universId: 'velo', destination: 'Séville', depart: '2027-07-03', retour: '2027-07-09',
  adultes: 2, enfants: 2, agesEnfants: [6, 12], bebes: 1,
  animal: { espece: 'chien', nombre: 1 }, profil: 'famille', objetsEnfant: mission.velo,
  attributions: { 'velo|catalogue|N026': 'Enfant 1' },
});
const toutFamille = tousNiveaux(familleComplete);
console.log(`Famille complète : ${familleComplete.profil.voyageurs} voyageurs, essentiels ${familleComplete.lignes.length}`);
check('famille 2 adultes 2 enfants 1 bébé = 5 voyageurs, animal à part', familleComplete.profil.voyageurs === 5 && familleComplete.profil.animaux === 1);
check('quantités famille carte bancaire 2, identité 4 hors bébé, couches 1, gourde chien 1',
  toutFamille.find((l) => l.objet === 'Carte bancaire')?.quantite === 2
  && toutFamille.find((l) => l.objet === "Carte d'identité ou passeport")?.quantite === 4
  && toutFamille.find((l) => l.objet === 'Couches')?.quantite === 1
  && toutFamille.find((l) => l.objet === "Gourde ou bouteille d'eau réservée à l'animal")?.quantite === 1);
check('vêtements rotation quantité totale 4 personnes x 4 tenues',
  toutFamille.find((l) => l.objet === 'Sous-vêtements')?.quantite === 16);
check('mission une ligne par enfant, attribution commune jamais petit de 6 ans',
  familleComplete.lignes.filter((l) => l.enfant).length === 8
  && toutFamille.find((l) => l.cle === 'velo|catalogue|N026')?.qui !== 'Enfant 1');
const groupePrenoms = genererListe({ ...cas[1][1], prenomsAdultes: ['Franck', 'Bruno', 'Léa', 'Tom'] });
check('groupe 4 prénoms attribution qui prend quoi', groupePrenoms.lignes.some((l) => l.commun && l.qui === 'Franck') && groupePrenoms.lignes.some((l) => l.commun && l.qui === 'Bruno'));
const famillePrenoms = genererListe({ ...cas[2][1], prenomsAdultes: ['Franck', 'Ana'], prenomsEnfants: ['Lina', 'Noah'] });
check('famille prénoms parents enfants mission', famillePrenoms.lignes.some((l) => l.commun && ['Franck','Ana','Noah'].includes(l.qui)) && famillePrenoms.lignes.some((l) => l.enfant && l.qui === 'Lina'));
console.log(echecs ? `\n${echecs} échec(s)` : '\nTous les tests liste passent');
process.exit(echecs ? 1 : 0);
