import { type UniversId } from './content';
import { CATALOGUE, type EntreeCatalogue, type Priorite } from './catalogue';

/**
 * Liste de matériel fiable + lot 1 catalogue Nomadly (base Excel 461,
 * doublon drap de sac fusionné, 460 entrées dans catalogue.ts).
 * Règle Franck : jamais la checklist complète par défaut. Première liste
 * courte, moins de 50 lignes agrégées, indispensables du profil seulement,
 * catégories repliées côté interface. Le reste du catalogue s'ouvre par
 * niveaux : indispensables complémentaires, recommandés, selon conditions,
 * confort. Zéro ligne non concernée : bébé 0 à 3 ans, petit 4 à 7 ans,
 * adolescent 8 à 16 ans, animal chien ou chat seulement si déclaré.
 * Dates, durée, météo habituelle honnête et lessive tous les 4 jours
 * restent la logique existante. Mission Noma courte, une ligne par enfant.
 */

export type Saison = 'chaleur' | 'mi-saison' | 'froid';
export type Niveau = 'essentiel' | Priorite;
export type EspeceAnimal = 'chien' | 'chat';

export interface LigneListe {
  objet: string;
  qui: string;
  quantite: number;
  detail?: string;
  cle: string;
  enfant: boolean;
  objetMission?: string;
  commun?: boolean;
  categorie: string;
  niveau: Niveau;
  precision?: string;
}

export const LESSIVE_JOURS = 4;
export const MAX_LIGNES_ESSENTIELLES = 44;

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
  /** Enfants de 4 à 16 ans. Les bébés 0 à 3 ans sont comptés à part. */
  enfants: number;
  agesEnfants?: number[];
  bebes?: number;
  animal?: { espece: EspeceAnimal; nombre: number } | null;
  objetsEnfant: string[];
  prenomExplorateur?: string;
  prenomsAdultes?: string[]; prenomsEnfants?: string[];
  attributions?: Record<string, string>;
  profil?: 'seul' | 'amis' | 'famille';
  conditions?: { bivouac?: boolean; location?: boolean; etranger?: boolean };
}

const MODE_LETTRE: Record<UniversId, string> = { velo: 'v', van: 'c', rando: 'r' };

/** Essentiels du voyage, ordre de remplissage de la première liste.
 * Le reste des indispensables part en niveau progressif, pas par défaut. */
const ESSENTIELS_PROFIL = [
  'N374', 'N375', 'N376', 'N378', 'N384', // bébé
  'N389', 'N388', 'N433', 'N387', 'N390', 'N452', 'N416', 'N395', 'N391', 'N422', 'N456', // animal
  'N354', 'N355', 'N358', 'N359', 'N365', 'N366', 'N361', // enfant
];
const ESSENTIELS_MODE: Record<UniversId, string[]> = {
  velo: ['N134', 'N124', 'N125', 'N137', 'N146', 'N151', 'N154', 'N162', 'N165', 'N163', 'N166', 'N309', 'N266', 'N268'],
  van: ['N010', 'N011', 'N012', 'N025', 'N190', 'N191', 'N197', 'N228', 'N229', 'N230', 'N212', 'N214', 'N219', 'N223', 'N294'],
  rando: ['N127', 'N246', 'N310', 'N105', 'N252', 'N255', 'N250', 'N266', 'N268'],
};
const ESSENTIELS_COMMUNS = [
  'N001', 'N002', 'N004', 'N006', 'N026', 'N038', 'N049', 'N051', 'N116', 'N122', 'N108',
  'N063', 'N064', 'N065', 'N067', 'N085',
  'N095', 'N096', 'N097', 'N102', 'N100', 'N101', 'N110',
  'N279', 'N280', 'N281', 'N305', 'N308', 'N315', 'N319', 'N324', 'N396', 'N400',
];

interface Profil {
  adultes: number; enfants: number; petits: number; adolescents: number;
  bebes: number; animaux: number; espece: EspeceAnimal | null; voyageurs: number;
}

function profilDe(p: ParamsListe): Profil {
  const ages = Array.from({ length: p.enfants }, (_, i) => {
    const a = p.agesEnfants?.[i];
    return Number.isFinite(a) ? Math.min(16, Math.max(4, Math.round(a as number))) : 6;
  });
  const bebes = Math.max(0, Math.min(6, p.bebes ?? 0));
  const animaux = p.animal ? Math.max(1, Math.min(6, p.animal.nombre)) : 0;
  return {
    adultes: Math.max(1, p.adultes), enfants: p.enfants,
    petits: ages.filter((a) => a <= 7).length,
    adolescents: ages.filter((a) => a >= 8).length,
    bebes, animaux, espece: p.animal?.espece ?? null,
    voyageurs: Math.max(1, p.adultes) + p.enfants + bebes,
  };
}

