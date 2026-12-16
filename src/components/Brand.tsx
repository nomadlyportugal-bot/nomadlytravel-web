/**
 * Identité Nomadly, celle de l'application de Franck.
 * Logo : le mot Nomadly en vert, point orange. Aucun symbole inventé.
 * Noma : le petit garçon explorateur 3D de Franck, chapeau beige à badge
 * ours, gilet kaki, badge VISITOR. Son compagnon : le petit crabe orange
 * en peluche, carapace matelassée à patchs de voyage, carte roulée et
 * appareil photo. Le crabe est aussi un jeu, détaillé avec Franck plus
 * tard : ici on montre le duo et l'univers, sans règles inventées,
 * sans prix, sans promesse de vente.
 * Règle couleur 70-25-5 : fond sable crème dominant, texte et secondaire
 * encre / vert profond, punchy terracotta et doré en accents seulement.
 */
import { nomaHero, nomaMission, nomaAvatar, crabeCompagnon, crabeAvatar, pelucheBoite, patchsDetail } from '@/assets/images';

export const ASSETS = { nomaHero, nomaMission, nomaAvatar, crabeCompagnon, crabeAvatar, pelucheBoite, patchsDetail };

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

/** Le duo en vedette : Noma, petit explorateur, et son crabe compagnon. */
export function NomaDuo({ className = 'w-full' }: { className?: string }) {
  return (
    <div className={`relative mx-auto max-w-[560px] ${className}`} role="img" aria-label="Noma, petit garçon explorateur au chapeau beige, avec son compagnon crabe orange en peluche">
      <div className="absolute inset-x-8 top-10 bottom-16 rounded-[3rem] bg-[#efe0c8]" aria-hidden="true" />
      <div className="absolute right-6 top-4 rounded-full bg-[#e9b44c] px-3 py-1 text-sm font-extrabold text-[#14231d] shadow" aria-hidden="true">★ Mission</div>
      <img src={nomaHero} alt="" width={720} height={1266} className="relative z-10 mx-auto w-[62%] drop-shadow-2xl" loading="eager" />
      <img src={crabeCompagnon} alt="" width={760} height={677} className="relative z-20 -mt-[34%] ml-auto w-[58%] rounded-[2rem] border-4 border-white shadow-xl" loading="eager" />
      <p className="relative z-20 mt-4 text-center text-sm font-bold text-[#5d6d63]">Noma et son crabe compagnon, prêts à préparer le voyage.</p>
    </div>
  );
}

/** Compatibilité : les anciennes pages affichent le duo, plus aucun personnage inventé. */
export function NomaFamily({ className = 'w-full' }: { className?: string }) {
  return <NomaDuo className={className} />;
}

/** Noma seul, petit format pour la mission enfants. */
export function NomaSolo({ className = 'h-28 w-auto' }: { className?: string }) {
  return <img src={nomaMission} alt="Noma, petit explorateur au chapeau beige" width={420} height={739} className={`${className} object-contain`} loading="lazy" />;
}

/** Avatar visage de Noma, pour profils et écrans compte. */
export function NomaAvatar({ className = 'h-14 w-14' }: { className?: string }) {
  return <img src={nomaAvatar} alt="Visage de Noma" width={360} height={360} className={`${className} rounded-full border-2 border-white object-cover shadow`} loading="lazy" />;
}

/** Avatar du crabe compagnon. */
export function CrabeAvatar({ className = 'h-14 w-14' }: { className?: string }) {
  return <img src={crabeAvatar} alt="Le crabe compagnon de Noma" width={360} height={290} className={`${className} rounded-full border-2 border-white object-cover shadow`} loading="lazy" />;
}
