import { Link } from 'react-router-dom';
import { Bike, BusFront, Footprints, ShieldCheck, Smartphone, Users, Wallet, BellRing, Sparkles } from 'lucide-react';
import Quiz from '@/components/Quiz';
import MissionNoma from '@/components/MissionNoma';
import BetaForm from '@/components/BetaForm';
import { FutureLinks, GpsDemo, TribuDemo } from '@/components/FutureFeatures';
import { DuoExplorateurNoma, ASSETS } from '@/components/Brand';
import { UNIVERS, FAQ } from '@/data/content';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const section = 'mx-auto max-w-6xl px-4 py-14';
const titre = 'font-display text-4xl font-bold text-[#14231d] sm:text-5xl';

export default function Home() {
  return (
    <>
      {/* 1. Hero 2027 plein écran */}
      <section className="bg-[#f7f1e5] text-[#14231d]">
        <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:py-8">
          <div>
            <p className="inline-block rounded-full border border-[#c75b39]/50 bg-white/60 px-4 py-1.5 text-sm font-bold uppercase tracking-[0.14em] text-[#a84a2e]">Vélo · Van · Rando, en famille</p>
            <h1 className="mt-4 font-display text-3xl font-bold leading-[1.05] sm:text-4xl lg:text-5xl">Chacun sait quoi prendre. <span className="text-[#c75b39]">Même les enfants.</span></h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#3d4f45] sm:text-lg">
              Nomadly prépare ton voyage en famille : tu dis où vous allez, comment vous partez et avec qui.
              La liste se construit selon ta façon de voyager, se répartit entre vous, et chaque enfant prépare son sac avec Noma, le petit crabe compagnon, et son explorateur, qui porte le nom qu'il lui donne.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a href="#preparer" className="rounded-full bg-[#c75b39] px-7 py-3.5 text-base font-bold text-[#f7f1e5] shadow-lg hover:bg-[#a84a2e]">Préparer notre voyage</a>
              <Link to="/espace-enfant" className="rounded-full border-2 border-[#c75b39] bg-[#fff3d6] px-6 py-3.5 font-extrabold text-[#a84a2e] hover:bg-[#e9b44c] hover:text-[#14231d]">⭐ Espace enfant</Link>
              <a href="#comment" className="font-bold text-[#0e3a45] underline underline-offset-4 hover:text-[#c75b39]">Comment ça marche</a>
            </div>
            <p className="mt-5 text-[#5d6d63]">Gratuit, sans compte. Tes choix restent dans cette page, rien n’est envoyé ni enregistré.</p>
          </div>
          <div className="relative">
            <DuoExplorateurNoma avecBouton />
            <div className="relative z-10 mx-auto mt-3 hidden max-w-md rounded-3xl border border-[#e2d5bd] bg-white p-4 text-[#14231d] shadow-xl lg:block">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold">Qui prend quoi ?</h2>
                <span className="rounded-full bg-[#e9b44c] px-3 py-1 text-sm font-bold">Exemple</span>
              </div>
              <ul className="mt-4 space-y-2.5">
                {[
                  ['Tente ou abri commun', 'Parent 1'],
                  ['Trousse de secours', 'Parent 2'],
                  ['Gourde', 'Chaque voyageur'],
                  ['Mission avec Noma : remplir son sac', 'Enfant'],
                ].map(([objet, qui]) => (
                  <li key={objet} className="flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-2.5">
                    <span>{objet}</span>
                    <span className="whitespace-nowrap rounded-full bg-[#efe0c8] px-3 py-1 text-sm font-semibold">{qui}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-[#5d6d63]">Rappels : 3 semaines avant, 3 jours avant, la veille.</p>
            </div>
          </div>
        </div>
      </section>


      {/* Dualité Nomadly : mode parents sérieux, mode Noma gaming */}
      <section className="bg-[#f7f1e5]">
        <div className="mx-auto grid max-w-7xl gap-5 px-4 py-14 sm:px-6 lg:grid-cols-2">
          <article className="rounded-[2rem] border-2 border-[#0e3a45] bg-white p-8 text-[#14231d]">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#0e3a45]">Mode parents</p>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">L'organisateur de voyage, sérieux et clair.</h2>
            <p className="mt-4 text-lg text-[#5d6d63]">Checklist répartie, budget partagé, rappels, GPS et tribu. Vous gardez la main sur tout, sans penser à tout tout seuls.</p>
            <ul className="mt-6 space-y-2.5 font-semibold">
              <li>Qui prend quoi, sans doublon ni oubli</li>
              <li>Budget prévu, dépensé, coût par voyageur</li>
              <li>Documents, sécurité et validation des parents</li>
            </ul>
          </article>
          <article className="rounded-[2rem] border-2 border-dashed border-[#c75b39] bg-[#fff3d6] p-8">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#c75b39]">Mode Noma · enfants</p>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Ton explorateur prépare le voyage avec Noma.</h2>
            <p className="mt-4 text-lg text-[#5d6d63]">Le petit explorateur n'a pas de nom : chaque enfant le nomme lui-même, ou il prend son nom. Avec Noma, le petit crabe compagnon, préparer le sac devient un jeu : missions, étoiles, patchs, niveaux d'explorateur et sac qui se remplit.</p>
            <ul className="mt-6 space-y-2.5 font-semibold">
              <li>Ton explorateur porte ton nom</li>
              <li>Une mission, un objet à la fois, une étoile gagnée</li>
              <li>Badges et niveaux d'explorateur d'un voyage à l'autre</li>
              <li>Ses choix arrivent dans la liste des parents, qui valident</li>
            </ul>
            <Link to="/espace-enfant" className="mt-6 inline-block rounded-full bg-[#c75b39] px-6 py-3 font-extrabold text-[#f7f1e5] hover:bg-[#a84a2e]">Entrer dans l'espace enfant</Link>
          </article>
        </div>
      </section>

      {/* 2. Réassurance */}
      <section className="bg-[#efe0c8]">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Gratuit', 'le prototype, sans compte'],
            ['Sans envoi', 'tes choix restent dans la page'],
            ['Enfants protégés', 'jamais visibles, aucun contact inconnu'],
            ['En famille', 'chacun voit sa part dans la liste'],
          ].map(([a, b]) => (
            <p key={a}><strong className="block text-lg">{a}</strong><span className="text-[#5d6d63]">{b}</span></p>
          ))}
        </div>
      </section>

      {/* 3. Problème */}
      <section className={section}>
        <h2 className={titre}>Préparer un voyage en famille, c'est souvent une seule personne qui pense à tout.</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            ['Les oublis', 'La trousse, les gourdes des enfants, le chargeur : on s\u2019en aperçoit sur la route.'],
            ['Les doublons', 'Deux tentes, trois lampes, et personne n\u2019a pris l\u2019essentiel.'],
            ['Les enfants spectateurs', 'Ils regardent les parents tout préparer, puis cherchent leurs affaires dans le sac des autres.'],
          ].map(([a, b]) => (
            <article key={a} className="rounded-3xl bg-white border border-[#e2d5bd] p-6">
              <h3 className="text-xl font-bold">{a}</h3>
              <p className="mt-2 text-[#5d6d63]">{b}</p>
            </article>
          ))}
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
              <p className="mt-2 text-[#5d6d63]">Dépenses suivies par rapport au prévu, missions des enfants en route. Le GPS avec étapes sur carte et hors ligne arrive en V2, la tribu des familles en V3, étiquetés comme tels.</p>
            </article>
            <article className="rounded-3xl bg-[#f7f1e5] p-6">
              <p className="font-bold text-[#174f3a]">Après</p>
              <h3 className="mt-1 text-xl font-bold">Garder la mémoire</h3>
              <p className="mt-2 text-[#5d6d63]">Carnet de voyage et album imprimé sont prévus en V2. Le deuxième voyage repart de ce que la famille a appris.</p>
            </article>
          </div>
        </div>
      </section>

      {/* 5. Quiz */}
      <section id="preparer" className={section}>
        <h2 className={titre}>Essaie maintenant, avec ton vrai voyage</h2>
        <p className="mt-3 max-w-2xl text-lg text-[#5d6d63]">Trois questions, et ta liste répartie apparaît. Aucun compte, rien n'est envoyé.</p>
        <div className="mt-8"><Quiz /></div>
      </section>

      {/* 6. Enfants Noma */}
      <section className="bg-white border-y border-[#e2d5bd]">
        <div className={`${section} grid items-center gap-10 lg:grid-cols-2`}>
          <div>
            <h2 className={titre}>Les enfants préparent avec Noma, pas à côté.</h2>
            <p className="mt-4 text-lg text-[#5d6d63]">
              Ton enfant nomme son explorateur, ou lui donne son propre prénom, puis prépare le voyage avec Noma, le petit crabe compagnon. Une mission courte, un objet à la fois, le sac qui se remplit, une étoile par objet trouvé, des patchs et des niveaux d'explorateur à gagner,
              et un vrai choix à la fin. Leurs choix arrivent dans ta liste, tu valides.
            </p>
            <ul className="mt-5 space-y-3 font-semibold">
              <li className="flex gap-2"><Sparkles className="text-[#c75b39]" /> Missions adaptées au vélo, au van et à la rando</li>
              <li className="flex gap-2"><ShieldCheck className="text-[#174f3a]" /> Jamais visibles par des inconnus</li>
              <li className="flex gap-2"><Users className="text-[#174f3a]" /> Objectif d'équipe, jamais de classement entre enfants</li>
            </ul>
          </div>
          <div><MissionNoma univers={UNIVERS.velo} /></div>
        </div>
      </section>

      {/* Noma, le crabe compagnon, présenté visuellement, jeu peluche détaillé plus tard */}
      <section id="noma" className="bg-[#f7f1e5]">
        <div className={`${section} grid items-center gap-10 lg:grid-cols-2`}>
          <div className="grid grid-cols-2 gap-4">
            <img src={ASSETS.nomaCompagnon} alt="Noma, le petit crabe compagnon, peluche orange à carapace matelassée et patchs de voyage" width={760} height={677} loading="lazy" className="col-span-2 w-full rounded-[2rem] border-4 border-white shadow-lg" />
            <img src={ASSETS.patchsDetail} alt="Patchs de voyage de Noma, étoile, cœur et palmier" width={520} height={566} loading="lazy" className="w-full rounded-[1.5rem] border-4 border-white shadow" />
            <img src={ASSETS.pelucheBoite} alt="Noma, le petit crabe, dans sa boîte Nomadly Travel" width={760} height={760} loading="lazy" className="w-full rounded-[1.5rem] border-4 border-white shadow" />
          </div>
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#c75b39]">Noma, le crabe compagnon</p>
            <h2 className={`${titre} mt-3`}>Noma, un petit crabe qui voyage partout avec ton explorateur.</h2>
            <p className="mt-4 text-lg text-[#5d6d63]">
              Noma, c'est lui : carapace matelassée aux couleurs pastel, patchs de voyage, carte roulée sur le dos,
              petit appareil photo. Le petit crabe compagnon fait partie de l'univers enfant, aux côtés de l'explorateur que ton enfant nomme lui-même.
              Ce n'est pas qu'une peluche, c'est aussi un jeu. On vous le présentera en détail plus tard,
              quand tout sera prêt. Aucun prix, aucune vente annoncée pour le moment.
            </p>
            <ul className="mt-5 space-y-3 font-semibold">
              <li className="flex gap-2"><Sparkles className="text-[#c75b39]" /> Le duo ton explorateur et Noma, dans les missions enfants</li>
              <li className="flex gap-2"><ShieldCheck className="text-[#174f3a]" /> Côté parents, l'organisateur reste sérieux et clair</li>
            </ul>
          </div>
        </div>
      </section>

      {/* 7. Bénéfices + univers */}
      <section className={section}>
        <h2 className={titre}>Ce que ça change pour ta famille</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [Users, 'Réparti entre vous', 'Chaque objet a un responsable, fini les doublons.'],
            [Wallet, 'Budget clair', 'Prévu, dépensé, coût par voyageur.'],
            [BellRing, 'Rappels au bon moment', '3 semaines avant, 3 jours avant, la veille.'],
            [Smartphone, 'Sans compte', 'Le prototype marche tout de suite, sur ton appareil.'],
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
            [Bike, 'Famille à vélo', '/famille-velo'],
            [BusFront, 'Famille en van', '/famille-van'],
            [Footprints, 'Famille en rando', '/famille-rando'],
          ].map(([Icon, label, href]) => {
            const I = Icon as typeof Bike;
            return (
              <Link key={href as string} to={href as string} className="rounded-3xl bg-[#dce8dd] p-6 font-bold text-[#174f3a] hover:bg-[#c9dccb]">
                <I className="mb-3 h-9 w-9" /> {label as string}
                <span className="block text-sm font-semibold text-[#14231d]">Quiz de préparation et mission avec Noma</span>
              </Link>
            );
          })}
        </div>
        <p className="mt-5 text-[#5d6d63]">Avion, bateau et kayak : liste d'attente bêta, pas encore disponibles.</p>
      </section>

      {/* 7 bis. GPS V2 et tribu V3 */}
      <section className="bg-white border-y border-[#e2d5bd]">
        <div className={section}>
          <p className="font-extrabold uppercase tracking-wide text-[#c75b39]">Pendant et après la préparation</p>
          <h2 className={`${titre} mt-2`}>Le GPS en V2, la tribu en V3</h2>
          <p className="mt-3 max-w-3xl text-lg text-[#5d6d63]">
            La préparation reste le cœur. Ensuite, l’itinéraire pourra vivre sur une carte hors ligne,
            puis les adultes pourront rencontrer d’autres familles sur le même chemin, en sécurité.
          </p>
          <FutureLinks />
          <div className="mt-10"><GpsDemo compact /></div>
          <div className="mt-10"><TribuDemo compact /></div>
        </div>
      </section>

      {/* 8. Prix */}
      <section className="bg-white border-y border-[#e2d5bd]">
        <div className={section}>
          <h2 className={titre}>Préparer reste gratuit</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <article className="rounded-3xl border-2 border-[#174f3a] bg-[#f7f1e5] p-7">
              <h3 className="text-xl font-bold">Gratuit</h3>
              <p className="mt-2 text-4xl font-extrabold">0 €</p>
              <ul className="mt-4 space-y-2 text-[#5d6d63]">
                <li>Créer un voyage et générer la liste</li>
                <li>Répartition entre les voyageurs</li>
                <li>Budget et rappels</li>
                <li>Missions avec Noma pour les enfants</li>
              </ul>
            </article>
            <article className="rounded-3xl bg-[#f7f1e5] border border-[#e2d5bd] p-7">
              <span className="rounded-full bg-[#e9b44c] px-3 py-1 text-sm font-bold">Hypothèse à tester</span>
              <h3 className="mt-3 text-xl font-bold">Premium famille</h3>
              <p className="mt-2 text-[#5d6d63]">Un prix envisagé autour de 2,99 € par mois ou 19,99 € par an, pour du confort en plus. Rien n'est vendu aujourd'hui, et le payant ne bloquera jamais la préparation.</p>
              <Link to="/prix" className="mt-4 inline-block font-bold text-[#174f3a]">Voir le détail des prix</Link>
            </article>
          </div>
        </div>
      </section>

      {/* 9. FAQ + bêta */}
      <section id="faq" className={section}>
        <h2 className={titre}>Questions des parents</h2>
        <Accordion type="single" collapsible className="mt-6 rounded-3xl bg-white border border-[#e2d5bd] px-6">
          {FAQ.map((f, i) => (
            <AccordionItem key={f.q} value={`q${i}`}>
              <AccordionTrigger className="text-left font-bold">{f.q}</AccordionTrigger>
              <AccordionContent className="text-[#5d6d63]">{f.r}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <div id="beta" className="mt-12 rounded-3xl bg-[#efe0c8] p-8">
          <h2 className="text-3xl font-extrabold">Rejoins la bêta familles</h2>
          <p className="mt-3 max-w-2xl text-lg text-[#5d6d63]">Un e-mail, rien d'autre. Tu testes la préparation avec ton vrai voyage et tu nous dis ce qui bloque.</p>
          <div className="mt-6"><BetaForm compact /></div>
        </div>
      </section>
    </>
  );
}
