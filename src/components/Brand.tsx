/**
 * Identité Nomadly, celle de l'application de Franck.
 * Logo : le mot Nomadly en vert, point orange. Aucun symbole inventé.
 * Noma, c'est le petit crabe orange en peluche de Franck : carapace
 * matelassée à patchs de voyage, carte roulée et appareil photo. Noma est
 * aussi un jeu, détaillé avec Franck plus tard : ici on montre le duo et
 * l'univers, sans règles inventées, sans prix, sans promesse de vente.
 * Le petit explorateur 3D, chapeau beige à badge ours, gilet kaki, badge
 * VISITOR, n'a pas de nom : chaque enfant le nomme lui-même, ou il prend
 * le nom de l'enfant. Ton explorateur porte ton nom.
 * Règle couleur 70-25-5 : fond sable crème dominant, texte et secondaire
 * encre / vert profond, punchy terracotta et doré en accents seulement.
 */
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { UNIVERS, type UniversId } from '@/data/content';
import { explorateurHero, explorateurMission, explorateurAvatar, exploratriceBrune, exploratriceBlonde, explorateurNoir, nomaCompagnon, nomaAvatar, pelucheBoite, patchsDetail } from '@/assets/images';

export const ASSETS = { explorateurHero, explorateurMission, explorateurAvatar, nomaCompagnon, nomaAvatar, pelucheBoite, patchsDetail };

/** Les quatre explorateurs sans nom : chaque enfant choisit le sien et le nomme. */
export const EXPLORATEURS = [
  { id: 'garcon-brun', label: 'Explorateur cheveux bruns', img: explorateurHero },
  { id: 'fille-brune', label: 'Exploratrice cheveux bouclés', img: exploratriceBrune },
  { id: 'fille-blonde', label: 'Exploratrice blonde', img: exploratriceBlonde },
  { id: 'garcon-noir', label: 'Explorateur cheveux bouclés courts', img: explorateurNoir },
] as const;
export type ExplorateurId = (typeof EXPLORATEURS)[number]['id'];

/** Choix partagé dans toute la page : espace enfant, mission et inscription restent synchronisés. Rien n'est enregistré. */
// Règle produit : ce que doit prendre l'enfant, ce sont les parents qui le
// règlent dans leur partie. L'enfant voit juste le résultat en mission.
const etatPartage: { explorateur: ExplorateurId; prenom: string; objetsEnfant: Record<UniversId, string[]> } = {
  explorateur: 'garcon-brun',
  prenom: '',
  objetsEnfant: {
    velo: UNIVERS.velo.mission.map((m) => m.objet),
    van: UNIVERS.van.mission.map((m) => m.objet),
    rando: UNIVERS.rando.mission.map((m) => m.objet),
  },
};
const abonnes = new Set<() => void>();
function notifier() { abonnes.forEach((f) => f()); }
export function useExplorateurPartage() {
  const [, setTick] = useState(0);
  useEffect(() => { const f = () => setTick((t) => t + 1); abonnes.add(f); return () => { abonnes.delete(f); }; }, []);
  return {
    explorateur: etatPartage.explorateur,
    prenom: etatPartage.prenom,
    setExplorateur: (id: ExplorateurId) => { etatPartage.explorateur = id; notifier(); },
    setPrenom: (v: string) => { etatPartage.prenom = v.slice(0, 30); notifier(); },
    objetsEnfant: etatPartage.objetsEnfant,
    setObjetsEnfant: (univers: UniversId, objets: string[]) => {
      etatPartage.objetsEnfant = { ...etatPartage.objetsEnfant, [univers]: objets.slice(0, 12) };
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

/** Le vrai logo de l'application : Nomadly en vert, point orange. */
export function Logo2027({ clair = false }: { clair?: boolean }) {
  return (
    <span className="leading-none">
      <span className={`block text-[30px] font-extrabold tracking-tight ${clair ? 'text-[#f7f1e5]' : 'text-[#1d7a3a]'}`}>
        Nomadly<span className="text-[#e07b2a]">.</span>
      </span>
      <span className={`mt-0.5 hidden text-[11px] font-bold uppercase tracking-[0.22em] sm:block ${clair ? 'text-[#efe0c8]' : 'text-[#5d6d63]'}`}>
        Voyages en famille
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
    el.style.setProperty('--noma-ry', `${(x * 14).toFixed(1)}deg`);
    el.style.setProperty('--noma-rx', `${(-y * 10).toFixed(1)}deg`);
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
      <div className="relative grid h-[400px] grid-cols-[minmax(0,1fr)_124px] gap-0 overflow-hidden rounded-[2.5rem] bg-[#efe0c8] p-3 sm:h-[460px] sm:grid-cols-[minmax(0,1fr)_172px] sm:p-4" role="img"
        aria-label="Les quatre explorateurs sans nom, en pied, se relaient toutes les deux secondes, avec Noma le petit crabe à côté">
        <div className="absolute right-3 top-3 z-30 rounded-full bg-[#e9b44c] px-3 py-1 text-sm font-extrabold text-[#14231d] shadow" aria-hidden="true">★ À toi de le nommer</div>
        {/* Colonne personnage : contain strict dans sa propre zone, aucun crop, jambes et chaussures toujours visibles. */}
        <div className="relative min-w-0">
          <img key={actuel.id} src={actuel.img} alt="" loading="eager"
            className="absolute inset-0 h-full w-full object-contain object-bottom drop-shadow-2xl" />
          <div className="absolute bottom-1 left-1 z-20 flex gap-1.5" aria-hidden="true">
            {EXPLORATEURS.map((e, i) => <span key={e.id} className={`h-2.5 rounded-full ${i === index ? 'w-7 bg-[#c75b39]' : 'w-2.5 bg-white/80'}`} />)}
          </div>
        </div>
        {/* Noma compagnon dans la même scène, près des pieds de l'explorateur,
            sans case ni cadre : le fond sable de l'image se fond dans le panneau.
            Sur l'accueil, animé en code léger : flottement, bascule profondeur,
            étoiles sobres, ombre qui respire. */}
        <div className="relative z-20 -ml-7 flex min-w-0 items-end pb-0 sm:-ml-12">
          {nomaAnime ? (
            <div ref={sceneNomaRef} className="noma-scene" onPointerMove={basculerNoma} onPointerLeave={recentrerNoma} onPointerUp={recentrerNoma}>
              <span className="noma-etoile" style={{ top: '2%', left: '6%' }} aria-hidden="true">✦</span>
              <span className="noma-etoile" style={{ top: '14%', right: '4%', animationDelay: '1.2s' }} aria-hidden="true">✦</span>
              <span className="noma-etoile" style={{ bottom: '22%', left: '0%', animationDelay: '2.3s' }} aria-hidden="true">✦</span>
              <div className="noma-bascule">
                <img src={nomaCompagnon} alt="" width={760} height={760} loading="eager"
                  className="noma-flotte w-full object-contain" />
              </div>
              <span className="noma-ombre" aria-hidden="true" />
            </div>
          ) : (
            <img src={nomaCompagnon} alt="" width={760} height={760} loading="eager"
              className="w-full object-contain" />
          )}
        </div>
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
  return <img src={nomaCompagnon} alt="Noma, le petit crabe compagnon, entier avec ses pinces et sa carapace à patchs" width={760} height={760} className={`${className} box-border rounded-[1.25rem] border-2 border-white bg-[#efe0c8] object-contain p-2 shadow`} loading="lazy" />;
}
