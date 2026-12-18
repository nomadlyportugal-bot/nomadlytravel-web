import { POSTES, budgetPostesVide, parseMontant, type BudgetPostes, type Depense, type PosteId } from './budget';
import type { UniversId } from './content';
import type { LigneListe, Niveau } from './liste';
import { propositionsValides, type Proposition } from './propositions';
import { normaliserEmailAdulte } from './partage';

/** Lot B : forme versionnée du voyage sauvegardé sur le compte.
 * Le snapshot permet une restauration exacte sur un autre appareil.
 * Les tables packing_items, trip_expenses et trip_participants reçoivent
 * en miroir les lignes utiles à l'export et aux lots suivants. */
export type ProfilVoyageSnapshot = 'seul' | 'amis' | 'famille';
export interface AssistantSnapshot {
  etape: number; profil: ProfilVoyageSnapshot; destination: string; duree: number;
  lessive: 'oui' | 'non'; depart: string; retour: string;
  adultes: number; enfants: number; agesEnfants: number[]; bebes: number;
  prenomsAdultes: string[]; emailsAdultes: string[]; prenomsEnfants: string[];
  animalEspece: '' | 'chien' | 'chat'; animalNombre: number;
  conditions: { bivouac: boolean; location: boolean; etranger: boolean };
  budget: string; coches: string[]; attributions: Record<string, string>;
  budgetPostes: BudgetPostes; depenses: Depense[];
}
export interface EtapeVoyage { id: string; nom: string; type: string; date: string; note: string; faite: boolean; }
export interface EntreeCarnet { id: string; titre: string; texte: string; humeur: string; date: string; }
export interface VoyageSnapshot {
  version: 1;
  etapes: EtapeVoyage[];
  carnet: EntreeCarnet[];
  rappelsFaits: string[];
  universId: UniversId;
  explorateur: string;
  ageEnfant: number;
  prenom: string;
  objetsEnfant: Record<UniversId, string[]>;
  objetsFaits: Record<UniversId, string[]>;
  propositions: Proposition[];
  assistant: AssistantSnapshot;
  niveauxOuverts: Niveau[];
}

const texte = (v: unknown, max: number, defaut = '') =>
  typeof v === 'string' ? v.slice(0, max) : defaut;
const entier = (v: unknown, min: number, max: number, defaut: number) =>
  Number.isInteger(v) ? Math.min(max, Math.max(min, v as number)) : defaut;
const listeTextes = (v: unknown, maxItems: number, maxTexte: number) =>
  Array.isArray(v) ? v.filter((x) => typeof x === 'string').map((x) => x.slice(0, maxTexte)).slice(0, maxItems) : [];

