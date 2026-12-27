/**
 * Identité Nomadly, celle de l'application de Franck.
 * Logo : « Noma » en vert, « dly » en orange foncé accessible,
 * « Qui prend quoi ? » dessous. Aucun symbole inventé.
 * Noma, c'est le petit crabe orange en peluche de Franck : carapace
 * matelassée à patchs de voyage, carte roulée et appareil photo. Noma est
 * aussi un jeu, ici on montre le duo et
 * l'univers, sans règles inventées, sans prix, sans promesse de vente.
 * Les explorateurs 3D, chapeau beige à badge ours et gilet kaki, forment
 * une série fournie par Franck : quatre petits de 4 à 7 ans, les mêmes
 * quatre personnages adolescents de 8 à 16 ans, et quatre adultes parents.
 * Le petit explorateur n'a pas de nom : chaque enfant le nomme lui-même,
 * ou il prend le nom de l'enfant. Ton explorateur porte ton nom.
 * Règle couleur 70-25-5 : fond sable crème dominant, texte et secondaire
 * encre / vert profond, punchy terracotta et doré en accents seulement.
 */
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { UNIVERS, type UniversId } from '@/data/content';
import { POSTES, budgetPostesVide, type BudgetPostes, type Depense, type PosteId } from '@/data/budget';
import { proposerObjet, deciderProposition, propositionsValides, type Proposition } from '@/data/propositions';
import { validerVoyageSnapshot, type VoyageSnapshot, type EtapeVoyage, type EntreeCarnet } from '@/data/voyage';
import { enregistrerNettoyageMemoireAppareil } from '@/lib/appareil';
import { explorateurHero, explorateurMission, explorateurAvatar, exploratriceBrune, exploratriceBlonde, explorateurNoir, petitGarconBrun, petiteFilleBrune, petiteFilleBlonde, petitGarconNoir, avatarAdulteBlonde, avatarAdulteBrun, avatarAdulteBrune, avatarAdulteNoir, nomaCompagnon, nomaAvatar, pelucheBoite, patchsDetail } from '@/assets/imageUrls';

export const ASSETS = { explorateurHero, explorateurMission, explorateurAvatar, nomaCompagnon, nomaAvatar, pelucheBoite, patchsDetail };

/** Les quatre explorateurs sans nom, en continuité d'âge : petit de 4 à
 * 7 ans, puis le même personnage adolescent de 8 à 16 ans. */
export const EXPLORATEURS = [
  { id: 'garcon-brun', label: 'Explorateur cheveux bruns', imgPetit: petitGarconBrun, imgAdolescent: explorateurHero },
  { id: 'fille-brune', label: 'Exploratrice cheveux bouclés', imgPetit: petiteFilleBrune, imgAdolescent: exploratriceBrune },
  { id: 'fille-blonde', label: 'Exploratrice blonde', imgPetit: petiteFilleBlonde, imgAdolescent: exploratriceBlonde },
  { id: 'garcon-noir', label: 'Explorateur cheveux bouclés courts', imgPetit: petitGarconNoir, imgAdolescent: explorateurNoir },
] as const;
export type ExplorateurId = (typeof EXPLORATEURS)[number]['id'];
export type TrancheAgeEnfant = 'petit' | 'adolescent';
export const trancheAgeEnfant = (age: number): TrancheAgeEnfant => age <= 7 ? 'petit' : 'adolescent';
export const libelleTrancheAge = (age: number) => trancheAgeEnfant(age) === 'petit' ? 'Petit explorateur, 4 à 7 ans' : 'Explorateur adolescent, 8 à 16 ans';
export const imageExplorateur = (explorateur: (typeof EXPLORATEURS)[number], age: number) =>
  trancheAgeEnfant(age) === 'petit' ? explorateur.imgPetit : explorateur.imgAdolescent;
export const explorateursPourAge = (age: number) => EXPLORATEURS.map((e) => ({ ...e, img: imageExplorateur(e, age) }));

/** Les quatre avatars adultes, même série explorateur que les enfants. */
export const AVATARS_ADULTES = [
  { id: 'adulte-blonde', label: 'Avatar adulte cheveux blonds', img: avatarAdulteBlonde },
  { id: 'adulte-brun', label: 'Avatar adulte cheveux bruns', img: avatarAdulteBrun },
  { id: 'adulte-brune', label: 'Avatar adulte cheveux bouclés', img: avatarAdulteBrune },
  { id: 'adulte-noir', label: 'Avatar adulte cheveux bouclés courts', img: avatarAdulteNoir },
] as const;
export type AvatarAdulteId = (typeof AVATARS_ADULTES)[number]['id'];

