import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bike, BusFront, Footprints, Pause, Play, ShieldCheck, Smartphone, Users, Wallet, BellRing, Sparkles } from 'lucide-react';
const Quiz = lazy(() => import('@/components/Quiz'));
const MissionNoma = lazy(() => import('@/components/MissionNoma'));
const AccesVoyageurs = lazy(() => import('@/components/AccesVoyageurs'));
const GpsReel = lazy(() => import('@/components/VoyageReel').then((m) => ({ default: m.GpsReel })));
const RappelsReels = lazy(() => import('@/components/VoyageReel').then((m) => ({ default: m.RappelsReels })));
const Chargement = () => <p className="rounded-3xl border border-[#e2d5bd] bg-white p-6 font-semibold text-[#5d6d63]">Chargement de ton voyage…</p>;
import { ASSETS, useExplorateurPartage } from '@/components/Brand';
import { UNIVERS, FAQ } from '@/data/content';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const section = 'mx-auto max-w-6xl px-4 py-14';
const titre = 'font-display text-4xl font-bold text-[#14231d] sm:text-5xl';
const posterHero = '/images/hero-video-poster.webp';

/** Vidéo hero validée par Franck : la famille passe du désordre à la liste
 * Nomadly réelle, puis chacun prend ses affaires avec Noma. Lecture
 * automatique silencieuse seulement si l'appareil ne demande ni réduction
 * des mouvements ni économie de données ; poster et bouton restent visibles. */
function VideoHeroNomadly() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [lectureAuto, setLectureAuto] = useState(false);
  const [enLecture, setEnLecture] = useState(false);
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
    const mouvementReduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const economieDonnees = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
    if (!mouvementReduit && !economieDonnees) setLectureAuto(true);
  }, []);

  useEffect(() => {
    if (lectureAuto) void videoRef.current?.play().catch(() => setEnLecture(false));
  }, [lectureAuto]);

  const basculerLecture = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play().catch(() => setEnLecture(false));
    else video.pause();
  };

  return (
    <figure className="mx-auto w-full max-w-[540px]">
      <div className="relative aspect-video overflow-hidden rounded-[2rem] bg-[#efe0c8] shadow-xl ring-1 ring-[#e2d5bd]">
        {erreur ? (
          <img src={posterHero} alt="Main tenant un téléphone avec la liste Nomadly Qui prend quoi et les affaires réparties entre Maman, Papa et chaque voyageur" width={960} height={540} className="h-full w-full object-cover object-center" />
        ) : (
          <video
            ref={videoRef}
            className="h-full w-full object-cover object-center"
            width={960}
            height={540}
            autoPlay={lectureAuto}
            muted
            loop
            playsInline
            preload="metadata"
            poster={posterHero}
            aria-label="Vidéo Nomadly : une famille prépare ses bagages, consulte la liste Qui prend quoi sur Nomadly, puis part avec Noma le petit crabe"
            onPlay={() => setEnLecture(true)}
            onPause={() => setEnLecture(false)}
            onError={() => setErreur(true)}
          >
            <source src="/videos/nomadly-hero-famille.mp4?v=20261222-corrige" type="video/mp4" />
            <img src={posterHero} alt="Main tenant un téléphone avec la liste Nomadly Qui prend quoi et les affaires réparties entre Maman, Papa et chaque voyageur" width={960} height={540} />
          </video>
        )}
        {!erreur && (
          <button
            type="button"
            onClick={basculerLecture}
            aria-label={enLecture ? 'Mettre la vidéo Nomadly en pause' : 'Lire la vidéo Nomadly'}
            aria-pressed={enLecture}
            className="absolute bottom-3 left-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#174f3a]/90 text-[#f7f1e5] shadow-lg transition hover:bg-[#0f3d2c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a84a2e] focus-visible:ring-offset-2 motion-reduce:transition-none"
          >
            {enLecture ? <Pause className="h-5 w-5" aria-hidden="true" /> : <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />}
          </button>
        )}
      </div>
      <figcaption className="mt-3 text-center text-sm font-bold text-[#5d6d63]">
        La liste Nomadly répartit les affaires, chacun prend les siennes, même l’enfant avec Noma.
      </figcaption>
      <Link to="/espace-enfant" className="mx-auto mt-3 block w-fit rounded-full bg-[#a84a2e] px-7 py-3.5 text-base font-extrabold text-[#f7f1e5] shadow-lg hover:bg-[#8a3a1f]">
        🎒 Configurer mon explorateur
      </Link>
    </figure>
  );
}

