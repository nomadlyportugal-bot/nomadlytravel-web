/**
 * Budget du voyage par postes (débrief Bruno, point 23 / A2).
 * Prévu par poste, dépenses ajoutées pendant le voyage, dépensé, reste,
 * coût par voyageur et comparaison prévu / dépensé par poste.
 * Local par défaut, inclus dans la sauvegarde compte du lot B.
 */
export const POSTES = [
  { id: 'alimentation', label: 'Alimentation' },
  { id: 'transport', label: 'Transport' },
  { id: 'hebergement', label: 'Hébergement' },
  { id: 'activites', label: 'Activités' },
  { id: 'imprevus', label: 'Imprévus' },
] as const;
export type PosteId = (typeof POSTES)[number]['id'];
export type BudgetPostes = Record<PosteId, string>;
export type Depense = { id: string; poste: PosteId; libelle: string; montant: number };

export const budgetPostesVide = (): BudgetPostes =>
  ({ alimentation: '', transport: '', hebergement: '', activites: '', imprevus: '' });

const arrondir = (n: number) => Math.round(n * 100) / 100;

/** Montant saisi en euros : virgule ou point, jamais négatif, plafonné. */
export function parseMontant(saisie: string): number {
  const n = parseFloat(String(saisie).replace(/\s/g, '').replace(',', '.'));
  if (!Number.isFinite(n) || n <= 0) return 0;
  return arrondir(Math.min(n, 999999));
}

/** Format euros cohérent partout : 1 200 €, 206,38 € si centimes. */
export function formatEuros(montant: number): string {
  const n = arrondir(montant);
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency', currency: 'EUR',
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(n);
}

export type LigneBudget = {
  id: PosteId; label: string; prevu: number; depense: number;
  reste: number; depassement: number;
};

export function calculerBudget(postes: BudgetPostes, depenses: Depense[], voyageurs: number) {
  const parPoste: LigneBudget[] = POSTES.map(({ id, label }) => {
    const prevu = parseMontant(postes[id] ?? '');
    const depense = arrondir(depenses.filter((d) => d.poste === id)
      .reduce((s, d) => s + (Number.isFinite(d.montant) ? Math.max(0, d.montant) : 0), 0));
    return {
      id, label, prevu, depense,
      reste: arrondir(prevu - depense),
      depassement: arrondir(Math.max(0, depense - prevu)),
    };
  });
  const totalPrevu = arrondir(parPoste.reduce((s, l) => s + l.prevu, 0));
  const totalDepense = arrondir(parPoste.reduce((s, l) => s + l.depense, 0));
  const nb = Math.max(1, voyageurs || 1);
  return {
    parPoste,
    totalPrevu,
    totalDepense,
    reste: arrondir(totalPrevu - totalDepense),
    parVoyageur: arrondir(totalPrevu / nb),
    depenseParVoyageur: arrondir(totalDepense / nb),
    depassements: parPoste.filter((l) => l.depassement > 0),
  };
}

/** Estimateur budget conseillé, barème Excel Nomadly (prix 2026, Europe de
 * l'Ouest, haute saison, par jour). Hypothèses affichées dans l'interface :
 * coefficients enfant hébergement 0,5, nourriture 0,7, transport 0,5,
 * activités 0,6 ; moins de 3 ans non comptés ; imprévus 10 % ; trajet
 * aller-retour, matériel, assurance et caution exclus. */