/** Le profil existant garde l'identifiant stable dans avatar_url, sans nouveau schéma. */
export const avatarAdulteDepuisProfil = (valeur?: string | null): AvatarAdulteId =>
  AVATARS_ADULTES.some((a) => a.id === valeur) ? (valeur as AvatarAdulteId) : AVATARS_ADULTES[0].id;

/** Choix partagé dans toute la page et enregistré sur cet appareil, sans e-mails adultes. */
// Règle produit (décision Franck 17 déc. 2026, débrief Bruno) : l'enfant
// propose des objets plaisir en mission, les parents valident ou refusent
// dans leur partie. Les objets imposés par les parents ne changent pas.
export type ProfilVoyage = 'seul' | 'amis' | 'famille';
export type AssistantParents = {
  etape: number; profil: ProfilVoyage; destination: string; duree: number; lessive: 'oui' | 'non';
  depart: string; retour: string;
  adultes: number; enfants: number; agesEnfants: number[]; bebes: number;
  prenomsAdultes: string[]; emailsAdultes: string[]; prenomsEnfants: string[];
  animalEspece: '' | 'chien' | 'chat'; animalNombre: number;
  conditions: { bivouac: boolean; location: boolean; etranger: boolean };
  budget: string; coches: string[];
  attributions: Record<string, string>;
  budgetPostes: BudgetPostes; depenses: Depense[];
};
type EtatPartage = {
  explorateur: ExplorateurId; ageEnfant: number; prenom: string;
  universParents: UniversId;
  objetsEnfant: Record<UniversId, string[]>;
  objetsFaits: Record<UniversId, string[]>;
  propositions: Proposition[];
  etapes: EtapeVoyage[]; carnet: EntreeCarnet[]; rappelsFaits: string[];
  assistant: AssistantParents;
};
const CLE_SESSION = 'nomadly-voyage-appareil';
const CLE_SESSION_ANCIENNE = 'nomadly-voyage-appareil-v2';
const ANCIENNE_CLE_SESSION = 'nomadly-session-v1';
// E-mails adultes : sessionStorage de l'onglet seulement, jamais
// localStorage. Indispensable pour survivre à une actualisation ou au
// rechargement forcé du service worker entre saisie et sauvegarde :
// en mémoire seule, la saisie adult-1 disparaissait et invite_email
// partait NULL en base (bug du 18 déc. 22 h 07).
const CLE_EMAILS_SESSION = 'nomadly-emails-adultes-session-v1';
const etatInitial = (): EtatPartage => ({
  explorateur: 'garcon-brun',
  ageEnfant: 6,
  prenom: '',
  universParents: 'velo',
  objetsEnfant: {
    velo: UNIVERS.velo.mission.map((m) => m.objet),
    van: UNIVERS.van.mission.map((m) => m.objet),
    rando: UNIVERS.rando.mission.map((m) => m.objet),
  },
  objetsFaits: { velo: [], van: [], rando: [] },
  propositions: [], etapes: [], carnet: [], rappelsFaits: [],
  assistant: { etape: 0, profil: 'famille', destination: '', duree: 7, lessive: 'oui', depart: '', retour: '', adultes: 2, enfants: 2, agesEnfants: [6, 12], bebes: 0, prenomsAdultes: ['', ''], emailsAdultes: ['', ''], prenomsEnfants: ['', ''], animalEspece: '', animalNombre: 1, conditions: { bivouac: false, location: false, etranger: false }, budget: '', coches: [], attributions: {}, budgetPostes: budgetPostesVide(), depenses: [] },
});
const etatPartage: EtatPartage = etatInitial();
// Persistance appareil : voyage, étapes, carnet et rappels restent
// disponibles hors ligne sur cet appareil. Les e-mails adultes ne sont
// jamais persistés ici. Connecté, la sauvegarde compte synchronise le voyage.
try {
  const brut = (localStorage.getItem(CLE_SESSION) ?? localStorage.getItem(CLE_SESSION_ANCIENNE)) ?? sessionStorage.getItem(ANCIENNE_CLE_SESSION);
  if (brut) {
    const lu = JSON.parse(brut) as Partial<EtatPartage>;
    if (lu.explorateur && EXPLORATEURS.some((e) => e.id === lu.explorateur)) etatPartage.explorateur = lu.explorateur;
    if (Number.isInteger(lu.ageEnfant)) etatPartage.ageEnfant = Math.min(16, Math.max(4, lu.ageEnfant as number));
    if (typeof lu.prenom === 'string') etatPartage.prenom = lu.prenom.slice(0, 30);
    if (lu.universParents && lu.universParents in UNIVERS) etatPartage.universParents = lu.universParents;
    if (lu.assistant && typeof lu.assistant === 'object') {
      const a = lu.assistant;
      etatPartage.assistant = {
        etape: Number.isInteger(a.etape) ? Math.min(5, Math.max(0, a.etape)) : 0,
        profil: a.profil === 'seul' || a.profil === 'amis' ? a.profil : 'famille',
        destination: typeof a.destination === 'string' ? a.destination.slice(0, 80) : '',
        duree: Number.isFinite(a.duree) ? Math.min(30, Math.max(2, a.duree)) : 7,
        lessive: a.lessive === 'non' ? 'non' : 'oui',
        depart: typeof a.depart === 'string' ? a.depart.slice(0, 10) : '',
        retour: typeof a.retour === 'string' ? a.retour.slice(0, 10) : '',
        attributions: a.attributions && typeof a.attributions === 'object' ? Object.fromEntries(Object.entries(a.attributions).filter(([, v]) => typeof v === 'string').slice(0, 200)) : {},
        adultes: Number.isInteger(a.adultes) ? Math.min(10, Math.max(1, a.adultes)) : 2,
        enfants: Number.isInteger(a.enfants) ? Math.min(10, Math.max(0, a.enfants)) : 2,
        agesEnfants: Array.isArray(a.agesEnfants) ? a.agesEnfants.filter((x) => Number.isInteger(x)).map((x) => Math.min(16, Math.max(4, x))).slice(0, 10) : [6, 12],
        bebes: Number.isInteger(a.bebes) ? Math.min(6, Math.max(0, a.bebes)) : 0,
        prenomsAdultes: Array.isArray(a.prenomsAdultes) ? a.prenomsAdultes.filter((x) => typeof x === 'string').map((x) => x.slice(0, 30)).slice(0, 10) : [],
        emailsAdultes: Array.isArray(a.emailsAdultes) ? a.emailsAdultes.filter((x) => typeof x === 'string').map((x) => x.trim().toLowerCase().slice(0, 120)).slice(0, 10) : [],
        prenomsEnfants: Array.isArray(a.prenomsEnfants) ? a.prenomsEnfants.filter((x) => typeof x === 'string').map((x) => x.slice(0, 30)).slice(0, 10) : [],
        animalEspece: a.animalEspece === 'chien' || a.animalEspece === 'chat' ? a.animalEspece : '',
        animalNombre: Number.isInteger(a.animalNombre) ? Math.min(6, Math.max(1, a.animalNombre)) : 1,
        conditions: {
          bivouac: a.conditions?.bivouac === true,
          location: a.conditions?.location === true,
          etranger: a.conditions?.etranger === true,
        },
        budget: typeof a.budget === 'string' ? a.budget.slice(0, 20) : '',
        coches: Array.isArray(a.coches) ? a.coches.filter((o) => typeof o === 'string').slice(0, 600) : [],
        budgetPostes: Object.fromEntries(POSTES.map((p) => [p.id,
          typeof a.budgetPostes?.[p.id] === 'string' ? a.budgetPostes[p.id].slice(0, 12) : ''])) as BudgetPostes,
        depenses: Array.isArray(a.depenses) ? a.depenses
          .filter((d): d is Depense => !!d && POSTES.some((p) => p.id === (d as Depense).poste)
            && Number.isFinite((d as Depense).montant) && (d as Depense).montant > 0)
          .slice(0, 50)
          .map((d, i) => ({
            id: typeof d.id === 'string' ? d.id.slice(0, 30) : `depense-${i}`,
            poste: d.poste as PosteId,
            libelle: typeof d.libelle === 'string' ? d.libelle.slice(0, 40) : 'Dépense',
            montant: Math.min(999999, Math.round(d.montant * 100) / 100),
          })) : [],
      };
    }
    etatPartage.propositions = propositionsValides(lu.propositions);
    const snapReel = validerVoyageSnapshot({version:1,universId:lu.universParents,explorateur:lu.explorateur,ageEnfant:lu.ageEnfant,prenom:lu.prenom,objetsEnfant:lu.objetsEnfant,objetsFaits:lu.objetsFaits,propositions:lu.propositions,assistant:lu.assistant,niveauxOuverts:[],etapes:(lu as any).etapes,carnet:(lu as any).carnet,rappelsFaits:(lu as any).rappelsFaits});
    if (snapReel) { etatPartage.etapes=snapReel.etapes; etatPartage.carnet=snapReel.carnet; etatPartage.rappelsFaits=snapReel.rappelsFaits; }
    (Object.keys(UNIVERS) as UniversId[]).forEach((id) => {
      const objets = lu.objetsEnfant?.[id];
      if (Array.isArray(objets) && objets.length) etatPartage.objetsEnfant[id] = objets.filter((o) => typeof o === 'string').slice(0, 12);
      const faits = lu.objetsFaits?.[id];
      if (Array.isArray(faits)) etatPartage.objetsFaits[id] = faits.filter((o) => typeof o === 'string');
    });
  }
} catch { /* session indisponible : état en mémoire seulement */ }
try {
  const emailsSession = JSON.parse(sessionStorage.getItem(CLE_EMAILS_SESSION) ?? 'null');
  if (Array.isArray(emailsSession)) {
    const longueur = Math.max(etatPartage.assistant.adultes, etatPartage.assistant.emailsAdultes.length, emailsSession.length);
    etatPartage.assistant = {
      ...etatPartage.assistant,
      emailsAdultes: Array.from({ length: Math.min(10, longueur) }, (_, i) => {
        const session = typeof emailsSession[i] === 'string' ? emailsSession[i].trim().toLowerCase().slice(0, 120) : '';
        return session || etatPartage.assistant.emailsAdultes[i] || '';
      }),
    };
  }
} catch { /* sessionStorage indisponible : saisie en mémoire seulement */ }
const abonnes = new Set<() => void>();
function notifier(persister = true) {
  if (!persister) { abonnes.forEach((f) => f()); return; }
  try {
    const copie = { ...etatPartage, assistant: { ...etatPartage.assistant, emailsAdultes: etatPartage.assistant.emailsAdultes.map(() => '') } };
    localStorage.setItem(CLE_SESSION, JSON.stringify(copie));
  } catch { /* ignore */ }
  try {
    sessionStorage.setItem(CLE_EMAILS_SESSION, JSON.stringify(
      etatPartage.assistant.emailsAdultes.slice(0, 10).map((e) => e.trim().toLowerCase().slice(0, 120)),
    ));
  } catch { /* ignore */ }
  abonnes.forEach((f) => f());
}
/** Déconnexion, suppression ou effacement appareil : aucun voyage, enfant,
 * budget, carnet ni proposition ne reste en mémoire de l'onglet. */
