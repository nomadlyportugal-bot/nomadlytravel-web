/**
 * Identité Nomadly, celle de l'application de Franck.
 * Logo : le mot Nomadly en vert, point orange. Aucun symbole inventé.
 * Noma, c'est le petit crabe orange en peluche de Franck : carapace
 * matelassée à patchs de voyage, carte roulée et appareil photo. Noma est
 * aussi un jeu, détaillé avec Franck plus tard : ici on montre le duo et
 * l'univers, sans règles inventées, sans prix, sans promesse de vente.
 * Les explorateurs 3D, chapeau beige à badge ours et gilet kaki, forment
 * une série de quatre adultes et quatre enfants fournie par Franck.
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
import { explorateurHero, explorateurMission, explorateurAvatar, exploratriceBrune, exploratriceBlonde, explorateurNoir, avatarAdulteBlonde, avatarAdulteBrun, avatarAdulteBrune, avatarAdulteNoir, nomaCompagnon, nomaAvatar, pelucheBoite, patchsDetail } from '@/assets/images';

export const ASSETS = { explorateurHero, explorateurMission, explorateurAvatar, nomaCompagnon, nomaAvatar, pelucheBoite, patchsDetail };

/** Les quatre explorateurs sans nom : chaque enfant choisit le sien et le nomme. */
export const EXPLORATEURS = [
  { id: 'garcon-brun', label: 'Explorateur cheveux bruns', img: explorateurHero },
  { id: 'fille-brune', label: 'Exploratrice cheveux bouclés', img: exploratriceBrune },
  { id: 'fille-blonde', label: 'Exploratrice blonde', img: exploratriceBlonde },
  { id: 'garcon-noir', label: 'Explorateur cheveux bouclés courts', img: explorateurNoir },
] as const;
export type ExplorateurId = (typeof EXPLORATEURS)[number]['id'];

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