export function validerVoyageSnapshot(brut: unknown): VoyageSnapshot | null {
  if (!brut || typeof brut !== 'object') return null;
  const s = brut as Record<string, any>;
  const a = s.assistant;
  if (!a || typeof a !== 'object') return null;
  const universId: UniversId = ['velo', 'van', 'rando'].includes(s.universId) ? s.universId : 'velo';
  const objets = (v: any): Record<UniversId, string[]> => ({
    velo: listeTextes(v?.velo, 12, 60), van: listeTextes(v?.van, 12, 60), rando: listeTextes(v?.rando, 12, 60),
  });
  const depenses: Depense[] = Array.isArray(a.depenses) ? a.depenses
    .filter((d: any) => d && POSTES.some((p) => p.id === d.poste) && Number.isFinite(d.montant) && d.montant > 0)
    .slice(0, 100)
    .map((d: any, i: number) => ({
      id: texte(d.id, 40, `depense-${i}`), poste: d.poste as PosteId,
      libelle: texte(d.libelle, 60, 'Dépense'),
      montant: Math.min(999999, Math.round(d.montant * 100) / 100),
    })) : [];
  const profil = ['seul', 'amis', 'famille'].includes(a.profil) ? a.profil : 'famille';
  const adultesBrut = entier(a.adultes, 1, 10, 1);
  const enfantsBrut = entier(a.enfants, 0, 10, 0);
  const bebesBrut = entier(a.bebes, 0, 6, 0);
  const adultes = profil === 'seul' ? 1 : profil === 'amis' ? Math.max(2, adultesBrut) : adultesBrut;
  const enfants = profil === 'famille' ? enfantsBrut : 0;
  const agesBruts = Array.isArray(a.agesEnfants)
    ? a.agesEnfants.filter((x: unknown) => Number.isInteger(x)).map((x: number) => Math.min(16, Math.max(4, x))) : [];
  const agesEnfants = Array.from({ length: enfants }, (_, i) => agesBruts[i] ?? (i === 0 ? 6 : 12));
  const etapes: EtapeVoyage[] = Array.isArray(s.etapes) ? s.etapes.filter((e:any)=>e&&typeof e.nom==='string'&&e.nom.trim()).slice(0,50).map((e:any,i:number)=>({id:texte(e.id,50,`etape-${i}`),nom:texte(e.nom,80),type:['Départ','Pause','Étape du soir','Arrivée','Activité'].includes(e.type)?e.type:'Étape du soir',date:texte(e.date,10),note:texte(e.note,240),faite:e.faite===true})) : [];
  const carnet: EntreeCarnet[] = Array.isArray(s.carnet) ? s.carnet.filter((e:any)=>e&&typeof e.titre==='string'&&e.titre.trim()).slice(0,100).map((e:any,i:number)=>({id:texte(e.id,50,`carnet-${i}`),titre:texte(e.titre,90),texte:texte(e.texte,2000),humeur:texte(e.humeur,30,'Joie'),date:texte(e.date,10)})) : [];
  return {
    version: 1,
    etapes, carnet, rappelsFaits: listeTextes(s.rappelsFaits,100,80),
    universId,
    explorateur: ['garcon-brun', 'fille-brune', 'fille-blonde', 'garcon-noir'].includes(s.explorateur) ? s.explorateur : 'garcon-brun',
    ageEnfant: entier(s.ageEnfant, 4, 16, 6),
    prenom: texte(s.prenom, 30),
    objetsEnfant: objets(s.objetsEnfant),
    objetsFaits: objets(s.objetsFaits),
    propositions: propositionsValides(s.propositions),
    niveauxOuverts: Array.isArray(s.niveauxOuverts)
      ? s.niveauxOuverts.filter((n: unknown): n is Niveau => ['indispensable', 'recommande', 'conditions', 'confort'].includes(n as string)).slice(0, 4)
      : [],
    assistant: {
      etape: entier(a.etape, 0, 5, 5),
      profil,
      destination: texte(a.destination, 80), duree: entier(a.duree, 1, 60, 7),
      lessive: a.lessive === 'non' ? 'non' : 'oui',
      depart: texte(a.depart, 10), retour: texte(a.retour, 10),
      adultes, enfants, agesEnfants,
      prenomsAdultes: Array.from({ length: adultes }, (_, i) => texte(Array.isArray(a.prenomsAdultes) ? a.prenomsAdultes[i] : '', 30)),
      emailsAdultes: Array.from({ length: adultes }, (_, i) => normaliserEmailAdulte(Array.isArray(a.emailsAdultes) ? a.emailsAdultes[i] : '')),
      prenomsEnfants: Array.from({ length: enfants }, (_, i) => texte(Array.isArray(a.prenomsEnfants) ? a.prenomsEnfants[i] : '', 30)),
      bebes: profil === 'famille' ? bebesBrut : 0,
      animalEspece: a.animalEspece === 'chien' || a.animalEspece === 'chat' ? a.animalEspece : '',
      animalNombre: entier(a.animalNombre, 1, 6, 1),
      conditions: {
        bivouac: a.conditions?.bivouac === true,
        location: a.conditions?.location === true,
        etranger: a.conditions?.etranger === true,
      },
      budget: texte(a.budget, 20), coches: listeTextes(a.coches, 600, 160),
      attributions: a.attributions && typeof a.attributions === 'object'
        ? Object.fromEntries(Object.entries(a.attributions).filter(([, v]) => typeof v === 'string').slice(0, 300).map(([k, v]) => [k.slice(0, 160), (v as string).slice(0, 60)])) : {},
      budgetPostes: Object.fromEntries(POSTES.map((p) => [p.id, texte(a.budgetPostes?.[p.id], 12)])) as BudgetPostes,
      depenses,
    },
  };
}