export function reinitialiserVoyageAppareil() {
  Object.assign(etatPartage, etatInitial());
  notifier(false);
}
enregistrerNettoyageMemoireAppareil(reinitialiserVoyageAppareil);
export function useExplorateurPartage() {
  const [, setTick] = useState(0);
  useEffect(() => { const f = () => setTick((t) => t + 1); abonnes.add(f); return () => { abonnes.delete(f); }; }, []);
  return {
    explorateur: etatPartage.explorateur,
    ageEnfant: etatPartage.ageEnfant,
    prenom: etatPartage.prenom,
    setExplorateur: (id: ExplorateurId) => { etatPartage.explorateur = id; notifier(); },
    setAgeEnfant: (age: number) => { const a = Math.min(16, Math.max(4, Math.round(age) || 4)); etatPartage.ageEnfant = a; if (etatPartage.assistant.enfants > 0) etatPartage.assistant = { ...etatPartage.assistant, agesEnfants: etatPartage.assistant.agesEnfants.map((x, i) => i === 0 ? a : x) }; notifier(); },
    setPrenom: (v: string) => { etatPartage.prenom = v.slice(0, 30); notifier(); },
    objetsEnfant: etatPartage.objetsEnfant,
    universParents: etatPartage.universParents,
    setUniversParents: (univers: UniversId) => { etatPartage.universParents = univers; notifier(); },
    objetsFaits: etatPartage.objetsFaits,
    assistant: etatPartage.assistant,
    setAssistant: (partiel: Partial<AssistantParents>) => {
      etatPartage.assistant = { ...etatPartage.assistant, ...partiel };
      notifier();
    },
    // Mise à jour atomique depuis l'état global courant, jamais depuis
    // une closure de rendu : changer F en S ne peut pas être écrasé par
    // l'ancien tableau e-mails d'un autre champ ou d'un autre rendu.
    setEmailAdulte: (index: number, valeur: string, adultes: number) => {
      const actuels = etatPartage.assistant.emailsAdultes;
      etatPartage.assistant = {
        ...etatPartage.assistant,
        emailsAdultes: Array.from({ length: Math.max(1, Math.min(10, adultes)) }, (_, j) =>
          j === index ? valeur.slice(0, 120) : actuels[j] ?? ''),
      };
      notifier();
    },
    setObjetsFaits: (univers: UniversId, faits: string[]) => {
      etatPartage.objetsFaits = { ...etatPartage.objetsFaits, [univers]: faits };
      notifier();
    },
    propositions: etatPartage.propositions,
    etapes: etatPartage.etapes, carnet: etatPartage.carnet, rappelsFaits: etatPartage.rappelsFaits,
    setEtapes: (etapes: EtapeVoyage[]) => { etatPartage.etapes = etapes.slice(0,50); notifier(); },
    setCarnet: (carnet: EntreeCarnet[]) => { etatPartage.carnet = carnet.slice(0,100); notifier(); },
    setRappelsFaits: (rappelsFaits: string[]) => { etatPartage.rappelsFaits = rappelsFaits.slice(0,100); notifier(); },
    proposerObjetEnfant: (univers: UniversId, objet: string) => {
      etatPartage.propositions = proposerObjet(etatPartage.propositions, etatPartage.objetsEnfant[univers], univers, objet);
      notifier();
    },
    deciderPropositionEnfant: (id: string, valide: boolean) => {
      const prop = etatPartage.propositions.find((x) => x.id === id);
      if (!prop) return;
      const r = deciderProposition(etatPartage.propositions, etatPartage.objetsEnfant[prop.univers], id, valide);
      etatPartage.propositions = r.propositions;
      etatPartage.objetsEnfant = { ...etatPartage.objetsEnfant, [prop.univers]: r.objetsMission };
      notifier();
    },
    snapshotVoyage: (niveauxOuverts: VoyageSnapshot['niveauxOuverts'] = []): VoyageSnapshot => ({
      version: 1, universId: etatPartage.universParents, explorateur: etatPartage.explorateur,
      ageEnfant: etatPartage.ageEnfant, prenom: etatPartage.prenom,
      objetsEnfant: etatPartage.objetsEnfant, objetsFaits: etatPartage.objetsFaits,
      propositions: etatPartage.propositions, etapes: etatPartage.etapes,
      carnet: etatPartage.carnet, rappelsFaits: etatPartage.rappelsFaits,
      assistant: etatPartage.assistant, niveauxOuverts,
    }),
    appliquerVoyage: (brut: unknown): VoyageSnapshot | null => {
      const snap = validerVoyageSnapshot(brut);
      if (!snap) return null;
      etatPartage.explorateur = snap.explorateur as ExplorateurId;
      etatPartage.ageEnfant = snap.ageEnfant;
      etatPartage.prenom = snap.prenom;
      etatPartage.universParents = snap.universId;
      etatPartage.objetsEnfant = snap.objetsEnfant;
      etatPartage.objetsFaits = snap.objetsFaits;
      etatPartage.propositions = snap.propositions;
      etatPartage.etapes = snap.etapes; etatPartage.carnet = snap.carnet; etatPartage.rappelsFaits = snap.rappelsFaits;
      etatPartage.assistant = { ...snap.assistant, etape: 5 };
      notifier();
      return snap;
    },
    setObjetsEnfant: (univers: UniversId, objets: string[]) => {
      etatPartage.objetsEnfant = { ...etatPartage.objetsEnfant, [univers]: objets.slice(0, 12) };
      // Source unique : un objet retiré par les parents sort aussi des trouvés.
      etatPartage.objetsFaits = { ...etatPartage.objetsFaits, [univers]: etatPartage.objetsFaits[univers].filter((o) => objets.includes(o)) };
      notifier();
    },
  };
}

