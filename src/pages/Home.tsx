import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, ShieldCheck, Users, Sparkles, Check, ArrowRight, Map, BookOpen, Star, BadgeEuro, ListChecks, Globe, Heart, Plane } from 'lucide-react';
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
      <div className="relative aspect-video overflow-hidden rounded-[1.35rem] bg-[#efe0c8]">
        {erreur ? (
          <img src={posterHero} alt="Main tenant un téléphone avec la liste Nomadly Qui prend quoi et les affaires réparties entre Maman, Papa et chaque voyageur" width={960} height={540} className="h-full w-full object-cover object-center" />
        ) : (
          <video ref={videoRef} className="h-full w-full object-cover object-center" width={960} height={540}
            autoPlay muted loop playsInline preload="metadata" poster={posterHero}
            aria-label="Vidéo Nomadly : une famille prépare ses bagages, consulte la liste Qui prend quoi sur Nomadly, puis part avec Noma le petit crabe"
            onCanPlay={(e) => { void e.currentTarget.play().catch(() => setEnLecture(false)); }} onPlay={() => setEnLecture(true)} onPause={() => setEnLecture(false)} onError={() => setErreur(true)}>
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
    </figure>
  );
}


/** Hero droite : famille autour d'une grande tablette inclinée où tourne
 * la vidéo originale. Personnages aux bords, écran jamais recouvert. */
function CompositionHero() {
  return (
    <div className="relative mx-auto min-h-[430px] w-full max-w-[760px] overflow-hidden rounded-[2.5rem] shadow-[0_30px_70px_rgba(20,35,29,0.18)] ring-1 ring-white/70 sm:min-h-[520px]" aria-label="Famille Nomadly montrant la vidéo sur une tablette">
      <svg aria-hidden="true" viewBox="0 0 760 540" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
        <defs><linearGradient id="cielNomadly" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe3ef"/><stop offset=".62" stopColor="#e8f3ec"/><stop offset="1" stopColor="#f7f1e5"/></linearGradient></defs>
        <rect width="760" height="540" fill="url(#cielNomadly)"/><circle cx="650" cy="72" r="46" fill="#fff3d6"/>
        <path d="M0 430 Q170 385 340 425 T760 415 V540 H0Z" fill="#8fc7c9"/>
        <path d="M0 478 Q220 440 430 472 T760 462 V540 H0Z" fill="#f2dfbd"/>
        <path d="M80 128 C230 45 430 112 590 38" fill="none" stroke="#c75b39" strokeWidth="4" strokeDasharray="3 12" strokeLinecap="round"/>
        <g transform="translate(585 22) rotate(16)" fill="#174f3a"><path d="M0 14 L46 0 L31 17 L48 25 L18 26 L10 42 L4 26 L-15 22Z"/></g>
        <path d="M58 455 C66 365 62 305 48 258" fill="none" stroke="#8a5a35" strokeWidth="13" strokeLinecap="round"/>
        <g fill="none" stroke="#174f3a" strokeWidth="10" strokeLinecap="round"><path d="M48 258 Q5 222 -28 238"/><path d="M48 258 Q28 200 -4 190"/><path d="M48 258 Q78 202 120 196"/><path d="M48 258 Q100 238 132 260"/></g>
        <g stroke="#5d6d63" strokeWidth="6" fill="none" strokeLinecap="round"><path d="M665 452 L698 252 L731 452"/><path d="M677 378 H719M684 322 H712M690 282 H706"/></g>
        <g fill="#c75b39"><path d="M610 452 l18-34 18 34Z"/><path d="M640 452 l14-26 14 26Z"/></g>
      </svg>
      <div className="absolute left-[17%] right-[17%] top-[13%] z-10 -rotate-2 rounded-[2rem] border-[10px] border-[#14231d] bg-[#14231d] p-1.5 shadow-[0_28px_55px_rgba(20,35,29,0.35)] sm:left-[18%] sm:right-[18%]">
        <span aria-hidden="true" className="absolute left-1/2 top-[3px] z-20 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-white/70" />
        <VideoHeroNomadly />
      </div>
      <img src={AVATARS_ADULTES[1].img} alt="Papa explorateur Nomadly montrant la tablette" width={220} height={320} className="absolute bottom-0 left-0 z-20 h-52 w-auto object-contain drop-shadow-2xl sm:h-72" />
      <img src={AVATARS_ADULTES[2].img} alt="Maman exploratrice Nomadly montrant la tablette" width={220} height={320} className="absolute bottom-0 right-0 z-20 h-52 w-auto object-contain drop-shadow-2xl sm:h-72" />
      <img src={EXPLORATEURS[0].imgPetit} alt="Petit explorateur Nomadly" width={180} height={250} className="absolute bottom-0 left-[13%] z-30 h-36 w-auto object-contain drop-shadow-2xl sm:h-48" />
      <img src={ASSETS.nomaCompagnon} alt="Noma, le petit crabe Nomadly" width={160} height={160} className="absolute bottom-1 right-[13%] z-30 h-24 w-auto object-contain drop-shadow-xl sm:h-32" />
    </div>
  );
}