export type NiveauBudget = 'serre' | 'moyen' | 'confortable' | 'tres-confortable';
export const NIVEAUX_BUDGET: { id: NiveauBudget; label: string }[] = [
  { id: 'serre', label: 'Serré' }, { id: 'moyen', label: 'Moyen' },
  { id: 'confortable', label: 'Confortable' }, { id: 'tres-confortable', label: 'Très confortable' },
];
const BAREME: Record<string, { hebergement: number; supplement: number; nourriture: number; transport: number; location: number; carburant: number; activites: number; comprend: string }> = {
  'velo|serre': { hebergement: 5, supplement: 0, nourriture: 9, transport: 0.5, location: 0, carburant: 0, activites: 1.5, comprend: 'Campings municipaux, courses et réchaud, nuits gratuites.' },
  'velo|moyen': { hebergement: 12, supplement: 0, nourriture: 16, transport: 2, location: 0, carburant: 0, activites: 4, comprend: 'Camping surtout, une chambre ou un restaurant de temps en temps.' },
  'velo|confortable': { hebergement: 35, supplement: 0, nourriture: 28, transport: 4, location: 0, carburant: 0, activites: 8, comprend: "Chambres d'hôtes, restaurant presque tous les soirs." },
  'velo|tres-confortable': { hebergement: 75, supplement: 0, nourriture: 45, transport: 15, location: 0, carburant: 0, activites: 15, comprend: 'Hôtels de charme, bagages transportés, vélos électriques loués.' },
  'van|serre': { hebergement: 10, supplement: 2, nourriture: 9, transport: 0, location: 80, carburant: 15, activites: 2, comprend: 'Van loué entre particuliers, aires, cuisine à bord, nuits gratuites.' },
  'van|moyen': { hebergement: 25, supplement: 4, nourriture: 16, transport: 0, location: 130, carburant: 20, activites: 5, comprend: 'Camping-car profilé, campings classiques, cuisine à bord le plus souvent.' },
  'van|confortable': { hebergement: 38, supplement: 6, nourriture: 28, transport: 0, location: 180, carburant: 25, activites: 12, comprend: 'Grand camping-car récent, campings 4 étoiles, restaurants, activités.' },
  'van|tres-confortable': { hebergement: 55, supplement: 8, nourriture: 45, transport: 0, location: 240, carburant: 35, activites: 25, comprend: 'Camping-car intégral, campings haut de gamme, sorties payantes.' },
  'rando|serre': { hebergement: 6, supplement: 0, nourriture: 10, transport: 0.5, location: 0, carburant: 0, activites: 1, comprend: "Bivouac ou camping, courses, repas lyophilisés, nuits chez l'habitant." },
  'rando|moyen': { hebergement: 25, supplement: 0, nourriture: 15, transport: 2, location: 0, carburant: 0, activites: 3, comprend: "Gîtes d'étape ou camping, quelques demi-pensions en refuge." },
  'rando|confortable': { hebergement: 55, supplement: 0, nourriture: 14, transport: 8, location: 0, carburant: 0, activites: 8, comprend: 'Refuges et gîtes en demi-pension, pique-nique le midi.' },
  'rando|tres-confortable': { hebergement: 110, supplement: 0, nourriture: 25, transport: 25, location: 0, carburant: 0, activites: 30, comprend: "Hôtels ou chambres d'hôtes en demi-pension, transfert des bagages." },
};

export function estimerBudget(p: {
  mode: 'velo' | 'van' | 'rando'; niveau: NiveauBudget; adultes: number;
  enfants: number; bebes?: number; duree: number; nuitsGratuites: number; vehiculePersonnel?: boolean;
}) {
  const b = BAREME[`${p.mode}|${p.niveau}`];
  const adultes = Math.max(1, Math.min(20, p.adultes || 1));
  const enfants = Math.max(0, Math.min(20, p.enfants || 0));
  const bebes = Math.max(0, Math.min(20, p.bebes || 0));
  const duree = Math.max(1, Math.min(365, p.duree || 1));
  const gratuites = Math.max(0, Math.min(7, p.nuitsGratuites || 0));
  const partNuitsPayantes = (7 - gratuites) / 7;
  const hebergementJour = p.mode === 'van'
    ? (b.hebergement + b.supplement * Math.max(0, adultes + enfants - 2)) * partNuitsPayantes
    : b.hebergement * (adultes + 0.5 * enfants) * partNuitsPayantes;
  const parJour = {
    hebergement: arrondir(hebergementJour),
    alimentation: arrondir(b.nourriture * (adultes + 0.7 * enfants)),
    transport: arrondir(b.transport * (adultes + 0.5 * enfants)
      + (p.mode === 'van' && !p.vehiculePersonnel ? b.location : 0) + b.carburant),
    activites: arrondir(b.activites * (adultes + 0.6 * enfants)),
  };
  const totalJourBrut = hebergementJour + b.nourriture * (adultes + 0.7 * enfants)
    + b.transport * (adultes + 0.5 * enfants) + (p.mode === 'van' && !p.vehiculePersonnel ? b.location : 0)
    + b.carburant + b.activites * (adultes + 0.6 * enfants);
  const totalJour = arrondir(totalJourBrut);
  const postes: BudgetPostes = {
    alimentation: String(arrondir(parJour.alimentation * duree)),
    transport: String(arrondir(parJour.transport * duree)),
    hebergement: String(arrondir(parJour.hebergement * duree)),
    activites: String(arrondir(parJour.activites * duree)),
    imprevus: String(arrondir(totalJourBrut * duree * 0.1)),
  };
  return {
    parJour, totalJour, duree, postes,
    totalSejour: arrondir(totalJourBrut * duree),
    totalAvecImprevus: arrondir(totalJourBrut * duree * 1.1),
    parPersonneJour: arrondir(totalJourBrut / Math.max(1, adultes + enfants)),
    voyageursTotal: adultes + enfants + bebes, voyageursBudget: adultes + enfants, bebesNonComptes: bebes,
    comprend: b.comprend,
  };
}
