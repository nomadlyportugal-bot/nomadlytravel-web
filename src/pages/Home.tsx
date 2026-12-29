import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bike, BusFront, Footprints, Pause, Play, ShieldCheck, Smartphone, Users, Wallet, BellRing, Sparkles, Check, ArrowRight, Map, BookOpen, Star, BadgeEuro, ListChecks, Globe2, Heart, Plane } from 'lucide-react';
const Quiz = lazy(() => import('@/components/Quiz'));
const MissionNoma = lazy(() => import('@/components/MissionNoma'));
const AccesVoyageurs = lazy(() => import('@/components/AccesVoyageurs'));
const Chargement = () => <p className="rounded-3xl border border-[#e2d5bd] bg-white p-6 font-semibold text-[#5d6d63]">Chargement de ton voyage…</p>;
import { ASSETS, AVATARS_ADULTES, EXPLORATEURS, useExplorateurPartage } from '@/components/Brand';
import { UNIVERS, FAQ } from '@/data/content';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const section = 'mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20';
const titre = 'font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-[#14231d] sm:text-5xl';
const posterHero = '/images/hero-video-poster.webp';

/** Vidéo hero : âme de la page accueil, décision Franck 29 déc. 2026.
 * Lecture automatique silencieuse seulement si l'appareil ne demande ni
 * réduction des mouvements ni économie de données ; poster et bouton
 * restent visibles. La preuve liste vivante vit sous le hero. */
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
  useEffect(() => { if (lectureAuto) void videoRef.current?.play().catch(() => setEnLecture(false)); }, [lectureAuto]);
  const basculerLecture = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play().catch(() => setEnLecture(false));
    else video.pause();
  };
  return (
    <figure className="relative mx-auto w-full max-w-[640px]">
      <div className="relative aspect-video overflow-hidden rounded-[2.5rem] bg-[#efe0c8] shadow-[0_30px_70px_rgba(20,35,29,0.22)] ring-8 ring-white/80">
        {erreur ? (
          <img src={posterHero} alt="Main tenant un téléphone avec la liste Nomadly Qui prend quoi et les affaires réparties entre Maman, Papa et chaque voyageur" width={960} height={540} className="h-full w-full object-cover object-center" />
        ) : (
          <video ref={videoRef} className="h-full w-full object-cover object-center" width={960} height={540}
            autoPlay={lectureAuto} muted loop playsInline preload="metadata" poster={posterHero}
            aria-label="Vidéo Nomadly : une famille prépare ses bagages, consulte la liste Qui prend quoi sur Nomadly, puis part avec Noma le petit crabe"
            onPlay={() => setEnLecture(true)} onPause={() => setEnLecture(false)} onError={() => setErreur(true)}>
            <source src="/videos/nomadly-hero-famille.mp4?v=20261222-corrige" type="video/mp4" />
            <img src={posterHero} alt="Main tenant un téléphone avec la liste Nomadly Qui prend quoi et les affaires réparties entre Maman, Papa et chaque voyageur" width={960} height={540} />
          </video>
        )}
        {!erreur && (
          <button type="button" onClick={basculerLecture}
            aria-label={enLecture ? 'Mettre la vidéo Nomadly en pause' : 'Lire la vidéo Nomadly'} aria-pressed={enLecture}
            className="absolute bottom-3 left-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#174f3a]/90 text-[#f7f1e5] shadow-lg transition hover:bg-[#0f3d2c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a84a2e] focus-visible:ring-offset-2 motion-reduce:transition-none">
            {enLecture ? <Pause className="h-5 w-5" aria-hidden="true" /> : <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />}
          </button>
        )}
      </div>
      <figcaption className="mt-3 text-center text-sm font-bold text-[#5d6d63]">
        La liste Nomadly répartit les affaires, chacun prend les siennes, même l’enfant avec Noma.
      </figcaption>
    </figure>
  );
}

/** Preuve produit sous le hero : mini-liste Qui prend quoi réellement
 * interactive. Aucune donnée envoyée ni enregistrée, aucun nom inventé :
 * l'utilisateur attribue chaque objet en un tap et voit la progression. */
