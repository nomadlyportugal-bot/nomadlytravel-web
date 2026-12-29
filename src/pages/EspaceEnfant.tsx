import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Award, Map, ShieldCheck, Sparkles, Trophy } from 'lucide-react';
import MissionNoma from '@/components/MissionNoma';
import SceneEnfant3D from '@/components/SceneEnfant3D';
import { ChoixAgeEnfant, EXPLORATEURS, explorateursPourAge, imageExplorateur, libelleTrancheAge, NomaAvatar, useExplorateurPartage, ASSETS } from '@/components/Brand';
import { UNIVERS, type UniversId } from '@/data/content';
import { progressionExplorateur } from '@/data/reel';

/**
 * Espace enfant dédié : gaming, configuration de l'explorateur par l'enfant
 * lui-même, missions avec Noma le crabe. Séparé de l'espace parents.
 * Même voyage que les parents, enregistré sur cet appareil et dans le compte des parents quand ils sauvegardent. Petit via les parents, adolescent membre supervisé.
 */
export default function EspaceEnfant() {
  const { explorateur, ageEnfant, setExplorateur, prenom, setPrenom, universParents, objetsFaits, etapes } = useExplorateurPartage();
  const [universId, setUniversId] = useState<UniversId>('velo');
  const choisi = EXPLORATEURS.find((e) => e.id === explorateur) ?? EXPLORATEURS[0];
  const nom = prenom.trim();
  const progression = progressionExplorateur((objetsFaits[universParents] ?? []).length + etapes.filter((e) => e.faite).length);

  return (
    <div className="bg-[#f7f1e5]">
      {/* En-tête espace enfant */}
      <section className="border-b-2 border-dashed border-[#c75b39]/50 bg-[#fff3d6]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <p className="inline-block rounded-full bg-[#e9b44c] px-4 py-1.5 text-sm font-extrabold uppercase tracking-[0.14em] text-[#14231d]">⭐ Espace enfant · Mode Noma</p>
          <h1 className="mt-4 font-display text-4xl font-bold text-[#14231d] sm:text-5xl">
            {nom ? `Salut ${nom}, on part avec Noma ?` : 'Ton espace, ton explorateur, tes missions.'}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-[#5d6d63]">
            Ici, l'enfant indique son âge, choisit son explorateur, fille ou garçon, et lui donne son nom. Petit de 4 à 7 ans, adolescent de 8 à 16 ans, même personnage qui grandit. Il propose des objets en mission jeu avec Noma, le petit crabe compagnon, et ses parents valident dans leur partie. Étoiles, patchs et niveaux à gagner.
          </p>
          <p className="mt-3 flex items-center gap-2 font-semibold text-[#174f3a]">
            <ShieldCheck className="h-5 w-5" /> Les parents gardent la main : l'enfant propose, ils valident. Jamais visible par des inconnus.
          </p>
        </div>
      </section>

      {/* Étape 1 : configurer son explorateur */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="font-display text-3xl font-bold text-[#14231d] sm:text-4xl">1. Configure ton explorateur</h2>
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_380px]">
          <div>
            <ChoixAgeEnfant />
            <p className="mt-6 font-extrabold text-[#14231d]">Choisis ton explorateur, fille ou garçon :</p>
            <p className="mt-1 text-sm font-semibold text-[#5d6d63]">{ageEnfant} ans · {libelleTrancheAge(ageEnfant)}</p>
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4" role="radiogroup" aria-label="Choix de ton explorateur">
              {explorateursPourAge(ageEnfant).map((e) => (
                <button key={e.id} type="button" role="radio" aria-checked={explorateur === e.id} aria-label={`${e.label}, ${libelleTrancheAge(ageEnfant).toLowerCase()}`}
                  onClick={() => setExplorateur(e.id)}
                  className={`overflow-hidden rounded-[1.5rem] border-4 bg-[#efe0c8] transition ${explorateur === e.id ? 'border-[#c75b39] shadow-xl' : 'border-white opacity-80 hover:opacity-100'}`}>
                  <img src={e.img} alt="" className="aspect-[3/5] w-full object-contain" loading="lazy" />
                  <span className="block bg-white px-2 py-2 text-center text-sm font-extrabold text-[#14231d]">
                    {explorateur === e.id ? '★ C’est le mien !' : 'Choisir'}
                  </span>
                </button>
              ))}
            </div>
            <label className="mt-8 block min-w-0 font-extrabold text-[#14231d]"><span className="block">Donne-lui ton nom, ou invente le sien</span>
              <input value={prenom} onChange={(e) => setPrenom(e.target.value)} maxLength={30}
                placeholder="À toi de le nommer"
                className="mt-2 w-full max-w-md rounded-2xl border-2 border-[#e2d5bd] bg-white px-5 py-4 text-lg font-bold text-[#14231d] outline-none focus:border-[#c75b39]" />
              <span className="mt-2 block text-sm font-semibold text-[#5d6d63]">Ton explorateur n'a pas de nom : il prend le tien, petit ou adolescent selon ton âge. Enregistré sur cet appareil et dans le voyage des parents quand ils le sauvegardent.</span>
            </label>
          </div>
          <div className="mx-auto w-full max-w-[420px]">
            <div className="relative h-[440px] overflow-hidden rounded-[2.5rem] bg-[#efe0c8]">
              <div aria-hidden="true" className="absolute bottom-[3%] left-[8%] right-[6%] h-8 rounded-[50%] bg-[#14231d]/15 blur-md" />
              <img key={`${choisi.id}-${ageEnfant}`} src={imageExplorateur(choisi, ageEnfant)} alt={nom ? `${nom}, ${choisi.label.toLowerCase()}, en pied` : `${choisi.label} sans nom, en pied`} className="absolute bottom-0 left-[12%] h-[97%] w-auto max-w-[72%] object-contain object-bottom drop-shadow-2xl" />
              <img src={ASSETS.nomaCompagnon} alt="Noma, le petit crabe compagnon" className="absolute bottom-[1%] right-[4%] z-20 w-[42%] max-w-[190px] object-contain" />
            </div>
            <p className="mt-3 text-center font-extrabold text-[#14231d]">
              {nom ? `${nom}, ${libelleTrancheAge(ageEnfant).toLowerCase()}, et Noma, prêts à préparer le voyage !` : `Ton ${libelleTrancheAge(ageEnfant).toLowerCase()} et Noma, prêts à préparer le voyage !`}
            </p>
          </div>
        </div>
      </section>

      {/* Étape 3 : missions */}
      <section className="border-y border-[#e2d5bd] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <h2 className="font-display text-3xl font-bold text-[#14231d] sm:text-4xl">3. Prépare le voyage avec NOMA</h2>
          <p className="mt-3 max-w-2xl text-lg text-[#5d6d63]">Nomme ton explorateur et démarre les missions avec ton compagnon NOMA, en {UNIVERS[universParents].label.toLowerCase()}. Aide {nom || 'ton explorateur'} à remplir son sac : un objet à la fois, tu coches ce que tu trouves, une étoile par objet. Tes parents valident tes propositions. Les boutons ci-dessous changent juste ton véhicule en 3D, pas ta mission.</p>
          <div className="mt-6 flex flex-wrap gap-3" role="tablist" aria-label="Ton véhicule en 3D">
            {(Object.keys(UNIVERS) as UniversId[]).map((id) => (
              <button key={id} type="button" role="tab" aria-selected={universId === id} onClick={() => setUniversId(id)}
                className={`rounded-full px-6 py-3 font-extrabold ${universId === id ? 'bg-[#174f3a] text-[#f7f1e5]' : 'border-2 border-[#174f3a] text-[#174f3a] hover:bg-[#dce8dd]'}`}>
                {UNIVERS[id].label}
              </button>
            ))}
          </div>
          <div className="mt-8 max-w-3xl"><SceneEnfant3D key={universId} univers={universId} /></div>
          <div className="mt-8 max-w-3xl"><MissionNoma key={universParents} univers={UNIVERS[universParents]} sansConfiguration /></div>
        </div>
      </section>

      {/* Récompenses */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="font-display text-3xl font-bold text-[#14231d] sm:text-4xl">Étoiles, patchs et niveaux</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            [Star, 'Des étoiles à chaque mission', `Chaque objet trouvé et chaque étape terminée gagnent une étoile. Tu as ${progression.etoiles} étoile${progression.etoiles > 1 ? 's' : ''}.`],
            [Award, 'Des patchs pour Noma', progression.patchs.length ? `Patchs gagnés dans ce voyage : ${progression.patchs.join(', ')}.${progression.prochainPatch ? ` Prochain : ${progression.prochainPatch}.` : ''}` : 'Premier patch étoile dès la première étoile, puis cœur, palmier et boussole.'],
            [Trophy, 'Des niveaux d’explorateur', `Niveau actuel : ${progression.niveau}. Débutant, explorateur, confirmé puis grand explorateur, jamais de classement entre enfants.`],
          ].map(([Icon, titreCarte, texte]) => {
            const I = Icon as typeof Star;
            return (
              <article key={titreCarte as string} className="rounded-3xl border border-[#e2d5bd] bg-white p-6">
                <I className="h-9 w-9 text-[#c75b39]" />
                <h3 className="mt-3 text-xl font-bold text-[#14231d]">{titreCarte as string}</h3>
                <p className="mt-2 text-[#5d6d63]">{texte as string}</p>
              </article>
            );
          })}
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-4 rounded-[2rem] border-2 border-[#0e3a45] bg-white p-7">
          <NomaAvatar className="h-20 w-24 shrink-0" />
          <div className="min-w-[240px] flex-1">
            <p className="font-display text-2xl font-bold text-[#14231d]">Et les parents ?</p>
            <p className="mt-1 text-[#5d6d63]">L'organisateur de voyage complet, pour tous, reste côté adultes : liste répartie, budget, rappels, sauvegarde et partage du voyage. C'est là que les parents valident les objets proposés par l'enfant en mission. De 4 à 12 ans via le compte du parent, sans compte autonome ; adolescent de 13 à 16 ans membre supervisé seulement avec consentement parental explicite. Aucun profil public, aucune messagerie, aucune photo, aucune position enfant. Enfants jamais visibles par des inconnus.</p>
          </div>
          <Link to="/#preparer" className="rounded-full bg-[#174f3a] px-6 py-3.5 font-bold text-[#f7f1e5] hover:bg-[#0f3d2c]">Préparer notre voyage</Link>
          <Link to="/gps-itineraire" className="flex items-center gap-2 font-bold text-[#174f3a] hover:text-[#8a3a1f]"><Map className="h-5 w-5" /> Voir le GPS et les étapes</Link>
        </div>
        <p className="mt-6 flex items-center gap-2 text-sm font-semibold text-[#5d6d63]"><Sparkles className="h-4 w-4 text-[#c75b39]" /> Noma accompagne tes missions dans Nomadly. Aucune peluche n’est vendue sur ce site.</p>
      </section>
    </div>
  );
}