/** Zéro ligne non concernée : mode, public, espèce, âge, saison. */
const CONDITIONS_STRUCTUREES: Record<string, 'bivouac' | 'location' | 'etranger'> = {
  N083: 'bivouac', N306: 'bivouac', N314: 'bivouac',
  N013: 'location',
  N014: 'etranger', N020: 'etranger', N023: 'etranger', N213: 'etranger',
  N322: 'etranger', N420: 'etranger', N421: 'etranger',
};
function concerne(e: EntreeCatalogue, universId: UniversId, profil: Profil, saison: Saison,
  conditions?: ParamsListe['conditions']): boolean {
  const condition = CONDITIONS_STRUCTUREES[e.id];
  if (condition && !conditions?.[condition]) return false;
  if (!e.modes.includes(MODE_LETTRE[universId])) return false;
  if (e.condition === 'chaleur' && saison !== 'chaleur') return false;
  if (e.condition === 'froid' && saison === 'chaleur') return false;
  switch (e.public) {
    case 'bebe': return profil.bebes > 0;
    case 'petit': return profil.petits > 0;
    case 'adolescent': return profil.adolescents > 0 || e.portee === 'adulte';
    case 'enfant': return profil.enfants > 0;
    case 'chien': return profil.espece === 'chien';
    case 'chat': return profil.espece === 'chat';
    case 'animal': return profil.animaux > 0;
    case 'plusieurs': return profil.voyageurs > 1;
    default: return true;
  }
}

function nombrePortee(e: EntreeCatalogue, profil: Profil): number {
  switch (e.portee) {
    case 'adulte': return profil.adultes + (e.public === 'adolescent' ? profil.adolescents : 0);
    case 'voyageur': return profil.adultes + profil.enfants;
    case 'enfant': return e.public === 'petit' ? profil.petits : e.public === 'adolescent' ? profil.adolescents : profil.enfants;
    case 'bebe': return profil.bebes;
    case 'animal': return profil.animaux;
    default: return 1;
  }
}

const LIBELLE_PORTEE: Record<string, string> = {
  commun: 'pour le groupe', adulte: 'par adulte', voyageur: 'par adulte et enfant de 4 à 16 ans, bébé à part',
  enfant: 'par enfant', bebe: 'par bébé', animal: 'par animal',
};