function ListeVivanteHero() {
  const objets = ['Chargeur', 'Tente ou abri commun', 'Trousse de secours'];
  const responsables = ['Toi', 'Autre voyageur', 'Chaque voyageur'];
  const [attributions, setAttributions] = useState<Record<string, string>>({});
  const prets = objets.filter((o) => attributions[o]).length;
  return (
    <figure className="mx-auto w-full max-w-[540px] rounded-[2rem] border border-[#e2d5bd] bg-white p-5 shadow-xl sm:p-6" aria-label="Exemple interactif Qui prend quoi">
      <figcaption className="flex items-center justify-between gap-3">
        <span className="font-display text-2xl font-bold text-[#14231d]">Qui prend quoi ?</span>
        <span className="rounded-full bg-[#dce8dd] px-3 py-1 text-sm font-extrabold text-[#174f3a]" aria-live="polite">{prets} sur {objets.length} répartis</span>
      </figcaption>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#efe0c8]" role="progressbar" aria-valuemin={0} aria-valuemax={objets.length} aria-valuenow={prets} aria-label="Objets répartis">
        <div className="h-full rounded-full bg-[#174f3a] transition-all motion-reduce:transition-none" style={{ width: `${(prets / objets.length) * 100}%` }} />
      </div>
      <ul className="mt-4 space-y-3">
        {objets.map((objet) => (
          <li key={objet} className="rounded-2xl bg-[#f7f1e5] p-3">
            <p className="flex items-center gap-2 font-bold text-[#14231d]">
              {attributions[objet] ? <Check className="h-5 w-5 shrink-0 text-[#174f3a]" aria-hidden="true" /> : null}
              {objet}
              {attributions[objet] ? <span className="ml-auto rounded-full bg-[#efe0c8] px-3 py-1 text-sm font-extrabold">{attributions[objet]}</span> : null}
            </p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={`Qui prend ${objet} ?`}>
              {responsables.map((r) => (
                <button key={r} type="button" aria-pressed={attributions[objet] === r}
                  onClick={() => setAttributions((a) => ({ ...a, [objet]: r }))}
                  className={`min-h-[44px] rounded-full border-2 px-4 text-sm font-bold ${attributions[objet] === r ? 'border-[#174f3a] bg-[#dce8dd] text-[#174f3a]' : 'border-[#e2d5bd] bg-white text-[#14231d] hover:border-[#174f3a]'}`}>
                  {r}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm font-semibold text-[#5d6d63]">Tape un responsable : dans ton vrai voyage, chacun voit sa part sur son téléphone.</p>
    </figure>
  );
}

export default function Home() {
  const { universParents } = useExplorateurPartage();
  return (
    <>
      {/* Hero DA : vidéo centrale, personnages existants, slogan simple. */}
      <section className="relative overflow-hidden bg-[#f7f1e5] text-[#14231d]">
        <div aria-hidden="true" className="absolute -right-32 -top-40 h-[34rem] w-[34rem] rounded-full bg-[#dce8dd]" />
        <div aria-hidden="true" className="absolute -left-40 top-72 h-80 w-80 rounded-full bg-[#efe0c8]" />
        <svg aria-hidden="true" className="absolute left-[42%] top-24 hidden h-40 w-72 text-[#c75b39]/60 lg:block" viewBox="0 0 300 160" fill="none"><path className="da-route" d="M8 138 C90 30 190 150 292 24" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/><circle cx="292" cy="24" r="6" fill="currentColor"/></svg>
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-14 pt-10 sm:px-6 lg:grid-cols-[0.92fr_1.08fr] lg:pb-20 lg:pt-16">
          <div className="da-rise">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#c75b39]/40 bg-white/70 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.16em] text-[#a84a2e] shadow-sm"><Star className="h-4 w-4 fill-current" aria-hidden="true" /> Seul · En groupe · En famille</p>
            <h1 className="mt-6 font-display text-6xl font-black leading-[0.95] tracking-[-0.04em] sm:text-7xl lg:text-8xl">Qui prend <span className="text-[#c75b39]">quoi&nbsp;?</span></h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#3d4f45] sm:text-xl">La checklist de ton voyage, répartie entre les voyageurs. Fini les doublons et les oublis.</p>
            <div className="mt-8">
              <Link to="/preparer" className="group inline-flex items-center gap-3 rounded-full bg-[#174f3a] px-8 py-4 text-lg font-extrabold text-[#f7f1e5] shadow-xl shadow-[#174f3a]/25 transition hover:-translate-y-0.5 hover:bg-[#0f3d2c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a84a2e] focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0">Créer ma liste gratuite <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" /></Link>
            </div>
            <ul className="mt-7 flex flex-wrap gap-2 text-sm font-bold text-[#174f3a]" aria-label="Conditions d’utilisation">
              <li className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-2 shadow-sm ring-1 ring-[#e2d5bd]"><ShieldCheck className="h-4 w-4" aria-hidden="true" /> Gratuit</li>
              <li className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-2 shadow-sm ring-1 ring-[#e2d5bd]"><Users className="h-4 w-4" aria-hidden="true" /> Sans compte possible</li>
              <li className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-2 shadow-sm ring-1 ring-[#e2d5bd]"><ShieldCheck className="h-4 w-4" aria-hidden="true" /> Enfants jamais visibles par des inconnus</li>
            </ul>
          </div>
          <div className="da-rise-2 relative px-2 pb-16 pt-8 sm:px-8 lg:pb-20">
            <img src={AVATARS_ADULTES[1].img} alt="" aria-hidden="true" width={220} height={220} className="da-drift absolute -left-1 top-0 z-10 w-24 object-contain drop-shadow-xl sm:w-32" />
            <img src={EXPLORATEURS[0].imgPetit} alt="" aria-hidden="true" width={220} height={220} className="absolute -right-1 top-2 z-10 w-24 object-contain drop-shadow-xl sm:w-32" />
            <VideoHeroNomadly />
            <img src={ASSETS.nomaCompagnon} alt="Noma, le petit crabe compagnon de Nomadly" width={240} height={240} className="absolute bottom-0 left-1/2 z-10 w-28 -translate-x-1/2 object-contain drop-shadow-xl sm:w-36" />
          </div>
        </div>
        <div className="relative border-y border-[#e2d5bd] bg-[#fffdf8]/80">
          <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-6 px-4 py-7 text-center sm:px-6 lg:grid-cols-4" aria-label="Les promesses Nomadly">
            {[[Globe2,'Voyagez l’esprit léger','Une checklist complète et fiable'],[Heart,'Partez en toute sérénité','Fini les oublis, vive les vacances'],[Users,'Pour tous les voyageurs','En famille, entre amis ou en solo'],[Plane,'Partout dans le monde','De nouvelles aventures vous attendent']].map(([Icon,a,b])=>{const I=Icon as typeof Globe2;return <li key={a as string} className="px-2"><I className="mx-auto h-7 w-7 text-[#174f3a]" aria-hidden="true"/><strong className="mt-2 block">{a as string}</strong><span className="mt-1 block text-sm text-[#5d6d63]">{b as string}</span></li>})}
          </ul>
        </div>
      </section>

      {/* Preuve liste vivante, sous le hero vidéo */}
      <section className="bg-[#f7f1e5]">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 pb-12 sm:px-6 lg:grid-cols-2">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#a84a2e]">Essaie la répartition</p>
            <h2 className={`${titre} mt-3`}>Un tap, un responsable, zéro doublon.</h2>
            <p className="mt-4 text-lg text-[#5d6d63]">C’est le cœur de Nomadly : chaque objet commun a un prénom dessus avant le départ. Dans ton voyage, la liste complète se génère selon ton profil, puis chacun coche sa part sur son téléphone.</p>
          </div>
          <ListeVivanteHero />
        </div>
      </section>

      {/* Fonctionnalités réelles, accès direct. */}
      <section className="bg-[#f7f1e5]">
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pb-20">
          <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-[#a84a2e]">Tout ton voyage, au même endroit</p>
          <h2 className={`${titre} mt-3 max-w-3xl`}>Simple à préparer, agréable à vivre.</h2>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              [ListChecks,'Préparer','Profil, voyageurs, mode, liste répartie.','/preparer','bg-[#174f3a] text-[#f7f1e5]'],
              [Star,'Espace enfant','Missions avec Noma, parents qui valident.','/espace-enfant','bg-[#fff3d6] text-[#14231d]'],
              [Map,'GPS','Étapes, carte et itinéraire du voyage.','/gps-itineraire','bg-white text-[#14231d]'],
              [BookOpen,'Carnet','Souvenirs datés, gardés dans ton voyage.','/carnet-voyage','bg-white text-[#14231d]'],
              [BadgeEuro,'Prix','Nomadly web est gratuit, 0 €.','/prix','bg-[#dce8dd] text-[#14231d]'],
            ].map(([Icon,a,b,href,style])=>{const I=Icon as typeof ListChecks;return (
              <Link key={href as string} to={href as string} className={`da-card group rounded-[2rem] border border-[#e2d5bd] p-6 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a84a2e] ${style as string}`}>
                <I className="h-9 w-9" aria-hidden="true" />
                <h3 className="mt-5 font-display text-2xl font-extrabold">{a as string}</h3>
                <p className="mt-2 text-sm leading-relaxed opacity-80">{b as string}</p>
                <span className="mt-5 inline-flex items-center gap-2 font-extrabold">Ouvrir <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" /></span>
              </Link>)})}
          </div>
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
              <article key={a} className="da-card rounded-[2rem] border border-[#e2d5bd] bg-white p-7 shadow-sm">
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
            <article className="da-card rounded-[2rem] bg-[#f7f1e5] p-7">
              <p className="font-bold text-[#174f3a]">Avant</p>
              <h3 className="mt-1 text-xl font-bold">Où, comment, avec qui</h3>
              <p className="mt-2 text-[#5d6d63]">Destination, mode de voyage, voyageurs : la liste se génère et se répartit, le budget se pose, les rappels se calent.</p>
            </article>
            <article className="da-card rounded-[2rem] bg-[#f7f1e5] p-7">
              <p className="font-bold text-[#174f3a]">Pendant</p>
              <h3 className="mt-1 text-xl font-bold">Le voyage se vit ensemble</h3>
              <p className="mt-2 text-[#5d6d63]">Budget suivi, étapes enregistrées, carte et itinéraire, position seulement si tu l’autorises, voyage consultable hors ligne sur cet appareil.</p>
            </article>
            <article className="da-card rounded-[2rem] bg-[#f7f1e5] p-7">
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
        <div className="mt-8 rounded-[2.5rem] border border-[#e2d5bd] bg-white p-3 shadow-[0_24px_60px_rgba(20,35,29,0.10)] sm:p-5"><Suspense fallback={<Chargement />}><Quiz restaurerSession /></Suspense></div>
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
              <article key={a as string} className="da-card rounded-[2rem] bg-white border border-[#e2d5bd] p-7 shadow-sm">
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
              <Link key={href as string} to={href as string} className="da-card rounded-[2rem] bg-[#dce8dd] p-7 font-bold text-[#174f3a] hover:bg-[#c9dccb]">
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
          <h2 className={`${titre} mt-2`}>Itinéraire, rappels et carnet</h2>
          <p className="mt-3 max-w-3xl text-lg text-[#5d6d63]">Tes étapes, ta carte, tes rappels datés et ton carnet vivent dans le même voyage, consultable hors ligne sur cet appareil après première ouverture.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/gps-itineraire" className="rounded-full bg-[#174f3a] px-6 py-3 font-extrabold text-[#f7f1e5] hover:bg-[#0f3d2c]">Itinéraire et carte</Link>
            <Link to="/carnet-voyage" className="rounded-full border-2 border-[#174f3a] bg-white px-6 py-3 font-extrabold text-[#174f3a] hover:bg-[#dce8dd]">Carnet de voyage</Link>
            <Link to="/application" className="rounded-full border-2 border-[#e2d5bd] bg-white px-6 py-3 font-extrabold text-[#14231d] hover:border-[#174f3a]">Découvrir l’application web</Link>
          </div>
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