export function snapshotDepuisListeLocale(brut: unknown, base: VoyageSnapshot): VoyageSnapshot | null {
  if (!brut || typeof brut !== 'object') return null;
  const l = brut as Record<string, any>;
  return validerVoyageSnapshot({
    ...base,
    etapes: l.etapes ?? base.etapes,
    carnet: l.carnet ?? base.carnet,
    rappelsFaits: l.rappelsFaits ?? base.rappelsFaits,
    universId: l.universId,
    niveauxOuverts: l.niveauxOuverts,
    assistant: {
      ...base.assistant,
      etape: 5, profil: l.profil, destination: l.destination, depart: l.depart, retour: l.retour,
      adultes: l.adultes, enfants: l.enfants, agesEnfants: l.agesEnfants, bebes: l.bebes,
      prenomsAdultes: l.prenomsAdultes,
      // La liste locale ne stocke volontairement aucun e-mail adulte ([]).
      // Elle ne doit jamais écraser la saisie courante adult-1 : e-mail
      // local valide s'il existe, sinon celui du snapshot courant.
      emailsAdultes: Array.from(
        { length: Math.max(base.assistant.emailsAdultes.length, Array.isArray(l.emailsAdultes) ? l.emailsAdultes.length : 0) },
        (_, i) => normaliserEmailAdulte(Array.isArray(l.emailsAdultes) ? l.emailsAdultes[i] : '')
          || normaliserEmailAdulte(base.assistant.emailsAdultes[i]),
      ),
      prenomsEnfants: l.prenomsEnfants,
      animalEspece: l.animalEspece, animalNombre: l.animalNombre, conditions: l.conditions,
      coches: l.coches, attributions: l.attributions,
      budgetPostes: l.budgetPostes ?? budgetPostesVide(),
    },
  });
}

export const titreVoyage = (s: VoyageSnapshot) => {
  const mode = s.universId === 'velo' ? 'À vélo' : s.universId === 'van' ? 'En van / camping-car' : 'En rando';
  return `${mode}${s.assistant.destination ? ` vers ${s.assistant.destination}` : ''}`.slice(0, 120);
};
export const budgetTotalVoyage = (s: VoyageSnapshot) =>
  Math.round(POSTES.reduce((total, p) => total + parseMontant(s.assistant.budgetPostes[p.id]), 0) * 100) / 100;