export function genererListe(p: ParamsListe) {
  const duree = dureeJours(p.depart, p.retour);
  const { saison, libelle } = saisonHabituelle(p.destination, p.depart);
  const profil = profilDe(p);
  const tenues = Math.max(1, Math.min(LESSIVE_JOURS, duree));
  const missionEnfant = profil.enfants > 0 ? filtrerMissionMeteo(p.objetsEnfant, saison) : [];
  const missionBas = missionEnfant.map((o) => o.toLowerCase().replace(/^(ta|ton|tes)\s+/, ''));

  let compteurCommun = 0;
  const versLigne = (e: EntreeCatalogue, niveau: Niveau): LigneListe | null => {
    const labelBas = e.objet.toLowerCase();
    const dansMission = missionBas.some((m) => labelBas.includes(m) || m.includes(labelBas.replace(/ enfant$/, '')));
    // L'objet de mission enfant couvre déjà les enfants : pas de doublon.
    if (dansMission && e.portee === 'enfant') return null;
    const cle = `${p.universId}|catalogue|${e.id}`;
    const n = nombrePortee(e, profil);
    const baseExacte = e.quantiteBase.match(/^(\d+)(?:\s*\+\s*(\d+))?(?:\s|$)/);
    const base = baseExacte ? Number(baseExacte[1]) + Number(baseExacte[2] ?? 0) : Number.NaN;
    const vetementRotation = ['N095', 'N096', 'N097', 'N102'].includes(e.id);
    let qui: string;
    let quantite: number;
    let detail: string;
    if (e.portee === 'commun') {
      const rang = compteurCommun++ % profil.adultes;
      const defaut = p.prenomsAdultes?.[rang]?.trim() || (profil.voyageurs <= 1 ? 'Toi'
        : p.profil === 'amis' ? `Voyageur ${rang + 1}` : `Parent ${rang + 1}`);
      const responsables = profil.voyageurs <= 1 ? ['Toi']
        : [...Array.from({ length: profil.adultes }, (_, i) => p.prenomsAdultes?.[i]?.trim() || (p.profil === 'amis' ? `Voyageur ${i + 1}` : `Parent ${i + 1}`)),
           ...Array.from({ length: profil.enfants }, (_, i) => i).filter((i) => p.profil === 'famille' && (p.agesEnfants?.[i] ?? 6) >= 8).map((i) => p.prenomsEnfants?.[i]?.trim() || `Enfant ${i + 1}`)];
      const attribue = p.attributions?.[cle];
      qui = attribue && responsables.includes(attribue) ? attribue : defaut;
      quantite = Number.isFinite(base) ? base : 1;
      detail = `${e.quantiteBase} ${LIBELLE_PORTEE.commun}`;
    } else if (dansMission && e.portee === 'voyageur') {
      qui = 'Adultes'; quantite = profil.adultes; detail = '1 par adulte, enfants en mission';
    } else {
      qui = e.portee === 'adulte' ? 'Adultes' : e.portee === 'voyageur' ? 'Chaque voyageur'
        : e.portee === 'enfant' ? 'Enfants' : e.portee === 'bebe' ? 'Bébé' : 'Animal';
      quantite = vetementRotation ? n * tenues : n * (Number.isFinite(base) ? base : 1);
      detail = vetementRotation
        ? `${tenues} par personne, lessive tous les ${LESSIVE_JOURS} jours`
        : `${e.quantiteBase} ${LIBELLE_PORTEE[e.portee]}`;
    }
    return {
      objet: e.objet, qui, quantite, detail, cle, enfant: false,
      commun: e.portee === 'commun', categorie: e.categorie, niveau,
      precision: e.precision || undefined,
    };
  };

  const eligibles = CATALOGUE.filter((e) => concerne(e, p.universId, profil, saison, p.conditions));
  const parId = new Map(eligibles.map((e) => [e.id, e]));
  const lignesMission: LigneListe[] = [];
  for (let i = 0; i < profil.enfants; i += 1) {
    const qui = p.prenomsEnfants?.[i]?.trim() || (i === 0 && p.prenomExplorateur?.trim()
      ? `Enfant 1, explorateur ${p.prenomExplorateur.trim()}` : `Enfant ${i + 1}`);
    missionEnfant.forEach((objet) => lignesMission.push({
      objet, qui, quantite: 1, cle: `${p.universId}|enfant${i + 1}|${objet}`,
      enfant: true, objetMission: objet, categorie: 'Mission Noma', niveau: 'essentiel',
    }));
  }

  // Première liste : essentiels du profil, du mode, puis communs, plafonnée
  // mission comprise. Le reste des indispensables reste accessible après.
  const plafond = Math.max(10, MAX_LIGNES_ESSENTIELLES - lignesMission.length);
  const ordreEssentiel = [...ESSENTIELS_PROFIL, ...ESSENTIELS_MODE[p.universId], ...ESSENTIELS_COMMUNS];
  const essentiels: LigneListe[] = [];
  const idsEssentiels = new Set<string>();
  for (const id of ordreEssentiel) {
    if (essentiels.length >= plafond) break;
    const e = parId.get(id);
    if (!e || e.priorite !== 'indispensable' || idsEssentiels.has(id)) continue;
    const ligne = versLigne(e, 'essentiel');
    if (ligne) { essentiels.push(ligne); idsEssentiels.add(id); }
  }
  // Compléter avec les autres indispensables du profil si la place le permet.
  for (const e of eligibles) {
    if (essentiels.length >= plafond) break;
    if (e.priorite !== 'indispensable' || idsEssentiels.has(e.id)) continue;
    if (e.portee === 'commun' && e.categorie === 'À faire avant le départ') continue;
    const ligne = versLigne(e, 'essentiel');
    if (ligne) { essentiels.push(ligne); idsEssentiels.add(e.id); }
  }

  const niveaux: Record<Niveau, LigneListe[]> = {
    essentiel: [...essentiels, ...lignesMission],
    indispensable: [], recommande: [], conditions: [], confort: [],
  };
  for (const e of eligibles) {
    if (idsEssentiels.has(e.id)) continue;
    const ligne = versLigne(e, e.priorite);
    if (ligne) niveaux[e.priorite].push(ligne);
  }

  return {
    lignes: niveaux.essentiel, niveaux, duree, saison,
    libelleMeteo: libelle, tenues, profil,
    totalCatalogue: eligibles.length,
  };
}
