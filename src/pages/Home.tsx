import { Link } from 'react-router-dom';
import { Bike, BusFront, Footprints, ShieldCheck, Smartphone, Users, Wallet, BellRing, Sparkles } from 'lucide-react';
import Quiz from '@/components/Quiz';
import MissionNoma from '@/components/MissionNoma';
import AccesVoyageurs from '@/components/BetaForm';
import { FutureLinks, GpsDemo, TribuDemo } from '@/components/FutureFeatures';
import { DuoExplorateurNoma, ASSETS, useExplorateurPartage } from '@/components/Brand';
import { UNIVERS, FAQ } from '@/data/content';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const section = 'mx-auto max-w-6xl px-4 py-14';
const titre = 'font-display text-4xl font-bold text-[#14231d] sm:text-5xl';

export default function Home() {
  const { universParents } = useExplorateurPartage();
  return (
    <>
      {/* 1. Hero 2027 plein écran */}
      <section className="bg-[#f7f1e5] text-[#14231d]">
        <div className="mx-auto grid max-w-7xl items-start gap-8 px-4 pb-10 pt-6 sm:px-6 md:pb-8 lg:grid-cols-[1.05fr_0.95fr] lg:pt-12">
          <div>
            <p className="inline-block rounded-full border border-[#c75b39]/50 bg-white/60 px-4 py-1.5 text-sm font-bold uppercase tracking-[0.14em] text-[#a84a2e]">Seul · En groupe · En famille — vélo, van, rando, avec un animal</p>
            <h1 className="mt-4 font-display text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl">La checklist complète de ton voyage, <span className="text-[#c75b39]">simple à répartir.</span></h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#3d4f45] sm:text-lg">
              Seul, en groupe entre amis ou en famille, à vélo, en van ou camping-car, en rando, avec un animal si tu veux.
              Tu dis qui voyage et comment, Nomadly te donne la liste courte de ton profil, répartie entre les voyageurs,
              avec un budget conseillé. En famille seulement, chaque enfant prépare aussi son sac avec Noma.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link to="/preparer" className="rounded-full bg-[#c75b39] px-9 py-4 text-lg font-extrabold text-[#f7f1e5] shadow-xl transition hover:scale-[1.03] hover:bg-[#a84a2e] motion-reduce:transition-none motion-reduce:hover:scale-100">Préparer notre voyage</Link>
              <Link to="/espace-enfant" className="rounded-full border-2 border-[#c75b39] bg-[#fff3d6] px-6 py-3.5 font-extrabold text-[#a84a2e] hover:bg-[#e9b44c] hover:text-[#14231d]">⭐ Espace enfant</Link>
              <a href="#comment" className="font-bold text-[#0e3a45] underline underline-offset-4 hover:text-[#c75b39]">Comment ça marche</a>
            </div>
            <p className="mt-5 text-[#5d6d63]">Gratuit. Prépare sans compte dans cet onglet, ou crée ton compte pour sauvegarder et partager ton voyage.</p>
          </div>
          <div className="relative">
            <DuoExplorateurNoma avecBouton nomaAnime className="mx-auto w-full max-w-[340px] sm:max-w-[440px] lg:max-w-[540px]" />
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-3xl border border-[#e2d5bd] bg-white px-6 py-4 shadow-sm">
            <h2 className="font-display text-xl font-bold">Qui prend quoi ?</h2>
            <span className="rounded-full bg-[#e9b44c] px-3 py-1 text-sm font-bold">Exemple</span>
            {[['Tente ou abri commun','Voyageur 1'],['Trousse de secours','Voyageur 2'],['Gourde','Chaque voyageur'],['En famille : mission Noma','Enfant']].map(([objet,qui])=>(
              <span key={objet} className="flex items-center gap-2 text-sm"><span>{objet}</span><span className="whitespace-nowrap rounded-full bg-[#efe0c8] px-3 py-1 font-semibold">{qui}</span></span>
            ))}
            <span className="flex items-center gap-2 text-sm font-semibold text-[#174f3a]"><span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full bg-[#174f3a] font-extrabold text-white">+</span> Rappels au bon moment : J-21 réserver le train pour les vélos, J-3 passeports et révision, la veille charger les lampes et remplir les gourdes.</span>
          </div>
        </div>
      </section>


      {/* Dualité Nomadly : mode parents sérieux, mode Noma gaming */}
      <section className="bg-[#f7f1e5]">
        <div className="mx-auto grid max-w-7xl gap-5 px-4 py-14 sm:px-6 lg:grid-cols-2">
          <article className="rounded-[2rem] border-2 border-[#0e3a45] bg-white p-8 text-[#14231d]">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#0e3a45]">Pour tous les voyageurs</p>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">L'organisateur de voyage complet, et pour TOUS !</h2>
            <p className="mt-4 text-lg text-[#5d6d63]">Seul, en couple, entre amis ou en famille : checklist répartie, budget, rappels, sauvegarde et partage du voyage. Tu gardes la main sur tout, sans penser à tout tout seul.</p>
            <ul className="mt-6 space-y-2.5 font-semibold">
              <li>Qui prend quoi, sans doublon ni oubli</li>
              <li>Budget conseillé selon ton voyage, puis suivi par postes : prévu, dépenses, reste et coût par voyageur</li>
              <li>Checklists personnalisables pour chacun, même pour le chien ou le chat</li>
              <li>En famille : ton enfant propose des objets en mission, tu valides avant que ça entre dans la liste</li>
            </ul>
          </article>
          <article className="rounded-[2rem] border-2 border-dashed border-[#c75b39] bg-[#fff3d6] p-8">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#c75b39]">Mode famille · Noma</p>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Prépare le voyage avec NOMA</h2>
            <p className="mt-4 text-lg text-[#5d6d63]">Nomme ton explorateur et démarre les missions avec ton compagnon NOMA, le petit crabe. Petit de 4 à 7 ans ou adolescent de 8 à 16 ans, ton explorateur n'a pas de nom : chaque enfant le nomme lui-même, ou il prend son nom.</p>
            <ul className="mt-6 space-y-2.5 font-semibold">
              <li>Nomme ton explorateur</li>
              <li>Réussis les missions et gagne des étoiles</li>
              <li>Fais évoluer ton niveau d'explorateur et gagne des badges !</li>
              <li>Tes parents sont heureux de découvrir le résultat de tes missions !</li>
            </ul>
            <Link to="/espace-enfant" className="mt-6 inline-block rounded-full bg-[#c75b39] px-6 py-3 font-extrabold text-[#f7f1e5] hover:bg-[#a84a2e]">Entrer dans l'espace enfant</Link>
          </article>
        </div>
      </section>

      {/* Trois entrées : seul, à plusieurs, en famille */}
      <section className="bg-[#f7f1e5]">
        <div className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
          <h2 className={titre}>Tu voyages comment ?</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              ['Seul', '1 voyageur, ta liste personnalisée selon ton mode de voyage et la météo, ton budget conseillé. Rien d\u2019oublié, rien en double.', '/preparer?profil=seul'],
              ['En groupe, entre amis', 'Qui prend quoi, réparti entre voyageurs, budget partagé et coût par voyageur. Fini les doublons.', '/preparer?profil=amis'],
              ['En famille', 'Parents, enfants et bébé. Le mode dédié avec Noma : ton enfant propose des objets en mission, tu valides.', '/preparer?profil=famille'],
            ].map(([a, b, href]) => (
              <article key={a} className="rounded-3xl border border-[#e2d5bd] bg-white p-6">
                <h3 className="text-xl font-bold">{a}</h3>
                <p className="mt-2 text-[#5d6d63]">{b}</p>
                <Link to={href} className="mt-4 inline-block font-bold text-[#174f3a] underline underline-offset-4 hover:text-[#c75b39]">Préparer ce voyage</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Réassurance */}
      <section className="bg-[#efe0c8]">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Gratuit', 'préparation, compte et sauvegarde'],
            ['Sans compte possible', 'tes choix restent alors dans cet onglet'],
            ['Enfants protégés', 'jamais visibles, aucun contact inconnu'],
            ['Pour tous', 'seul, à plusieurs ou en famille, chacun voit sa part'],
          ].map(([a, b]) => (
            <p key={a}><strong className="block text-lg">{a}</strong><span className="text-[#5d6d63]">{b}</span></p>
          ))}
        </div>
      </section>

      {/* 3. Problème */}
      <section className={section}>
        <h2 className={titre}>Préparer un voyage, c'est souvent une seule personne qui pense à tout.</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            ['Les oublis', 'La trousse, les gourdes, le chargeur : on s\u2019en aperçoit sur la route.'],
            ['Les doublons', 'Deux tentes, trois lampes, et personne n\u2019a pris l\u2019essentiel.'],
            ['Ceux qui ne préparent rien', 'Ils découvrent la liste au moment de partir, puis cherchent leurs affaires dans le sac des autres. En famille, les enfants préparent avec Noma.'],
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
              <p className="mt-2 text-[#5d6d63]">Budget suivi par rapport au prévu, missions des enfants en route en mode famille. Le GPS avec étapes sur carte et hors ligne est prévu en V2, la tribu des voyageurs en V3, pas encore disponibles.</p>
            </article>
            <article className="rounded-3xl bg-[#f7f1e5] p-6">
              <p className="font-bold text-[#174f3a]">Après</p>
              <h3 className="mt-1 text-xl font-bold">Garder la mémoire</h3>
              <p className="mt-2 text-[#5d6d63]">Carnet de voyage et album imprimé sont prévus en V2. Le deuxième voyage repart de tes listes et de tes habitudes.</p>
            </article>
          </div>
        </div>
      </section>

      {/* 5. Quiz */}
      <section id="preparer" className={section}>
        <h2 className={titre}>Essaie maintenant, avec ton vrai voyage</h2>
        <p className="mt-3 max-w-2xl text-lg text-[#5d6d63]">Ton profil, ton mode de voyage, tes dates : ta liste répartie apparaît. Sans compte, tout reste dans cet onglet. Avec ton compte gratuit, tu peux ensuite sauvegarder et partager le voyage.</p>
        <div className="mt-8"><Quiz restaurerSession /></div>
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
          <div><MissionNoma univers={UNIVERS[universParents]} /></div>
        </div>
      </section>

      {/* Noma, le crabe compagnon, présenté visuellement, jeu peluche détaillé plus tard */}
      <section id="noma" className="bg-[#f7f1e5]">
        <div className={`${section} grid items-center gap-10 lg:grid-cols-2`}>
          <div className="grid grid-cols-2 gap-4">
            <img src={ASSETS.nomaCompagnon} alt="Noma, le petit crabe compagnon, peluche orange à carapace matelassée et patchs de voyage" width={640} height={638} loading="lazy" className="col-span-2 w-full object-contain" />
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
            [Wallet, 'Budget clair', 'Prévu par postes, dépenses, reste et coût par voyageur, comparés en direct.'],
            [BellRing, 'Rappels au bon moment', 'J-21 train et vélos, J-3 passeports, la veille les gourdes.'],
            [Smartphone, 'Compte gratuit', 'Sauvegarde ton voyage et partage-le, chacun sur son téléphone.'],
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
                <span className="block text-sm font-semibold text-[#14231d]">Quiz de préparation, mission Noma en mode famille</span>
              </Link>
            );
          })}
        </div>
        <p className="mt-5 text-[#5d6d63]">Avion, bateau et kayak : pas encore disponibles.</p>
      </section>

      {/* 7 bis. GPS V2 et tribu V3 */}
      <section className="bg-white border-y border-[#e2d5bd]">
        <div className={section}>
          <p className="font-extrabold uppercase tracking-wide text-[#c75b39]">Pendant et après la préparation</p>
          <h2 className={`${titre} mt-2`}>Le GPS en V2, la tribu en V3</h2>
          <p className="mt-3 max-w-3xl text-lg text-[#5d6d63]">
            La préparation reste le cœur. Ensuite, l’itinéraire pourra vivre sur une carte hors ligne,
            puis les adultes pourront rencontrer d’autres voyageurs sur le même chemin, en sécurité.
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
              <span className="rounded-full bg-[#e9b44c] px-3 py-1 text-sm font-bold">Pas encore testée</span>
              <h3 className="mt-3 text-xl font-bold">Offre premium à venir</h3>
              <p className="mt-2 text-[#5d6d63]">Pas encore de prix annoncé : l'offre sera testée avec les premiers voyageurs. Rien n'est vendu aujourd'hui, et le payant ne bloquera jamais la préparation.</p>
              <Link to="/prix" className="mt-4 inline-block font-bold text-[#174f3a]">Voir le détail des prix</Link>
            </article>
          </div>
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
        <div id="acces" className="mt-12 rounded-3xl bg-[#efe0c8] p-8">
          <h2 className="text-3xl font-extrabold">Crée ton compte voyageur gratuit</h2>
          <p className="mt-3 max-w-2xl text-lg text-[#5d6d63]">Prépare ton vrai voyage, sauvegarde-le sur ton compte et partage Qui prend quoi avec les autres voyageurs.</p>
          <div className="mt-6"><AccesVoyageurs compact /></div>
        </div>
      </section>
    </>
  );
}