/** Aperçu smartphone secondaire, entièrement JSX, sous le hero. */
function ApercuSmartphone() {
  const lignes = [
    ['Véhicule + constat amiable', 'Maman', false],
    ['Clés du camping-car', 'Papa', false],
    ['Carte d’identité ou passeport × 3', 'Chaque voyageur', true],
    ['Carte européenne d’assurance maladie × 3', 'Chaque voyageur', false],
  ] as const;
  return (
    <div className="mx-auto w-full max-w-[280px] rotate-[2deg] rounded-[2.2rem] border-[7px] border-[#14231d] bg-[#f7f1e5] p-4 shadow-2xl" aria-label="Aperçu application Nomadly Qui prend quoi">
      <div className="mx-auto mb-3 h-1.5 w-14 rounded-full bg-[#14231d]/70" aria-hidden="true" />
      <p className="font-display text-xl font-black leading-none text-[#174f3a]">Nomadly <span className="text-[#c75b39]">Travel</span></p>
      <p className="mt-3 text-center font-display text-lg font-extrabold">Qui prend quoi ?</p>
      <p className="mt-2 rounded-full bg-[#174f3a] px-3 py-2 text-center text-xs font-extrabold text-[#f7f1e5]">Préparer notre voyage</p>
      <ul className="mt-3 space-y-2">
        {lignes.map(([objet, qui, coche]) => (
          <li key={objet} className={`flex items-start gap-2 rounded-xl border border-[#e2d5bd] p-2.5 text-xs font-bold leading-tight ${coche ? 'bg-[#dce8dd]' : 'bg-white'}`}>
            <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 ${coche ? 'border-[#174f3a] bg-[#174f3a] text-white' : 'border-[#c9b995] bg-white'}`}>{coche ? <Check className="h-3 w-3" aria-hidden="true" /> : null}</span>
            <span>{objet}<span className="mt-1 block w-fit rounded-full bg-[#efe0c8] px-2 py-0.5 text-[10px] font-extrabold text-[#174f3a]">{qui}</span></span>
          </li>
        ))}
      </ul>
    </div>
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
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-14 pt-10 sm:px-6 lg:grid-cols-[0.82fr_1.18fr] lg:pb-16 lg:pt-10">
          <div className="da-rise">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#c75b39]/40 bg-white/70 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.16em] text-[#a84a2e] shadow-sm"><Star className="h-4 w-4 fill-current" aria-hidden="true" /> Seul · En groupe · En famille</p>
            <h1 className="mt-6 whitespace-nowrap font-display text-[2.65rem] font-black leading-none tracking-[-0.03em] text-[#174f3a] sm:text-6xl lg:text-[4.2rem]">Qui prend <span className="text-[#c75b39]">quoi&nbsp;?</span></h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#3d4f45] sm:text-xl">La checklist de ton voyage, répartie entre les voyageurs. Fini les doublons et les oublis.</p>
            <div className="mt-8">
              <Link to="/preparer" className="group flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-[#174f3a] px-8 py-4 sm:inline-flex sm:w-auto text-lg font-extrabold text-[#f7f1e5] shadow-xl shadow-[#174f3a]/25 transition hover:-translate-y-0.5 hover:bg-[#0f3d2c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a84a2e] focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0">Créer ma liste gratuite <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" /></Link>
            </div>
            <ul className="mt-7 flex flex-wrap gap-2 text-sm font-bold text-[#174f3a]" aria-label="Conditions d’utilisation">
              <li className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-2 shadow-sm ring-1 ring-[#e2d5bd]"><ShieldCheck className="h-4 w-4" aria-hidden="true" /> Gratuit</li>
              <li className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-2 shadow-sm ring-1 ring-[#e2d5bd]"><Users className="h-4 w-4" aria-hidden="true" /> Sans compte possible</li>
              <li className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-2 shadow-sm ring-1 ring-[#e2d5bd]"><ShieldCheck className="h-4 w-4" aria-hidden="true" /> Enfants jamais visibles par des inconnus</li>
            </ul>
          </div>
          <div className="da-rise-2 relative"><CompositionHero /></div>
        </div>
        <div className="relative border-y border-[#e2d5bd] bg-[#174f3a] text-[#f7f1e5]">
          <p className="mx-auto max-w-7xl px-4 py-6 text-center font-display text-2xl font-extrabold sm:px-6 sm:text-3xl">Moins de stress, moins d’oublis, plus de voyages.</p>
        </div>
      </section>


      <section id="avantages" className="bg-[#f7f1e5]" aria-label="Avantages Nomadly">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-12 text-center sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {[
            [Globe,'Voyagez l’esprit léger','Une checklist complète et fiable'],
            [Heart,'Partez en toute sérénité','Fini les oublis, vive les vacances !'],
            [Users,'Pour tous les voyageurs','En famille, entre amis ou en solo'],
            [Plane,'Partout dans le monde','De nouvelles aventures vous attendent'],
          ].map(([Icon,a,b])=>{const I=Icon as typeof Globe;return (
            <article key={a as string} className="px-4 lg:border-l lg:border-[#e2d5bd] lg:first:border-l-0">
              <I className="mx-auto h-10 w-10 text-[#174f3a]" aria-hidden="true" />
              <h2 className="mt-3 font-display text-xl font-extrabold">{a as string}</h2>
              <p className="mt-1 text-sm text-[#5d6d63]">{b as string}</p>
            </article>)})}
        </div>
      </section>

      {/* Preuve liste vivante, sous le hero vidéo */}
      <section className="bg-[#f7f1e5]">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 pb-12 sm:px-6 lg:grid-cols-[1fr_auto_1fr]">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#a84a2e]">Essaie la répartition</p>
            <h2 className={`${titre} mt-3`}>Un tap, un responsable, zéro doublon.</h2>
            <p className="mt-4 text-lg text-[#5d6d63]">C’est le cœur de Nomadly : chaque objet commun a un prénom dessus avant le départ. Dans ton voyage, la liste complète se génère selon ton profil, puis chacun coche sa part sur son téléphone.</p>
          </div>
          <ApercuSmartphone />
          <ListeVivanteHero />
        </div>
      </section>

      {/* Fonctionnalités réelles, accès direct. */}
      <section className="bg-[#f7f1e5]">
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pb-20">
          <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-[#a84a2e]">Tout ton voyage, au même endroit</p>
          <h2 className={`${titre} mt-3 max-w-3xl`}>Simple à préparer, agréable à vivre.</h2>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              [ListChecks,'Préparer','Crée ton voyage en quelques réponses.','/preparer','bg-[#174f3a] text-[#f7f1e5]'],
              [Users,'Qui prend quoi ?','Chaque objet a un responsable.','/preparer','bg-[#fff3d6] text-[#14231d]'],
              [Star,'Espace enfant','Ton enfant propose, tu valides.','/espace-enfant','bg-[#fff3d6] text-[#14231d]'],
              [Map,'GPS','Retrouve tes étapes et ton itinéraire.','/gps-itineraire','bg-white text-[#14231d]'],
              [BookOpen,'Carnet','Garde les moments de ton voyage.','/carnet-voyage','bg-white text-[#14231d]'],
              [BadgeEuro,'Prix','Suis ton budget, Nomadly web est gratuit.','/prix','bg-[#dce8dd] text-[#14231d]'],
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

      {/* 6. Enfants Noma */}
      <section className="bg-white border-y border-[#e2d5bd]">
        <div className={`${section} grid items-center gap-10 lg:grid-cols-2`}>
          <div>
            <h2 className={titre}>Les enfants préparent avec Noma, pas à côté.</h2>
            <p className="mt-4 text-lg text-[#5d6d63]">Ton enfant propose des objets en mission avec Noma. Tu valides avant qu’ils entrent dans la liste.</p>
            <ul className="mt-5 space-y-3 font-semibold">
              <li className="flex gap-2"><Sparkles className="text-[#c75b39]" /> Missions adaptées au vélo, au van et à la rando</li>
              <li className="flex gap-2"><ShieldCheck className="text-[#174f3a]" /> Jamais visibles par des inconnus</li>
              <li className="flex gap-2"><Users className="text-[#174f3a]" /> Objectif d'équipe, jamais de classement entre enfants</li>
            </ul>
          </div>
          <div><Suspense fallback={<Chargement />}><MissionNoma univers={UNIVERS[universParents]} /></Suspense></div>
        </div>
      </section>

      {/* Comment ça marche */}
      <section className={section}>
        <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-[#a84a2e]">Comment ça marche</p>
        <h2 className={`${titre} mt-3`}>Trois étapes, puis tu pars léger.</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {[['1','Crée ton voyage','Dis qui voyage et comment.'],['2','Invite les voyageurs','Chacun rejoint sur son téléphone.'],['3','Chacun coche sa part','Qui prend quoi reste clair jusqu’au départ.']].map(([n,a,b]) => (
            <li key={n} className="da-card rounded-[2rem] border border-[#e2d5bd] bg-white p-7 shadow-sm">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#174f3a] font-display text-xl font-extrabold text-[#f7f1e5]">{n}</span>
              <h3 className="mt-5 font-display text-2xl font-extrabold">{a}</h3><p className="mt-2 text-[#5d6d63]">{b}</p>
            </li>))}
        </ol>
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
          {FAQ.slice(0, 4).map((f, i) => (
            <AccordionItem key={f.q} value={`q${i}`}>
              <AccordionTrigger className="text-left font-bold">{f.q}</AccordionTrigger>
              <AccordionContent className="text-[#5d6d63]">{f.r}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* CTA final */}
      <section className="bg-[#174f3a] text-[#f7f1e5]">
        <div className="mx-auto max-w-4xl px-4 py-14 text-center sm:px-6 sm:py-20">
          <h2 className="font-display text-4xl font-extrabold leading-tight sm:text-5xl">Qui prend quoi ?</h2>
          <p className="mt-4 text-lg text-[#dce8dd]">Crée ta liste gratuite et répartis-la avant de partir.</p>
          <Link to="/preparer" className="mt-8 flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-[#f7f1e5] px-8 py-4 text-lg font-extrabold text-[#174f3a] shadow-xl transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c75b39] focus-visible:ring-offset-2 focus-visible:ring-offset-[#174f3a] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:inline-flex sm:w-auto">Créer ma liste gratuite <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
        </div>
      </section>
    </>
  );
}
