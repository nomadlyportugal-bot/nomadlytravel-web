import type { UniversId } from './content';

/** Lot 4, débrief Bruno points 19, 21, 22, A6, décision Franck :
 * l'enfant propose des objets plaisir en mission, les parents valident ou
 * refusent dans leur partie. Validé : l'objet entre dans la liste et la
 * mission. Refusé : il n'y entre pas, message doux côté enfant.
 * Les objets imposés par les parents ne changent pas. */
export type StatutProposition = 'attente' | 'validee' | 'refusee';
export interface Proposition {
  id: string;
  univers: UniversId;
  objet: string;
  statut: StatutProposition;
}

export const MAX_OBJETS_MISSION = 12;

/** Idées plaisir proposées à l'enfant, en plus du champ libre. */
export const IDEES_PLAISIR = ['Mon doudou', 'Mon livre', 'Mes jumelles', 'Mon jeu de cartes'] as const;

const normaliser = (o: string) => o.trim().toLowerCase().replace(/\s+/g, ' ');

/** Ne jamais laisser un enfant mettre ses coordonnées dans une proposition partagée. */
export const propositionContientCoordonnees = (objet: string) =>
  /[^\s@]+@[^\s@]+\.[^\s@]+|https?:\/\/|www\.|(?:\+?\d[\s.-]?){8,}/i.test(objet);

/** L'enfant propose : refusé si vide, déjà en mission, ou déjà en attente. */
export function proposerObjet(
  propositions: Proposition[], objetsMission: string[], univers: UniversId, objetBrut: string,
): Proposition[] {
  const objet = objetBrut.trim().replace(/\s+/g, ' ').slice(0, 40);
  if (!objet || propositionContientCoordonnees(objet)) return propositions;
  const cle = normaliser(objet);
  if (objetsMission.some((o) => normaliser(o) === cle)) return propositions;
  if (propositions.some((p) => p.univers === univers && p.statut === 'attente' && normaliser(p.objet) === cle)) return propositions;
  const id = `prop-${univers}-${cle.replace(/[^a-z0-9]+/g, '-')}-${propositions.length}`;
  return [...propositions, { id, univers, objet, statut: 'attente' as const }].slice(-20);
}

/** Les parents décident. Validé : l'objet rejoint les objets de mission
 * (source unique liste parents + mission enfant), dans la limite du sac. */
export function deciderProposition(
  propositions: Proposition[], objetsMission: string[], id: string, valide: boolean,
): { propositions: Proposition[]; objetsMission: string[] } {
  const prop = propositions.find((p) => p.id === id && p.statut === 'attente');
  if (!prop) return { propositions, objetsMission };
  if (!valide) {
    return {
      propositions: propositions.map((p) => (p.id === id ? { ...p, statut: 'refusee' as const } : p)),
      objetsMission,
    };
  }
  const deja = objetsMission.some((o) => normaliser(o) === normaliser(prop.objet));
  if (!deja && objetsMission.length >= MAX_OBJETS_MISSION) return { propositions, objetsMission };
  return {
    propositions: propositions.map((p) => (p.id === id ? { ...p, statut: 'validee' as const } : p)),
    objetsMission: deja ? objetsMission : [...objetsMission, prop.objet],
  };
}

/** Nettoyage des propositions relues de la session d'onglet. */
export function propositionsValides(brut: unknown): Proposition[] {
  if (!Array.isArray(brut)) return [];
  return brut
    .filter((p): p is Proposition => !!p && typeof p === 'object'
      && typeof (p as Proposition).id === 'string'
      && typeof (p as Proposition).objet === 'string'
      && ['velo', 'van', 'rando'].includes((p as Proposition).univers)
      && ['attente', 'validee', 'refusee'].includes((p as Proposition).statut))
    .slice(-20)
    .filter((p) => !propositionContientCoordonnees(p.objet))
    .map((p) => ({ id: p.id.slice(0, 60), univers: p.univers, objet: p.objet.slice(0, 40), statut: p.statut }));
}
