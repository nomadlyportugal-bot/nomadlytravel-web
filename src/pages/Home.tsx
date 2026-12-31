import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, ShieldCheck, Users, Check, ArrowRight, Star, Globe, Heart, Plane } from 'lucide-react';
const AccesVoyageurs = lazy(() => import('@/components/AccesVoyageurs'));
const Chargement = () => <p className="rounded-3xl border border-[#e2d5bd] bg-white p-6 font-semibold text-[#5d6d63]">Chargement de ton voyage…</p>;
import { FAQ } from '@/data/content';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const section = 'mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20';
const titre = 'font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-[#14231d] sm:text-5xl';

/** Vidéo originale Nomadly, âme de la page d’accueil, décision stricte
 * de Franck : ne jamais la retirer ni la remplacer par une démo. Elle
 * tourne dans la tablette montrée par la famille, en lecture automatique
 * silencieuse, avec poster de secours et bouton pause discret. */
function VideoHeroNomadly() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [pause, setPause] = useState(false);
  const [erreur, setErreur] = useState(false);
  const basculer = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) { void video.play().catch(() => setPause(true)); setPause(false); }
    else { video.pause(); setPause(true); }
  };
  return (
    <div className="hero-tablette">
      {erreur ? (
        <img src="/images/hero-video-poster.webp" alt="Famille Nomadly préparant son voyage" width={300} height={640} />
      ) : (
        <video ref={videoRef} src="/videos/nomadly-hero-famille.mp4?v=20261222-corrige" poster="/images/hero-video-poster.webp" width={960} height={540} autoPlay muted loop playsInline preload="auto" aria-label="Vidéo originale Nomadly : la famille prépare son voyage" onCanPlay={(e) => { if (!pause) void e.currentTarget.play().catch(() => {}); }} onError={() => setErreur(true)} />
      )}
      {!erreur ? (
        <button type="button" onClick={basculer} aria-label={pause ? 'Relancer la vidéo Nomadly' : 'Mettre la vidéo Nomadly en pause'} aria-pressed={pause} className="hero-tablette-bouton">
          {pause ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
        </button>
      ) : null}
    </div>
  );
}


/** Hero droite, méthode maquette : scène famille recadrée, vidéo
 * originale Nomadly dans la grande tablette montrée par la famille. Stage pleine largeur 1672x941 mis à l'échelle du conteneur. */
