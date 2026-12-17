/**
 * Budget du voyage par postes (débrief Bruno, point 23 / A2).
 * Prévu par poste, dépenses ajoutées pendant le voyage, dépensé, reste,
 * coût par voyageur et comparaison prévu / dépensé par poste.
 * Démonstration locale : rien n'est envoyé, tout reste dans l'onglet.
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