export default function Home() {
  const { universParents } = useExplorateurPartage();
  return (
    <>
      {/* 1. Hero 2027 plein écran */}
      <section className="bg-[#f7f1e5] text-[#14231d]">
        <div className="mx-auto grid max-w-7xl items-start gap-8 px-4 pb-10 pt-6 sm:px-6 md:pb-8 lg:grid-cols-[1.05fr_0.95fr] lg:pt-12">
          <div>
            <p className="inline-block rounded-full border border-[#c75b39]/50 bg-white/60 px-4 py-1.5 text-sm font-bold uppercase tracking-[0.14em] text-[#a84a2e]">Seul · En groupe · En famille</p>
            <h1 className="mt-4 font-display text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl"><span className="text-[#c75b39]">Qui prend quoi ?</span> La checklist complète de ton voyage, simple à répartir.</h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#3d4f45] sm:text-lg">
              Seul, en groupe entre amis ou en famille, à vélo, en van ou camping-car, en rando, avec un animal si tu veux.
              Tu dis qui voyage et comment, Nomadly te donne la liste courte de ton profil, répartie entre les voyageurs,
              avec un budget conseillé. En famille seulement, chaque enfant prépare aussi son sac avec Noma.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link to="/preparer" className="rounded-full bg-[#174f3a] px-9 py-4 text-lg font-extrabold text-[#f7f1e5] shadow-xl transition hover:scale-[1.03] hover:bg-[#0f3d2c] motion-reduce:transition-none motion-reduce:hover:scale-100">Préparer notre voyage</Link>
              <Link to="/espace-enfant" className="rounded-full border-2 border-[#c75b39] bg-[#fff3d6] px-6 py-3.5 font-extrabold text-[#a84a2e] hover:bg-[#e9b44c] hover:text-[#14231d]">⭐ Espace enfant</Link>
              <a href="#comment" className="font-bold text-[#0e3a45] underline underline-offset-4 hover:text-[#8a3a1f]">Comment ça marche</a>
            </div>
            <ul className="mt-5 flex flex-wrap gap-2 text-sm font-bold text-[#174f3a]" aria-label="Conditions d’utilisation">
              <li className="rounded-full bg-[#dce8dd] px-3 py-1.5">Gratuit</li>
              <li className="rounded-full bg-[#dce8dd] px-3 py-1.5">Sans compte possible</li>
              <li className="rounded-full bg-[#dce8dd] px-3 py-1.5">Enfants jamais visibles</li>
            </ul>
          </div>
          <div className="relative">
            <VideoHeroNomadly />
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-3xl border border-[#e2d5bd] bg-white px-6 py-4 shadow-sm">
            <h2 className="font-display text-xl font-bold">Qui prend quoi ?</h2>
            <span className="rounded-full bg-[#e9b44c] px-3 py-1 text-sm font-bold">Répartition</span>
            {[['Tente ou abri commun','Voyageur 1'],['Trousse de secours','Voyageur 2'],['Gourde','Chaque voyageur'],['En famille : mission Noma','Enfant']].map(([objet,qui])=>(
              <span key={objet} className="flex items-center gap-2 text-sm"><span>{objet}</span><span className="whitespace-nowrap rounded-full bg-[#efe0c8] px-3 py-1 font-semibold">{qui}</span></span>
            ))}
          </div>
        </div>
      </section>


      {/* Dualité Nomadly : mode parents sérieux, mode Noma gaming */}
      <section className="bg-[#f7f1e5]">
        <div className="mx-auto grid max-w-7xl gap-5 px-4 py-14 sm:px-6 lg:grid-cols-2">
          <article className="rounded-[2rem] border-2 border-[#0e3a45] bg-white p-8 text-[#14231d]">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#0e3a45]">Pour tous les voyageurs</p>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Pour tous les voyageurs, et un mode famille avec Noma</h2>
            <p className="mt-4 text-lg text-[#5d6d63]">Seul, en couple, entre amis ou en famille : checklist répartie, budget, rappels, sauvegarde et partage du voyage. Tu gardes la main sur tout, sans penser à tout tout seul.</p>
            <ul className="mt-6 space-y-2.5 font-semibold">
              <li>Qui prend quoi, sans doublon ni oubli</li>
              <li>Budget conseillé selon ton voyage, puis suivi par postes : prévu, dépenses, reste et coût par voyageur</li>
              <li>Checklists personnalisables pour chacun, même pour le chien ou le chat</li>
            </ul>
          </article>
          <article className="rounded-[2rem] border-2 border-dashed border-[#c75b39] bg-[#fff3d6] p-8">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#a84a2e]">Mode famille · Noma</p>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Prépare le voyage avec Noma</h2>
            <p className="mt-4 text-lg text-[#5d6d63]">Nomme ton explorateur et démarre les missions avec ton compagnon Noma, le petit crabe. Petit de 4 à 7 ans ou adolescent de 8 à 16 ans, ton explorateur n'a pas de nom : chaque enfant le nomme lui-même, ou il prend son nom.</p>
            <Link to="/espace-enfant" className="mt-6 inline-block rounded-full bg-[#a84a2e] px-6 py-3 font-extrabold text-[#f7f1e5] hover:bg-[#8a3a1f]">Entrer dans l'espace enfant</Link>
          </article>
        </div>
      </section>

      {/* Trois entrées : seul, à plusieurs, en famille */}
      <section className="bg-[#f7f1e5]">
        <div className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
          <h2 className={titre}>Tu voyages comment ?</h2>
          <p className="mt-3 max-w-3xl text-lg text-[#5d6d63]">Préparer un voyage, c’est souvent une seule personne qui pense à tout : oublis, doublons, et ceux qui découvrent la liste au départ. Nomadly répartit avant de partir.</p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              ['Seul', '1 voyageur, ta liste personnalisée selon ton mode de voyage et la météo, ton budget conseillé. Rien d\u2019oublié, rien en double.', '/preparer?profil=seul'],
              ['En groupe, entre amis', 'Qui prend quoi, réparti entre voyageurs, budget partagé et coût par voyageur. Fini les doublons.', '/preparer?profil=amis'],
              ['En famille', 'Parents, enfants et bébé. Le mode dédié avec Noma : ton enfant propose des objets en mission, tu valides.', '/preparer?profil=famille'],
            ].map(([a, b, href]) => (
              <article key={a} className="rounded-3xl border border-[#e2d5bd] bg-white p-6">
                <h3 className="text-xl font-bold">{a}</h3>
                <p className="mt-2 text-[#5d6d63]">{b}</p>
                <Link to={href} className="mt-4 inline-block font-bold text-[#174f3a] underline underline-offset-4 hover:text-[#8a3a1f]">Préparer ce voyage</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Mécanisme avant / pendant / fin */}
      <section id="comment" className="bg-white border-y border-[#e2d5bd]">
        <div className={section}>
          <h2 className={titre}>Avant, pendant, et après le voyage</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <article className="rounded-3xl bg-[#f7f1e5] p-6">
              <p className="font-bold text-[#174f3a]">Avant</p>
              <h3 className="mt-1 text-xl font-bold">Où, comment, avec qui</h3>
              <p className="mt-2 text-[#5d6d63]">Destination, mode de voyage, voyageurs : la liste se génère et se répartit, le budget se pose, les rappels se calent.</p>
            </article>
            <article className="rounded-3xl bg-[#f7f1e5] p-6">
              <p className="font-bold text-[#174f3a]">Pendant</p>
              <h3 className="mt-1 text-xl font-bold">Le voyage se vit ensemble</h3>
              <p className="mt-2 text-[#5d6d63]">Budget suivi, étapes enregistrées, carte et itinéraire, position seulement si tu l’autorises, voyage consultable hors ligne sur cet appareil.</p>
            </article>
            <article className="rounded-3xl bg-[#f7f1e5] p-6">
              <p className="font-bold text-[#174f3a]">Après</p>
              <h3 className="mt-1 text-xl font-bold">Garder la mémoire</h3>
              <p className="mt-2 text-[#5d6d63]">Carnet texte daté, enregistré sur cet appareil et dans ton compte quand tu sauvegardes.</p>
            </article>
          </div>
        </div>
      </section>

      {/* 5. Quiz */}
      <section id="preparer" className={section}>
        <h2 className={titre}>Prépare ton voyage</h2>
        <p className="mt-3 max-w-2xl text-lg text-[#5d6d63]">Ton profil, ton mode de voyage, tes dates : ta liste répartie apparaît.</p>
        <div className="mt-8"><Suspense fallback={<Chargement />}><Quiz restaurerSession /></Suspense></div>
      </section>

      {/* 6. Enfants Noma */}
      <section className="bg-white border-y border-[#e2d5bd]">
        <div className={`${section} grid items-center gap-10 lg:grid-cols-2`}>
          <div>
            <h2 className={titre}>Les enfants préparent avec Noma, pas à côté.</h2>
            <p className="mt-4 text-lg text-[#5d6d63]">
              Ton enfant nomme son explorateur, ou lui donne son propre prénom. Il propose des objets en mission avec Noma, le petit crabe compagnon, et tu valides dans ta partie avant que ça entre dans la liste. Une mission courte, un objet à la fois, il coche ce qu'il trouve, le sac se remplit, une étoile par objet, des patchs et des niveaux d'explorateur à gagner.
            </p>
            <ul className="mt-5 space-y-3 font-semibold">
              <li className="flex gap-2"><Sparkles className="text-[#c75b39]" /> Missions adaptées au vélo, au van et à la rando</li>
              <li className="flex gap-2"><ShieldCheck className="text-[#174f3a]" /> Jamais visibles par des inconnus</li>
              <li className="flex gap-2"><Users className="text-[#174f3a]" /> Objectif d'équipe, jamais de classement entre enfants</li>
            </ul>
          </div>
          <div><Suspense fallback={<Chargement />}><MissionNoma univers={UNIVERS[universParents]} /></Suspense></div>
        </div>
      </section>

      {/* Noma, le crabe compagnon des missions enfants */}
      <section id="noma" className="bg-[#f7f1e5]">
        <div className={`${section} grid items-center gap-10 lg:grid-cols-2`}>
          <div className="grid grid-cols-2 gap-4">
            <img src={ASSETS.nomaCompagnon} alt="Noma, le petit crabe compagnon, peluche orange à carapace matelassée et patchs de voyage" width={640} height={638} loading="lazy" className="w-full object-contain" />
            <img src={ASSETS.patchsDetail} alt="Patchs de voyage de Noma, étoile, cœur et palmier" width={520} height={566} loading="lazy" className="w-full rounded-[1.5rem] border-4 border-white shadow" />
          </div>
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#a84a2e]">Noma, le crabe compagnon</p>
            <h2 className={`${titre} mt-3`}>Noma, un petit crabe qui voyage partout avec ton explorateur.</h2>
            <p className="mt-4 text-lg text-[#5d6d63]">
              Carapace à patchs, carte roulée sur le dos, petit appareil photo : Noma accompagne les missions de ton explorateur. Étoile, cœur, palmier, boussole, les patchs suivent sa progression. Aucune peluche n’est vendue sur ce site.
            </p>
            <ul className="mt-5 space-y-3 font-semibold">
              <li className="flex gap-2"><Sparkles className="text-[#c75b39]" /> Le duo ton explorateur et Noma, dans les missions enfants</li>
              <li className="flex gap-2"><ShieldCheck className="text-[#174f3a]" /> Côté adultes, l'organisateur reste sérieux et clair, pour tous les voyageurs</li>
            </ul>
          </div>
        </div>
      </section>

      {/* 7. Bénéfices + univers */}
      <section className={section}>
        <h2 className={titre}>Ce que ça change pour ton voyage</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [Users, 'Réparti entre vous', 'Chaque objet a un responsable, fini les doublons.'],
            [Wallet, 'Budget clair', 'Prévu par postes, dépenses, reste et coût par voyageur, comparés dans ton voyage.'],
            [BellRing, 'Rappels au bon moment', 'J-21 train et vélos, J-3 passeports, la veille les gourdes.'],
            [Smartphone, 'Chacun sur son téléphone', 'Sauvegarde ton voyage et partage Qui prend quoi avec les autres voyageurs.'],
          ].map(([Icon, a, b]) => {
            const I = Icon as typeof Users;
            return (
              <article key={a as string} className="rounded-3xl bg-white border border-[#e2d5bd] p-6">
                <I className="h-8 w-8 text-[#174f3a]" />
                <h3 className="mt-3 text-lg font-bold">{a as string}</h3>
                <p className="mt-1 text-[#5d6d63]">{b as string}</p>
              </article>
            );
          })}
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            [Bike, 'À vélo', '/famille-velo'],
            [BusFront, 'En van', '/famille-van'],
            [Footprints, 'En rando', '/famille-rando'],
          ].map(([Icon, label, href]) => {
            const I = Icon as typeof Bike;
            return (
              <Link key={href as string} to={href as string} className="rounded-3xl bg-[#dce8dd] p-6 font-bold text-[#174f3a] hover:bg-[#c9dccb]">
                <I className="mb-3 h-9 w-9" /> {label as string}
                <span className="block text-sm font-semibold text-[#14231d]">Préparer ce voyage</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="bg-white border-y border-[#e2d5bd]">
        <div className={section}>
          <p className="font-extrabold uppercase tracking-wide text-[#a84a2e]">Pendant le voyage</p>
          <h2 className={`${titre} mt-2`}>Itinéraire et rappels</h2>
          <p className="mt-3 max-w-3xl text-lg text-[#5d6d63]">Tes étapes, ta carte et tes rappels datés vivent dans le même voyage. <Link to="/carnet-voyage" className="font-bold text-[#174f3a] underline underline-offset-4">Ouvrir le carnet de voyage</Link> pour garder aussi les souvenirs.</p>
          <div className="mt-10"><Suspense fallback={<Chargement />}><GpsReel compact /></Suspense></div>
          <div className="mt-10"><Suspense fallback={<Chargement />}><RappelsReels compact /></Suspense></div>
        </div>
      </section>

      {/* 8. Prix */}
      <section className="bg-white border-y border-[#e2d5bd]">
        <div className={section}>
          <h2 className={titre}>Nomadly web est gratuit</h2>
          <article className="mt-8 max-w-2xl rounded-3xl border-2 border-[#174f3a] bg-[#f7f1e5] p-7">
            <h3 className="text-xl font-bold">Gratuit</h3>
            <p className="mt-2 text-4xl font-extrabold">0 €</p>
            <ul className="mt-4 space-y-2 text-[#5d6d63]">
              <li>Créer un voyage et générer la liste</li><li>Répartition entre les voyageurs</li>
              <li>Budget, rappels, étapes et carnet texte</li><li>Compte, sauvegarde et partage</li>
              <li>Missions avec Noma pour les enfants</li>
            </ul>
            <Link to="/prix" className="mt-4 inline-block font-bold text-[#174f3a]">Voir le détail</Link>
            <div className="mt-6"><Suspense fallback={<Chargement />}><AccesVoyageurs compact /></Suspense></div>
          </article>
        </div>
      </section>

      {/* 9. FAQ + accès voyageurs */}
      <section id="faq" className={section}>
        <h2 className={titre}>Questions fréquentes</h2>
        <Accordion type="single" collapsible className="mt-6 rounded-3xl bg-white border border-[#e2d5bd] px-6">
          {FAQ.map((f, i) => (
            <AccordionItem key={f.q} value={`q${i}`}>
              <AccordionTrigger className="text-left font-bold">{f.q}</AccordionTrigger>
              <AccordionContent className="text-[#5d6d63]">{f.r}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </>
  );
}