function CompositionHero() {
  const artRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const art = artRef.current, stage = stageRef.current;
    if (!art || !stage) return;
    const observer = new ResizeObserver(() => {
      stage.style.transform = `scale(${(art.clientWidth / 1672) * (window.matchMedia('(min-width: 1024px)').matches ? 0.70 : 1.32)})`;
    });
    observer.observe(art);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={artRef} className="hero-art" aria-label="Famille Nomadly en voyage montrant la tablette Qui prend quoi">
      <div ref={stageRef} className="hero-stage">
        <VideoHeroNomadly />
        <img className="hero-image-transparente" src="/images/hero-famille-tablette-franck4.webp" alt="Famille en voyage montrant l’application Nomadly" width={1672} height={941} fetchPriority="high" />
      </div>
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
  return (
    <>
      {/* Hero DA : vidéo centrale, personnages existants, slogan simple. */}
      <section className="hero-page">
        <div className="hero-wrap">
          <div className="hero-sky" aria-hidden="true"><span className="hero-spark hero-spark-a" /><span className="hero-spark hero-spark-b" /><span className="hero-spark hero-spark-c" /></div>
          <div className="da-rise hero-txt">
            <p className="hero-badge inline-flex items-center gap-2 rounded-full border border-[#c75b39]/40 bg-white/70 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.16em] text-[#a84a2e] shadow-sm"><Star className="h-4 w-4 fill-current" aria-hidden="true" /> Seul · En groupe · En famille</p>
            <h1 className="hero-title mt-6 whitespace-nowrap text-[2.65rem] font-black leading-none tracking-[-0.03em] text-[#0f5a3c] sm:text-6xl lg:text-[4.4rem]">Qui prend <span className="text-[#e0531c]">quoi&nbsp;?</span></h1>
            <p className="hero-sub mt-10 max-w-xl text-lg leading-relaxed text-[#3d4f45] sm:text-xl">La checklist de ton voyage, répartie entre les voyageurs. Fini les doublons et les oublis.</p>
            <div className="hero-cta mt-8">
              <Link to="/preparer" className="group flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-[#174f3a] px-8 py-4 sm:inline-flex sm:w-auto text-lg font-extrabold text-[#f7f1e5] shadow-xl shadow-[#174f3a]/25 transition hover:-translate-y-0.5 hover:bg-[#0f3d2c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a84a2e] focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0">Créer ma liste gratuite <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" /></Link>
            </div>
            <ul className="hero-pills mt-7 flex flex-wrap gap-2 text-sm font-bold text-[#174f3a]" aria-label="Conditions d’utilisation">
              <li className="inline-flex items-center gap-2 rounded-full bg-[#dcebdd] px-3.5 py-2"><ShieldCheck className="h-4 w-4" aria-hidden="true" /> Gratuit</li>
              <li className="inline-flex items-center gap-2 rounded-full bg-[#dcebdd] px-3.5 py-2"><Users className="h-4 w-4" aria-hidden="true" /> Sans compte possible</li>
              <li className="inline-flex items-center gap-2 rounded-full bg-[#dcebdd] px-3.5 py-2"><ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" /> Enfants jamais visibles par des inconnus</li>
            </ul>
          </div>
          <CompositionHero />
        </div>
        <svg aria-hidden="true" viewBox="0 0 1440 90" preserveAspectRatio="none" className="hero-wave relative block h-8 w-full text-[#fffdf8] sm:h-12"><path d="M0 52 C240 8 420 88 720 52 C1020 16 1200 82 1440 38 V90 H0Z" fill="currentColor"/></svg>
      </section>


      {/* Quatre bénéfices maquette, sous le hero */}
      <section className="bg-[#fffdf8]" aria-label="Les bénéfices Nomadly">
        <ul className="mx-auto grid max-w-[1600px] grid-cols-1 gap-5 px-4 py-6 text-center sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:py-7">
          {[
            [Globe, 'Voyagez l’esprit léger', 'Une checklist complète et fiable'],
            [Heart, 'Partez en toute sérénité', 'Fini les oublis, vive les vacances !'],
            [Users, 'Pour tous les voyageurs', 'En famille, entre amis ou en solo'],
            [Plane, 'Partout dans le monde', 'De nouvelles aventures vous attendent'],
          ].map(([Icone, titreBenefice, texte]) => {
            const IconeBenefice = Icone as typeof Globe;
            return (
              <li key={titreBenefice as string} className="px-4 lg:border-l lg:border-[#e2d5bd] lg:first:border-l-0">
                <IconeBenefice className="mx-auto h-9 w-9 text-[#174f3a]" strokeWidth={1.6} aria-hidden="true" />
                <h2 className="mt-3 font-display text-[clamp(1.35rem,1.65vw,1.85rem)] font-extrabold leading-[1.15] text-[#14231d]">{titreBenefice as string}</h2>
                <p className="mt-1.5 text-[clamp(0.95rem,1.05vw,1.08rem)] leading-relaxed text-[#5d6d63]">{texte as string}</p>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Démo de répartition */}
      <section className="bg-[#fffdf8]">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-2">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#a84a2e]">Essaie la répartition</p>
            <h2 className={`${titre} mt-4`}>Un tap, un responsable, zéro doublon.</h2>
            <p className="mt-5 text-lg leading-relaxed text-[#5d6d63]">C’est le cœur de Nomadly : chaque objet commun a un prénom dessus avant le départ. Dans ton voyage, ta liste se génère selon ton profil, puis chacun coche sa part sur son téléphone.</p>
          </div>
          <ListeVivanteHero />
        </div>
      </section>

      {/* Trois étapes */}
      <section className="bg-[#f7f1e5]" aria-label="Comment ça marche">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <h2 className={titre}>Trois étapes, puis tu pars léger.</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {[['1','Crée ta liste','Dis qui voyage, Nomadly prépare ta checklist.'],['2','Répartis','Chaque objet a un prénom dessus.'],['3','Chacun coche sa part','Tu sais ce qui est prêt avant de partir.']].map(([n,a,b]) => (
              <li key={n} className="da-card rounded-[2rem] border border-[#e2d5bd] bg-white p-7 shadow-sm">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#174f3a] font-display text-xl font-extrabold text-[#f7f1e5]">{n}</span>
                <h3 className="mt-5 font-display text-2xl font-extrabold leading-tight">{a}</h3><p className="mt-2 leading-relaxed text-[#5d6d63]">{b}</p>
              </li>))}
          </ol>
        </div>
      </section>

      {/* Aperçu enfant, jeu complet dans l'Espace enfant */}
      <section className="border-y border-[#e2d5bd] bg-white">
        <div className={`${section} grid items-center gap-8 lg:grid-cols-[1fr_auto]`}>
          <div>
            <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-[#a84a2e]">Espace enfant</p>
            <h2 className={`${titre} mt-4`}>Ton enfant prépare avec Noma.</h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[#5d6d63]">Il propose des objets en mission, tu valides avant qu’ils entrent dans ta liste. Le jeu complet t’attend dans l’Espace enfant.</p>
          </div>
          <Link to="/espace-enfant" className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-[#174f3a] px-8 py-4 text-lg font-extrabold text-[#f7f1e5] shadow-xl transition hover:-translate-y-0.5 hover:bg-[#0f3d2c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a84a2e] motion-reduce:transition-none motion-reduce:hover:translate-y-0">Découvrir l’Espace enfant <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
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
              <li>Crée ton voyage et génère ta liste</li><li>Répartition entre les voyageurs</li>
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
          <p className="mt-4 text-lg text-[#dce8dd]">Répartis-la entre les voyageurs avant de partir.</p>
          <Link to="/preparer" className="mt-8 flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-[#f7f1e5] px-8 py-4 text-lg font-extrabold text-[#174f3a] shadow-xl transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c75b39] focus-visible:ring-offset-2 focus-visible:ring-offset-[#174f3a] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:inline-flex sm:w-auto">Créer ma liste gratuite <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
        </div>
      </section>
    </>
  );
}