export function ChoixAgeEnfant({ compact = false }: { compact?: boolean }) {
  const { ageEnfant, setAgeEnfant } = useExplorateurPartage();
  return (
    <div>
      <p className="text-sm font-extrabold text-[#14231d]">Quel âge a ton enfant ?</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Âge de ton enfant">
          {Array.from({ length: 13 }, (_, i) => i + 4).map((age) => (
            <button key={age} type="button" role="radio" aria-checked={ageEnfant === age} aria-label={`${age} ans`}
              onClick={() => setAgeEnfant(age)}
              className={`${compact ? 'h-9 min-w-9 px-2' : 'h-11 min-w-11 px-3'} rounded-full border-2 text-sm font-extrabold transition ${ageEnfant === age ? 'border-[#c75b39] bg-[#a84a2e] text-white shadow' : 'border-[#e2d5bd] bg-white text-[#174f3a] hover:border-[#174f3a]'}`}>
              {age}
            </button>
          ))}
        </div>
        <span className="rounded-full bg-[#dce8dd] px-3 py-1.5 text-sm font-extrabold text-[#174f3a]" aria-live="polite">
          {ageEnfant} ans · {libelleTrancheAge(ageEnfant)}
        </span>
      </div>
      <p className="mt-2 text-sm font-semibold text-[#5d6d63]">4 à 7 ans, petit explorateur. 8 à 16 ans, le même personnage en adolescent.</p>
    </div>
  );
}