/** Choix partagé dans toute la page : espace enfant, mission et inscription restent synchronisés. Rien n'est enregistré. */
// Règle produit (décision Franck 17 déc. 2026, débrief Bruno) : l'enfant
// propose des objets plaisir en mission, les parents valident ou refusent
// dans leur partie. Les objets imposés par les parents ne changent pas.
export type AssistantParents = {
  etape: number; destination: string; duree: number; lessive: 'oui' | 'non';
  depart: string; retour: string;
  adultes: number; enfants: number; budget: string; coches: string[];
  attributions: Record<string, string>;
  budgetPostes: BudgetPostes; depenses: Depense[];
};
type EtatPartage = {
  explorateur: ExplorateurId; prenom: string;
  universParents: UniversId;
  objetsEnfant: Record<UniversId, string[]>;
  objetsFaits: Record<UniversId, string[]>;
  propositions: Proposition[];
  assistant: AssistantParents;
};
const CLE_SESSION = 'nomadly-session-v1';
const etatPartage: EtatPartage = {
  explorateur: 'garcon-brun',
  prenom: '',
  universParents: 'velo',
  objetsEnfant: {
    velo: UNIVERS.velo.mission.map((m) => m.objet),
    van: UNIVERS.van.mission.map((m) => m.objet),
    rando: UNIVERS.rando.mission.map((m) => m.objet),
  },
  objetsFaits: { velo: [], van: [], rando: [] },
  propositions: [],
  assistant: { etape: 0, destination: '', duree: 7, lessive: 'oui', depart: '', retour: '', adultes: 2, enfants: 2, budget: '', coches: [], attributions: {}, budgetPostes: budgetPostesVide(), depenses: [] },
};
// Persistance de session assumée : liste réglée par les parents, choix et
// prénom de l'explorateur, objets trouvés, gardés dans cet onglet seulement
// (sessionStorage), rien n'est envoyé ni enregistré sur un serveur.
try {
  const brut = sessionStorage.getItem(CLE_SESSION);
  if (brut) {
    const lu = JSON.parse(brut) as Partial<EtatPartage>;
    if (lu.explorateur && EXPLORATEURS.some((e) => e.id === lu.explorateur)) etatPartage.explorateur = lu.explorateur;
    if (typeof lu.prenom === 'string') etatPartage.prenom = lu.prenom.slice(0, 30);
    if (lu.universParents && lu.universParents in UNIVERS) etatPartage.universParents = lu.universParents;
    if (lu.assistant && typeof lu.assistant === 'object') {
      const a = lu.assistant;
      etatPartage.assistant = {
        etape: Number.isInteger(a.etape) ? Math.min(3, Math.max(0, a.etape)) : 0,
        destination: typeof a.destination === 'string' ? a.destination.slice(0, 80) : '',
        duree: Number.isFinite(a.duree) ? Math.min(30, Math.max(2, a.duree)) : 7,
        lessive: a.lessive === 'non' ? 'non' : 'oui',
        depart: typeof a.depart === 'string' ? a.depart.slice(0, 10) : '',
        retour: typeof a.retour === 'string' ? a.retour.slice(0, 10) : '',
        attributions: a.attributions && typeof a.attributions === 'object' ? Object.fromEntries(Object.entries(a.attributions).filter(([, v]) => typeof v === 'string').slice(0, 50)) : {},
        adultes: Number.isInteger(a.adultes) ? Math.min(10, Math.max(1, a.adultes)) : 2,
        enfants: Number.isInteger(a.enfants) ? Math.min(10, Math.max(0, a.enfants)) : 2,
        budget: typeof a.budget === 'string' ? a.budget.slice(0, 20) : '',
        coches: Array.isArray(a.coches) ? a.coches.filter((o) => typeof o === 'string').slice(0, 100) : [],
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
    (Object.keys(UNIVERS) as UniversId[]).forEach((id) => {
      const objets = lu.objetsEnfant?.[id];
      if (Array.isArray(objets) && objets.length) etatPartage.objetsEnfant[id] = objets.filter((o) => typeof o === 'string').slice(0, 12);
      const faits = lu.objetsFaits?.[id];
      if (Array.isArray(faits)) etatPartage.objetsFaits[id] = faits.filter((o) => typeof o === 'string');
    });
  }
} catch { /* session indisponible : état en mémoire seulement */ }
const abonnes = new Set<() => void>();
function notifier() {
  try { sessionStorage.setItem(CLE_SESSION, JSON.stringify(etatPartage)); } catch { /* ignore */ }
  abonnes.forEach((f) => f());
}
export function useExplorateurPartage() {
  const [, setTick] = useState(0);
  useEffect(() => { const f = () => setTick((t) => t + 1); abonnes.add(f); return () => { abonnes.delete(f); }; }, []);
  return {
    explorateur: etatPartage.explorateur,
    prenom: etatPartage.prenom,
    setExplorateur: (id: ExplorateurId) => { etatPartage.explorateur = id; notifier(); },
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
    setObjetsFaits: (univers: UniversId, faits: string[]) => {
      etatPartage.objetsFaits = { ...etatPartage.objetsFaits, [univers]: faits };
      notifier();
    },
    propositions: etatPartage.propositions,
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
    setObjetsEnfant: (univers: UniversId, objets: string[]) => {
      etatPartage.objetsEnfant = { ...etatPartage.objetsEnfant, [univers]: objets.slice(0, 12) };
      // Source unique : un objet retiré par les parents sort aussi des trouvés.
      etatPartage.objetsFaits = { ...etatPartage.objetsFaits, [univers]: etatPartage.objetsFaits[univers].filter((o) => objets.includes(o)) };
      notifier();
    },
  };
}

export function ChoixExplorateur({ value, onChange, compact = false }: { value: ExplorateurId; onChange: (id: ExplorateurId) => void; compact?: boolean }) {
  return (
    <div>
      <p className="text-sm font-extrabold text-[#14231d]">Choisis ton explorateur, fille ou garçon, puis donne-lui ton nom.</p>
      <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Choix de ton explorateur">
        {EXPLORATEURS.map((e) => (
          <button key={e.id} type="button" role="radio" aria-checked={value === e.id} aria-label={e.label} title={e.label}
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
          <button key={a.id} type="button" role="radio" aria-checked={value === a.id} aria-label={a.label} title={a.label}
            onClick={() => onChange(a.id)}
            className={`h-28 overflow-hidden rounded-2xl border-[3px] bg-[#efe0c8] px-1 pt-1 transition sm:h-32 ${value === a.id ? 'border-[#c75b39] shadow-lg' : 'border-white opacity-80 hover:opacity-100'}`}>
            <img src={a.img} alt="" className="h-full w-full object-contain object-bottom" loading="lazy" />
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Le vrai logo de l'application : Nomadly en vert, point orange. */
export function Logo2027({ clair = false }: { clair?: boolean }) {
  return (
    <span className="leading-none">
      <span className={`block text-[30px] font-extrabold tracking-tight ${clair ? 'text-[#f7f1e5]' : 'text-[#1d7a3a]'}`}>
        Nomadly<span className="text-[#e07b2a]">.</span>
      </span>
      <span className={`mt-0.5 hidden text-[11px] font-bold uppercase tracking-[0.22em] sm:block ${clair ? 'text-[#efe0c8]' : 'text-[#5d6d63]'}`}>
        Voyages pour tous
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
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => setIndex((i) => (i + 1) % EXPLORATEURS.length), 2000);
    return () => window.clearInterval(t);
  }, []);
  const actuel = EXPLORATEURS[index];
  return (
    <div className={`relative mx-auto max-w-[540px] ${className}`}>
      <div className="relative h-[400px] overflow-hidden rounded-[2.5rem] bg-[#efe0c8] sm:h-[460px]" role="img"
        aria-label="Les quatre explorateurs sans nom, en pied, se relaient toutes les deux secondes, avec Noma le petit crabe à leurs pieds">
        <div className="absolute right-3 top-3 z-30 rounded-full bg-[#e9b44c] px-3 py-1 text-sm font-extrabold text-[#14231d] shadow" aria-hidden="true">★ À toi de le nommer</div>
        {/* Une seule scène, un seul sol : l'explorateur entier en pied, Noma
            petit, posé au sol à côté des chaussures, hauteur du genou au
            maximum, sans chevaucher la jambe. Aucune case, aucun fond. */}
        <div aria-hidden="true" className="absolute bottom-[3%] left-[8%] right-[6%] h-8 rounded-[50%] bg-[#14231d]/15 blur-md" />
        <img key={actuel.id} src={actuel.img} alt="" loading="eager"
          className="absolute bottom-0 left-[7%] h-[97%] w-auto max-w-[72%] object-contain object-bottom drop-shadow-2xl sm:left-[15%]" />
        <div className="absolute bottom-2 left-3 z-20 flex gap-1.5" aria-hidden="true">
          {EXPLORATEURS.map((e, i) => <span key={e.id} className={`h-2.5 rounded-full ${i === index ? 'w-7 bg-[#c75b39]' : 'w-2.5 bg-white/80'}`} />)}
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
      <p className="mt-3 text-center text-sm font-bold text-[#5d6d63]" aria-live="polite">
        {actuel.label}, sans nom, en pied avec Noma le petit crabe. Les quatre explorateurs défilent : à ton enfant de choisir le sien.
      </p>
      {avecBouton && (
        <Link to="/espace-enfant" className="mx-auto mt-3 block w-fit rounded-full bg-[#c75b39] px-7 py-3.5 text-base font-extrabold text-[#f7f1e5] shadow-lg hover:bg-[#a84a2e]">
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
  return <img src={explorateurMission} alt={nom ? `${nom}, ton explorateur, au chapeau beige` : 'Le petit explorateur sans nom, au chapeau beige'} width={420} height={739} className={`${className} object-contain`} loading="lazy" />;
}

/** Avatar visage du petit explorateur sans nom, pour profils et écrans compte. */
export function ExplorateurAvatar({ className = 'h-14 w-14', prenom = '' }: { className?: string; prenom?: string }) {
  const nom = prenom.trim();
  return <img src={explorateurAvatar} alt={nom ? `Visage de ${nom}, ton explorateur` : 'Visage du petit explorateur sans nom'} width={360} height={360} className={`${className} rounded-full border-2 border-white object-cover shadow`} loading="lazy" />;
}

/** Avatar de Noma, le petit crabe compagnon. */
export function NomaAvatar({ className = 'h-16 w-20' }: { className?: string }) {
  return <img src={nomaCompagnon} alt="Noma, le petit crabe compagnon, entier avec ses pinces et sa carapace à patchs" width={640} height={638} className={`${className} object-contain p-1`} loading="lazy" />;
}
