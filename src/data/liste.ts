import { UNIVERS, type UniversId } from './content';

/**
 * Lot 1 (débrief Bruno, points 13 à 20, A3 A4 A5) : liste de matériel
 * fiable. Dates de départ et retour, durée calculée, météo habituelle
 * estimée selon destination et période (pas une prévision), quantités
 * par personne avec lessive tous les 4 jours par défaut, zéro doublon,
 * une ligne par enfant.
 */

export type Saison = 'chaleur' | 'mi-saison' | 'froid';

export interface LigneListe {
  objet: string;
  qui: string;
  quantite: number;
  detail?: string;
  cle: string;
  enfant: boolean;
  /** Objet de mission enfant (source unique avec la mission Noma). */
  objetMission?: string;
  /** Ligne commune réattribuable à un autre voyageur. */
  commun?: boolean;
}

export const LESSIVE_JOURS = 4;

export function dureeJours(depart: string, retour: string): number {
  const d = Date.parse(depart);
  const r = Date.parse(retour);
  if (!Number.isFinite(d) || !Number.isFinite(r)) return 7;
  return Math.min(60, Math.max(1, Math.round((r - d) / 86400000) + 1));
}

const SUD = ['séville', 'seville', 'algarve', 'lisbonne', 'lisboa', 'portugal', 'espagne', 'andalousie', 'maroc', 'sicile', 'sardaigne', 'grèce', 'grece', 'malte', 'canaries', 'baléares', 'baleares', 'faro', 'quarteira', 'tavira', 'lagos', 'malaga', 'valence', 'alicante', 'murcie', 'grenade', 'cordoue', 'cadix'];
const NORD_MONTAGNE = ['alpes', 'pyrénées', 'pyrenees', 'chamonix', 'annecy', 'grenoble', 'briançon', 'briancon', 'vosges', 'jura', 'auvergne', 'norvège', 'norvege', 'suède', 'suede', 'finlande', 'islande', 'écosse', 'ecosse', 'irlande', 'bretagne', 'normandie', 'lille', 'dunkerque'];

/** Météo habituelle estimée, honnête : une tendance de saison, jamais une prévision. */
export function saisonHabituelle(destination: string, depart: string): { saison: Saison; libelle: string } {
  const mois = Number(depart.slice(5, 7)) || new Date().getMonth() + 1;
  const dest = destination.toLowerCase();
  const sud = SUD.some((m) => dest.includes(m));
  const nord = NORD_MONTAGNE.some((m) => dest.includes(m));
  let saison: Saison;
  if (sud) saison = mois >= 6 && mois <= 9 ? 'chaleur' : mois === 5 || mois === 10 ? 'mi-saison' : 'froid';
  else if (nord) saison = mois >= 7 && mois <= 8 ? 'mi-saison' : 'froid';
  else saison = mois >= 7 && mois <= 8 ? 'chaleur' : mois >= 5 && mois <= 9 ? 'mi-saison' : 'froid';
  const libelle = saison === 'chaleur'
    ? 'Chaleur habituelle à cette période : casquette et crème solaire, pas de bonnet ni de pull chaud systématique.'
    : saison === 'froid'
      ? 'Saison fraîche habituelle à cette période : bonnet, veste chaude et gants plutôt que casquette.'
      : 'Mi-saison habituelle à cette période : couches, veste légère et pull léger.';
  return { saison, libelle };
}

/** Objets de mission enfant adaptés à la saison, sans casquette en hiver ni pull chaud en pleine chaleur. */
export function filtrerMissionMeteo(objets: string[], saison: Saison): string[] {
  const out = objets.filter((o) => {
    const bas = o.toLowerCase();
    if (bas.includes('casquette')) return saison === 'chaleur';
    if (bas.includes('pull chaud')) return saison !== 'chaleur';
    return true;
  });
  if (saison === 'froid' && !out.some((o) => o.toLowerCase().includes('bonnet'))) out.push('Ton bonnet');
  return out;
}

export interface ParamsListe {
  universId: UniversId;
  destination: string;
  depart: string;
  retour: string;
  adultes: number;
  enfants: number;
  objetsEnfant: string[];
  prenomExplorateur?: string;
  attributions?: Record<string, string>;
}

