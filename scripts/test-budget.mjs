import { buildSync } from 'esbuild';
import { mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
const out = join(mkdtempSync(join(tmpdir(), 'budget-')), 'budget.mjs');
buildSync({ entryPoints: ['src/data/budget.ts'], bundle: true, format: 'esm', outfile: out, logLevel: 'silent' });
const { calculerBudget, parseMontant, formatEuros, estimerBudget } = await import(out);

let echecs = 0;
const check = (nom, cond) => { console.log(`${cond ? 'OK ' : 'ÉCHEC'} ${nom}`); if (!cond) echecs++; };

// Voyage 4 voyageurs, budget par postes : 480 + 220 + 360 + 100 + 40 = 1 200
const postes = { alimentation: '480', transport: '220', hebergement: '360', activites: '100', imprevus: '40' };
const depenses = [
  { id: '1', poste: 'alimentation', libelle: 'Courses', montant: 120 },
  { id: '2', poste: 'alimentation', libelle: 'Restaurant', montant: 85.5 },
  { id: '3', poste: 'transport', libelle: 'Train + vélos', montant: 260 },
  { id: '4', poste: 'hebergement', libelle: 'Campings', montant: 360 },
];
const b = calculerBudget(postes, depenses, 4);
console.log(`Total prévu ${formatEuros(b.totalPrevu)}, dépensé ${formatEuros(b.totalDepense)}, reste ${formatEuros(b.reste)}, par voyageur ${formatEuros(b.parVoyageur)}, dépensé par voyageur ${formatEuros(b.depenseParVoyageur)}`);
b.parPoste.forEach((l) => console.log(`- ${l.label} : prévu ${formatEuros(l.prevu)}, dépensé ${formatEuros(l.depense)}, reste ${formatEuros(l.reste)}${l.depassement ? `, DÉPASSEMENT ${formatEuros(l.depassement)}` : ''}`));

check('total prévu exact 1200', b.totalPrevu === 1200);
check('coût par voyageur exact 300', b.parVoyageur === 300);
check('total dépensé exact 825,50', b.totalDepense === 825.5);
check('reste exact 374,50', b.reste === 374.5);
check('dépensé par voyageur exact 206,38', b.depenseParVoyageur === 206.38);
const alim = b.parPoste.find((l) => l.id === 'alimentation');
check('alimentation dépensé 205,50 reste 274,50', alim.depense === 205.5 && alim.reste === 274.5);
const transport = b.parPoste.find((l) => l.id === 'transport');
check('dépassement transport détecté 40', transport.depassement === 40 && b.depassements.length === 1 && b.depassements[0].id === 'transport');
check('hébergement juste, reste 0 sans dépassement', b.parPoste.find((l) => l.id === 'hebergement').reste === 0);
check('parseMontant virgule', parseMontant('12,50') === 12.5);
check('parseMontant invalide et négatif = 0', parseMontant('abc') === 0 && parseMontant('-50') === 0);
check('format euros entier et centimes', formatEuros(1200).includes('200') && formatEuros(206.38).includes('206,38'));
const vide = calculerBudget({ alimentation: '', transport: '', hebergement: '', activites: '', imprevus: '' }, [], 2);
check('budget vide = zéros, pas de NaN', vide.totalPrevu === 0 && vide.reste === 0 && vide.parVoyageur === 0);

const est = estimerBudget({ mode: 'velo', niveau: 'serre', adultes: 2, enfants: 2, duree: 7, nuitsGratuites: 2 });
console.log(`Estimateur Excel vélo serré 2 adultes 2 enfants : ${est.totalJour} €/jour, ${est.totalAvecImprevus} € avec imprévus`);
check('estimateur conforme Excel 47,61 par jour', est.totalJour === 47.61);
check('estimateur conforme Excel 366,63 avec imprévus', est.totalAvecImprevus === 366.63);
const ex2 = estimerBudget({ mode: 'velo', niveau: 'serre', adultes: 2, enfants: 0, duree: 7, nuitsGratuites: 2 });
check('exemple 2 personnes budget serré vélo 29,14 par jour', ex2.totalJour === 29.14);
const cc = estimerBudget({ mode: 'van', niveau: 'serre', adultes: 2, enfants: 0, duree: 7, nuitsGratuites: 2, vehiculePersonnel: true });
const ccLoc = estimerBudget({ mode: 'van', niveau: 'serre', adultes: 2, enfants: 0, duree: 7, nuitsGratuites: 2 });
check('camping-car personnel supprime la location 80 par jour', ccLoc.totalJour - cc.totalJour === 80);
const familleBudget = estimerBudget({ mode: 'velo', niveau: 'serre', adultes: 2, enfants: 2, bebes: 1, duree: 7, nuitsGratuites: 2 });
check('famille 2+2+1 bébé : total 5, budget 4 voyageurs, bébé non compté estimation',
  familleBudget.voyageursTotal === 5 && familleBudget.voyageursBudget === 4
  && familleBudget.bebesNonComptes === 1 && familleBudget.totalJour === est.totalJour);
check('budget manuel divisé par 5 voyageurs bébé inclus', calculerBudget(postes, [], 5).parVoyageur === 240);
console.log(echecs ? `\n${echecs} échec(s)` : '\nTous les tests budget passent');
process.exit(echecs ? 1 : 0);
