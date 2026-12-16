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
import { useState } from 'react';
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

export function ChoixExplorateur({ value, onChange, compact = false }: { value: ExplorateurId; onChange: (id: ExplorateurId) => void; compact?: boolean }) {
  return (
    <div>
      <p className="text-sm font-extrabold text-[#14231d]">Choisis ton explorateur, fille ou garçon, puis donne-lui ton nom.</p>
      <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Choix de ton explorateur">
        {EXPLORATEURS.map((e) => (
          <button key={e.id} type="button" role="radio" aria-checked={value === e.id} aria-label={e.label} title={e.label}
            onClick={() => onChange(e.id)}
            className={`${compact ? 'h-16 w-14' : 'h-20 w-16'} overflow-hidden rounded-2xl border-[3px] bg-[#efe0c8] transition ${value === e.id ? 'border-[#c75b39] shadow-lg' : 'border-white opacity-80 hover:opacity-100'}`}>
            <img src={e.img} alt="" className="h-full w-full object-cover object-top" loading="lazy" />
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

/** Le duo en vedette : le petit explorateur sans nom, et Noma, le crabe compagnon. */
export function DuoExplorateurNoma({ className = 'w-full' }: { className?: string }) {
  const [explorateur, setExplorateur] = useState<ExplorateurId>('garcon-brun');
  const choisi = EXPLORATEURS.find((e) => e.id === explorateur) ?? EXPLORATEURS[0];
  return (
    <div className={`relative mx-auto max-w-[440px] ${className}`}>
      <div className="absolute inset-x-6 top-8 bottom-14 rounded-[3rem] bg-[#efe0c8]" aria-hidden="true" />
      <div className="absolute right-2 top-2 z-30 rounded-full bg-[#e9b44c] px-3 py-1 text-sm font-extrabold text-[#14231d] shadow" aria-hidden="true">★ À toi de le nommer</div>
      <img src={choisi.img} alt="Ton explorateur sans nom, au chapeau beige" width={720} height={1266} className="relative z-10 mx-auto w-[54%] drop-shadow-2xl" loading="eager" />
      <img src={nomaCompagnon} alt="" width={760} height={677} className="relative z-20 -mt-[30%] ml-auto w-[54%] rounded-[2rem] border-4 border-white shadow-xl" loading="eager" />
      <p className="relative z-20 mt-3 text-center text-sm font-bold text-[#5d6d63]">Ton explorateur, sans nom, et Noma, le petit crabe, prêts à préparer le voyage.</p>
      <div className="relative z-20 mt-3 rounded-3xl border border-[#e2d5bd] bg-white/80 p-3"><ChoixExplorateur value={explorateur} onChange={setExplorateur} compact /></div>
    </div>
  );
}

/** Compatibilité : les anciennes pages affichent le duo, plus aucun personnage inventé. */
export function NomaFamily({ className = 'w-full' }: { className?: string }) {
  return <DuoExplorateurNoma className={className} />;
}

/** Le petit explorateur sans nom, petit format pour la mission enfants. */
export function ExplorateurSolo({ className = 'h-28 w-auto' }: { className?: string }) {
  return <img src={explorateurMission} alt="Le petit explorateur sans nom, au chapeau beige" width={420} height={739} className={`${className} object-contain`} loading="lazy" />;
}

/** Avatar visage du petit explorateur sans nom, pour profils et écrans compte. */
export function ExplorateurAvatar({ className = 'h-14 w-14' }: { className?: string }) {
  return <img src={explorateurAvatar} alt="Visage du petit explorateur sans nom" width={360} height={360} className={`${className} rounded-full border-2 border-white object-cover shadow`} loading="lazy" />;
}

/** Avatar de Noma, le petit crabe compagnon. */
export function NomaAvatar({ className = 'h-14 w-14' }: { className?: string }) {
  return <img src={nomaAvatar} alt="Noma, le petit crabe compagnon" width={360} height={290} className={`${className} rounded-full border-2 border-white object-cover shadow`} loading="lazy" />;
}