export function genererListe(p: ParamsListe): { lignes: LigneListe[]; duree: number; saison: Saison; libelleMeteo: string; tenues: number } {
  const u = UNIVERS[p.universId];
  const duree = dureeJours(p.depart, p.retour);
  const { saison, libelle } = saisonHabituelle(p.destination, p.depart);
  const voyageurs = p.adultes + p.enfants;
  // Lessive tous les 4 jours par défaut : rotation de 4 tenues maximum.
  const tenues = Math.max(1, Math.min(LESSIVE_JOURS, duree));
  const lignes: LigneListe[] = [];
  const vues = new Set<string>();
  const ajouter = (l: LigneListe) => {
    const cleDoublon = `${l.qui.toLowerCase()}|${l.objet.toLowerCase()}`;
    if (vues.has(cleDoublon)) return;
    vues.add(cleDoublon);
    lignes.push(l);
  };

  // Commun : réparti entre les adultes, réattribuable ensuite.
  u.commun.forEach((objet, i) => {
    const cle = `${p.universId}|commun|${objet}`;
    const qui = p.attributions?.[cle] ?? `Parent ${(i % Math.max(1, p.adultes)) + 1}`;
    ajouter({ objet, qui, quantite: 1, cle, enfant: false, commun: true });
  });
  ajouter({ objet: 'Gel douche', qui: p.attributions?.[`${p.universId}|commun|Gel douche`] ?? 'Parent 1', quantite: 1, cle: `${p.universId}|commun|Gel douche`, enfant: false, commun: true });

  // Par personne, adultes seulement pour ce que les enfants ont en mission
  // (gourde, casque) : sinon doublons entre « chaque voyageur » et enfant.
  const missionEnfant = p.enfants > 0 ? filtrerMissionMeteo(p.objetsEnfant, saison) : [];
  const missionBas = missionEnfant.map((o) => o.toLowerCase().replace(/^(ta|ton|tes)\s+/, ''));
  u.parPersonne.forEach((objet) => {
    if (objet === 'Tenue de rechange') return; // fusionnée dans les tenues ci-dessous
    const dansMission = missionBas.some((m) => objet.toLowerCase().includes(m) || m.includes(objet.toLowerCase()));
    if (dansMission && p.enfants > 0) {
      ajouter({ objet, qui: 'Adultes', quantite: p.adultes, detail: '1 par adulte', cle: `${p.universId}|adultes|${objet}`, enfant: false });
    } else {
      ajouter({ objet, qui: 'Chaque voyageur', quantite: voyageurs, detail: '1 par personne', cle: `${p.universId}|chaque|${objet}`, enfant: false });
    }
  });

  // Vêtements : une seule logique, quantités par personne selon durée et lessive.
  const vetements: [string, string][] = [
    ['Tenues complètes', `${tenues} par personne, lessive tous les ${LESSIVE_JOURS} jours`],
    ['Sous-vêtements', `${tenues} par personne`],
    ['Chaussettes', `${tenues} paires par personne`],
    ['T-shirts', `${tenues} par personne`],
  ];
  vetements.forEach(([objet, detail]) =>
    ajouter({ objet, qui: 'Chaque voyageur', quantite: voyageurs, detail, cle: `${p.universId}|chaque|${objet}`, enfant: false }));

  // Météo habituelle, adultes (les enfants ont l'équivalent en mission).
  const meteoAdultes = saison === 'chaleur'
    ? ['Casquette ou chapeau', 'Crème solaire']
    : saison === 'froid'
      ? ['Bonnet', 'Veste chaude', 'Gants']
      : ['Veste légère ou coupe-vent', 'Pull léger'];
  meteoAdultes.forEach((objet) =>
    ajouter({ objet, qui: p.enfants > 0 ? 'Adultes' : 'Chaque voyageur', quantite: p.enfants > 0 ? p.adultes : voyageurs, detail: '1 par personne', cle: `${p.universId}|meteo|${objet}`, enfant: false }));

  ajouter({ objet: 'Trousse de toilette', qui: 'Chaque voyageur', quantite: voyageurs, detail: '1 par personne', cle: `${p.universId}|chaque|Trousse de toilette`, enfant: false });

  // Une ligne par enfant, avec le prénom de son explorateur si choisi.
  for (let i = 0; i < p.enfants; i += 1) {
    const qui = i === 0 && p.prenomExplorateur?.trim()
      ? `Enfant 1, explorateur ${p.prenomExplorateur.trim()}`
      : `Enfant ${i + 1}`;
    missionEnfant.forEach((objet) =>
      ajouter({ objet, qui, quantite: 1, cle: `${p.universId}|enfant${i + 1}|${objet}`, enfant: true, objetMission: objet }));
  }

  return { lignes, duree, saison, libelleMeteo: libelle, tenues };
}