export function ChoixExplorateur({ value, onChange, compact = false }: { value: ExplorateurId; onChange: (id: ExplorateurId) => void; compact?: boolean }) {
  const { ageEnfant } = useExplorateurPartage();
  return (
    <div>
      <ChoixAgeEnfant compact={compact} />
      <p className="mt-5 text-sm font-extrabold text-[#14231d]">Choisis ton explorateur, fille ou garçon, puis donne-lui ton nom.</p>
      <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Choix de ton explorateur">
        {explorateursPourAge(ageEnfant).map((e) => (
          <button key={e.id} type="button" role="radio" aria-checked={value === e.id} aria-label={`${e.label}, ${libelleTrancheAge(ageEnfant).toLowerCase()}`}
            onClick={() => onChange(e.id)}
            className={`${compact ? 'h-16 w-14' : 'h-20 w-16'} overflow-hidden rounded-2xl border-[3px] bg-[#efe0c8] transition ${value === e.id ? 'border-[#c75b39] shadow-lg' : 'border-white opacity-80 hover:opacity-100'}`}>
            <img src={e.img} alt="" className="h-full w-full object-contain" loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  );
}

export function ChoixAvatarAdulte({ value, onChange }: { value: AvatarAdulteId; onChange: (id: AvatarAdulteId) => void }) {
  return (
    <fieldset>
      <legend className="text-sm font-extrabold text-[#14231d]">Choisis ton avatar voyageur</legend>
      <p className="mt-1 text-sm font-semibold text-[#5d6d63]">Il reste dans ton profil privé et te reconnaît d'une visite à l'autre.</p>
      <div className="mt-3 grid grid-cols-4 gap-2" role="radiogroup" aria-label="Choix de ton avatar voyageur">
        {AVATARS_ADULTES.map((a) => (
          <button key={a.id} type="button" role="radio" aria-checked={value === a.id} aria-label={a.label}
            onClick={() => onChange(a.id)}
            className={`h-28 overflow-hidden rounded-2xl border-[3px] bg-[#efe0c8] px-1 pt-1 transition sm:h-32 ${value === a.id ? 'border-[#c75b39] shadow-lg' : 'border-white opacity-80 hover:opacity-100'}`}>
            <img src={a.img} alt="" className="h-full w-full object-contain object-bottom" loading="lazy" />
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Logo Nomadly Travel : Noma en vert du site, dly en orange du site,
 * Travel petit et discret à côté, phrase « Qui prend quoi ? » dessous. */
export function Logo2027({ clair = false }: { clair?: boolean }) {
  return (
    <span className="inline-block leading-none" aria-label="Nomadly Travel, Qui prend quoi ?">
      <span aria-hidden="true" className="flex items-baseline whitespace-nowrap text-[27px] font-extrabold tracking-tight sm:text-[30px]">
        <span className={clair ? 'text-[#a7d7b5]' : 'text-[#174f3a]'}>Noma</span><span className={clair ? 'text-[#f0a35e]' : 'text-[#a84a2e]'}>dly</span><span className={`ml-1.5 text-[11px] font-bold tracking-[0.08em] sm:text-[12px] ${clair ? 'text-[#dce8dd]' : 'text-[#5d6d63]'}`}>Travel</span>
      </span>
      <span aria-hidden="true" className={`mt-1 block whitespace-nowrap text-[10px] font-extrabold tracking-[0.08em] sm:text-[11px] ${clair ? 'text-[#efe0c8]' : 'text-[#43534a]'}`}>
        Qui prend quoi ?
      </span>
    </span>
  );
}

/** Le duo en vedette : les quatre explorateurs ENTIERS, jambes et chaussures
 * visibles, se relaient en fondu toutes les 2 secondes, Noma le crabe à côté
 * sans recouvrir le personnage. Pas de sélection ici : l'enfant configure
 * dans son espace dédié. Cadrage contain strict, jamais de crop. */
export function DuoExplorateurNoma({ className = 'w-full', avecBouton = false, nomaAnime = false }: { className?: string; avecBouton?: boolean; nomaAnime?: boolean }) {
  const [index, setIndex] = useState(0);
  const [pause, setPause] = useState(false);
  const sceneNomaRef = useRef<HTMLDivElement>(null);
  // Bascule profondeur légère au survol ou au toucher, variables CSS seulement.
  const basculerNoma = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = sceneNomaRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--noma-ry', `${(x * 5).toFixed(1)}deg`);
    el.style.setProperty('--noma-rx', `${(-y * 3).toFixed(1)}deg`);
  };
  const recentrerNoma = () => {
    sceneNomaRef.current?.style.setProperty('--noma-ry', '0deg');
    sceneNomaRef.current?.style.setProperty('--noma-rx', '0deg');
  };
  useEffect(() => {
    if (pause || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => setIndex((i) => (i + 1) % (EXPLORATEURS.length * 2)), 2000);
    return () => window.clearInterval(t);
  }, [pause]);
  const personnage = EXPLORATEURS[index % EXPLORATEURS.length];
  const ageHero = index < EXPLORATEURS.length ? 6 : 12;
  const actuel = { ...personnage, img: imageExplorateur(personnage, ageHero) };
  return (
    <div className={`relative mx-auto max-w-[540px] ${className}`}>
      <div className="relative h-[400px] overflow-hidden rounded-[2.5rem] bg-[#efe0c8] sm:h-[460px]" role="img"
        aria-label="Quatre explorateurs sans nom, petits puis adolescents, en pied avec Noma le petit crabe. À toi de nommer ton explorateur.">
        <div className="absolute right-3 top-3 z-30 rounded-full bg-[#e9b44c] px-3 py-1 text-sm font-extrabold text-[#14231d] shadow" aria-hidden="true">★ À toi de le nommer</div>
        {/* Une seule scène, un seul sol : l'explorateur entier en pied, Noma
            petit, posé au sol à côté des chaussures, hauteur du genou au
            maximum, sans chevaucher la jambe. Aucune case, aucun fond. */}
        <div aria-hidden="true" className="absolute bottom-[3%] left-[8%] right-[6%] h-8 rounded-[50%] bg-[#14231d]/15 blur-md" />
        <img key={actuel.id} src={actuel.img} alt="" loading="eager"
          className="absolute bottom-0 left-[7%] h-[97%] w-auto max-w-[72%] object-contain object-bottom drop-shadow-2xl sm:left-[15%]" />
        <div className="absolute bottom-2 left-3 z-20 flex gap-1.5" aria-hidden="true">
          {EXPLORATEURS.flatMap((e) => [`${e.id}-petit`, `${e.id}-adolescent`]).map((cle, i) => <span key={cle} className={`h-2.5 rounded-full ${i === index ? 'w-7 bg-[#a84a2e]' : 'w-2.5 bg-white/80'}`} />)}
        </div>
        {nomaAnime ? (
          <div ref={sceneNomaRef} className="noma-scene absolute bottom-0 right-[4%] z-20 w-[26%] max-w-[132px]"
            onPointerMove={basculerNoma} onPointerLeave={recentrerNoma} onPointerUp={recentrerNoma}>
            <span className="noma-etoile" style={{ top: '2%', left: '6%' }} aria-hidden="true">✦</span>
            <span className="noma-etoile" style={{ top: '14%', right: '4%', animationDelay: '1.2s' }} aria-hidden="true">✦</span>
            <span className="noma-etoile" style={{ bottom: '22%', left: '0%', animationDelay: '2.3s' }} aria-hidden="true">✦</span>
            <div className="noma-bascule">
              <img src={nomaCompagnon} alt="" width={640} height={638} loading="eager"
                className="w-full object-contain" />
            </div>
            <span className="noma-ombre" aria-hidden="true" />
          </div>
        ) : (
          <img src={nomaCompagnon} alt="" width={640} height={638} loading="eager"
            className="absolute bottom-[1%] right-[5%] z-20 w-[42%] max-w-[210px] object-contain" />
        )}
      </div>
      <p className="mt-3 text-center text-sm font-bold text-[#5d6d63]">Quatre explorateurs sans nom, petits de 4 à 7 ans puis adolescents de 8 à 16 ans, avec Noma le petit crabe. À toi de nommer ton explorateur.</p>
      <button type="button" onClick={() => setPause((v) => !v)} aria-pressed={pause} className="mx-auto mt-2 block rounded-full border border-[#e2d5bd] bg-white px-4 py-2 text-sm font-bold text-[#174f3a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a84a2e]">{pause ? 'Reprendre le défilé des explorateurs' : 'Mettre le défilé en pause'}</button>
      {avecBouton && (
        <Link to="/espace-enfant" className="mx-auto mt-3 block w-fit rounded-full bg-[#a84a2e] px-7 py-3.5 text-base font-extrabold text-[#f7f1e5] shadow-lg hover:bg-[#8a3a1f]">
          🎒 Configurer mon explorateur
        </Link>
      )}
    </div>
  );
}

/** Compatibilité : les anciennes pages affichent le duo, plus aucun personnage inventé. */
export function NomaFamily({ className = 'w-full' }: { className?: string }) {
  return <DuoExplorateurNoma className={className} />;
}

/** Le petit explorateur sans nom, petit format pour la mission enfants. */
export function ExplorateurSolo({ className = 'h-28 w-auto', prenom = '' }: { className?: string; prenom?: string }) {
  const nom = prenom.trim();
  const { explorateur, ageEnfant } = useExplorateurPartage();
  const choisi = EXPLORATEURS.find((e) => e.id === explorateur) ?? EXPLORATEURS[0];
  return <img src={imageExplorateur(choisi, ageEnfant)} alt={nom ? `${nom}, ton explorateur, au chapeau beige` : 'Ton explorateur sans nom, au chapeau beige'} width={420} height={760} className={`${className} object-contain`} loading="lazy" />;
}

/** Avatar visage du petit explorateur sans nom, pour profils et écrans compte. */
export function ExplorateurAvatar({ className = 'h-14 w-14', prenom = '' }: { className?: string; prenom?: string }) {
  const nom = prenom.trim();
  const { explorateur, ageEnfant } = useExplorateurPartage();
  const choisi = EXPLORATEURS.find((e) => e.id === explorateur) ?? EXPLORATEURS[0];
  return <span className={`${className} inline-block overflow-hidden rounded-full border-2 border-white bg-[#efe0c8] shadow`}><img src={imageExplorateur(choisi, ageEnfant)} alt={nom ? `Visage de ${nom}, ton explorateur` : 'Visage de ton explorateur sans nom'} width={360} height={360} className="h-full w-full scale-[1.65] object-contain object-top" loading="lazy" /></span>;
}

/** Avatar de Noma, le petit crabe compagnon. */
export function NomaAvatar({ className = 'h-16 w-20' }: { className?: string }) {
  return <img src={nomaCompagnon} alt="Noma, le petit crabe compagnon, entier avec ses pinces et sa carapace à patchs" width={640} height={638} className={`${className} object-contain p-1`} loading="lazy" />;
}