export function lignesVersPackingItems(lignes: LigneListe[], estCochee: (l: LigneListe) => boolean) {
  const vues = new Set<string>();
  return lignes.filter((l) => !vues.has(l.cle) && vues.add(l.cle)).slice(0, 600).map((l) => ({
    title: l.objet.slice(0, 160),
    subtitle: [
      l.qui ? `Qui : ${l.qui.slice(0, 60)}` : '',
      Math.max(1, Math.min(999, Math.round(l.quantite) || 1)) > 1
        ? `Quantité ${Math.max(1, Math.min(999, Math.round(l.quantite) || 1))}` : '',
      l.detail ?? '', l.niveau, l.enfant ? 'Mission enfant' : '', l.objetMission ?? '',
    ].filter(Boolean).join(' · ').slice(0, 240) || null,
    category: (l.categorie || 'Autre').slice(0, 80),
    assigned_to_id: null,
    is_checked: estCochee(l),
    from_noma: Boolean(l.enfant),
  }));
}
export function depensesVersTripExpenses(s: VoyageSnapshot) {
  const prevues = POSTES.map((poste) => ({
    category: poste.id,
    planned_amount: Math.round(parseMontant(s.assistant.budgetPostes[poste.id]) * 100) / 100,
    spent_amount: 0,
    day_label: 'Prévu',
    note: poste.label.slice(0, 120),
  })).filter((d) => d.planned_amount > 0);
  const reelles = s.assistant.depenses.map((d) => ({
    category: d.poste,
    planned_amount: 0,
    spent_amount: Math.round(d.montant * 100) / 100,
    day_label: 'Dépense',
    note: d.libelle.slice(0, 120),
  }));
  return [...prevues, ...reelles].slice(0, 100);
}
export function voyageursVersTripParticipants(s: VoyageSnapshot) {
  const a = s.assistant;
  const lignes: Array<{
    name: string; role: string; age: number | null; client_key: string;
    setup: string; invite_status: string; invite_email: string | null;
  }> = [];
  const ajouter = (name: string, role: string, client_key: string, age: number | null = null, invite_email: string | null = null) =>
    lignes.push({
      name, role, age, client_key,
      invite_email: role === 'owner' || role === 'member' ? normaliserEmailAdulte(invite_email) || null : null,
      setup: role === 'teen' ? 'supervised' : role === 'child' ? 'parents' : 'declared',
      invite_status: role === 'owner' ? 'accepted' : 'declared',
    });
  for (let i = 0; i < a.adultes; i++) ajouter(
    a.prenomsAdultes[i]?.trim() || (a.adultes + a.enfants + a.bebes <= 1 ? 'Toi' : a.profil === 'amis' ? `Voyageur ${i + 1}` : `Parent ${i + 1}`),
    i === 0 ? 'owner' : 'member', `adult-${i}`, null, a.emailsAdultes[i] ?? null,
  );
  for (let i = 0; i < a.enfants; i++) ajouter(
    a.prenomsEnfants[i]?.trim() || `Enfant ${i + 1}`,
    (a.agesEnfants[i] ?? 6) <= 7 ? 'child' : 'teen', `child-${i}`, a.agesEnfants[i] ?? null,
  );
  for (let i = 0; i < a.bebes; i++) ajouter(`Bébé ${i + 1}`, 'baby', `baby-${i}`);
  if (a.animalEspece) for (let i = 0; i < a.animalNombre; i++) ajouter(
    `${a.animalEspece === 'chien' ? 'Chien' : 'Chat'} ${i + 1}`, 'animal', `animal-${i}`,
  );
  return lignes;
}

/** Les e-mails adultes ne vivent jamais dans le snapshot partagé lisible par les membres. */
export function snapshotSansEmailsAdultes(s: VoyageSnapshot): VoyageSnapshot {
  return { ...s, assistant: { ...s.assistant, emailsAdultes: s.assistant.emailsAdultes.map(() => '') } };
}
/** Saisie de session prioritaire sur snapshot/serveur.
 * Régression 18 déc. 22 h 28 : F déjà envoyé, saisie S dans Avec qui,
 * mais snapshot encore en F au moment de sauvegarder. La session de
 * l'onglet porte la dernière saisie valide : elle doit gagner, sinon
 * p_trip_participants repart en F et prepare voit already_sent. */
export function fusionnerEmailsSessionProprietaire(
  s: VoyageSnapshot,
  emailsSession: unknown,
): VoyageSnapshot {
  const session = Array.isArray(emailsSession) ? emailsSession : [];
  const emailsAdultes = Array.from({ length: s.assistant.adultes }, (_, i) =>
    normaliserEmailAdulte(session[i]) || normaliserEmailAdulte(s.assistant.emailsAdultes[i]));
  return { ...s, assistant: { ...s.assistant, emailsAdultes } };
}
export function fusionnerEmailsAdultesProprietaire(
  s: VoyageSnapshot,
  membres: Array<{ client_key?: string | null; role?: string | null; invite_email?: string | null }>,
): VoyageSnapshot {
  const emailsAdultes = s.assistant.emailsAdultes.map((email, i) => {
    const membre = membres.find((m) => m.client_key === `adult-${i}` && (m.role === 'owner' || m.role === 'member'));
    // Saisie courante valide prioritaire : un e-mail ressaisi ou modifié
    // ne doit pas être remplacé par l'ancien e-mail serveur, ni par NULL.
    // Le serveur ne sert qu'à remplir un champ local vide après actualisation.
    return normaliserEmailAdulte(email) || normaliserEmailAdulte(membre?.invite_email);
  });
  return { ...s, assistant: { ...s.assistant, emailsAdultes } };
}
