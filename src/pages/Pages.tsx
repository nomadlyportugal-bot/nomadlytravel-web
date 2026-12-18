import { ASSETS, NomaFamily, useExplorateurPartage } from '@/components/Brand';
import { Link } from 'react-router-dom';
import AccesVoyageurs from '@/components/BetaForm';
import Quiz from '@/components/Quiz';
import MissionNoma from '@/components/MissionNoma';
import { FutureLinks, GpsDemo, TribuDemo } from '@/components/FutureFeatures';
import { CarnetDemo, ItineraireDemo } from '@/components/V2Lot';
import { UNIVERS, type UniversId } from '@/data/content';

const section = 'mx-auto max-w-6xl px-4 py-14';
const titre = 'text-4xl font-extrabold leading-tight';

export function FamilleUnivers({ id }: { id: UniversId }) {
  const u = UNIVERS[id];
  const { universParents, assistant } = useExplorateurPartage();
  const enFamille = assistant.profil === 'famille' && assistant.enfants > 0;
  return (
    <>
      <section className="mx-auto max-w-6xl px-4 py-12">
        <p className="inline-block rounded-full bg-[#efe0c8] px-4 py-1 font-bold">Voyage · {u.label}</p>
        <h1 className={`${titre} mt-5 max-w-3xl`}>{u.titre}</h1>
        <p className="mt-4 max-w-2xl text-lg text-[#5d6d63]">{u.promesse} Réponds à trois questions, ta liste répartie apparaît, avec ou sans compte.</p>
        <div className="mt-8"><Quiz universInitial={id} /></div>
      </section>
      {enFamille && (
      <section className="bg-white border-y border-[#e2d5bd]">
        <div className={`${section} grid items-center gap-10 lg:grid-cols-2`}>
          <div>
            <h2 className="text-3xl font-extrabold">Ton enfant prépare son sac avec Noma</h2>
            <p className="mt-4 text-lg text-[#5d6d63]">Noma, c'est le petit crabe compagnon. Ton explorateur, petit de 4 à 7 ans ou adolescent de 8 à 16 ans, n'a pas de nom : ton enfant le nomme lui-même, ou il prend son nom. Mission courte, objets adaptés au {u.label.toLowerCase()} : l'enfant propose, les parents valident, puis il coche ce qu'il trouve, étoiles et patchs gagnés, personne d'autre ne le voit.</p>
          </div>
          <MissionNoma univers={UNIVERS[universParents]} />
        </div>
      </section>
      )}
      <section id="acces" className={section}>
        <div className="rounded-3xl bg-[#efe0c8] p-8">
          <h2 className="text-3xl font-extrabold">Teste avec ton vrai voyage</h2>
          <p className="mt-3 text-lg text-[#5d6d63]">Compte gratuit pour sauvegarder et partager, ou préparation immédiate sans compte.</p>
          <div className="mt-6"><AccesVoyageurs compact /></div>
        </div>
      </section>
    </>
  );
}

export function Application() {
  const blocs: [string, string, string[]][] = [
    ['Avant le voyage', 'Disponible maintenant', ['Où va-t-on : destination, dates, durée, lessive en route', 'Comment voyagez-vous : vélo, van ou camping-car, à pied, road trip', 'Avec qui : adultes, enfants, invitation par lien', 'Qui prend quoi : liste générée selon le mode de voyage, répartie par personne', 'Budget du voyage et coût par voyageur', 'Rappels 3 semaines avant, 3 jours avant, la veille', 'Missions avec Noma le crabe : les enfants nomment leur explorateur, remplissent leur sac et gagnent des étoiles']],
    ['Pendant le voyage', 'En partie V2', ['Dépenses comparées au budget prévu', 'GPS et itinéraire : étapes sur carte, consultables hors ligne (V2)', 'Coffre-fort documents chiffré sur le téléphone (V2)', 'SOS hors ligne, appel 112 et position aux proches (V2, à encadrer avec soin)']],
    ['Fin du voyage', 'V2', ['Carnet de voyage (V2)', 'Album photo imprimé (V2)', 'Préparer le deuxième voyage à partir du premier']],
    ['Plus tard', 'V3 et après', ['La tribu : rencontres entre adultes sur le même itinéraire, badges, commentaires et suggestions (V3), enfants jamais visibles', 'Lieux et activités autour de l\u2019itinéraire (V3)', 'Noma, le crabe compagnon, peluche et jeu, présenté en détail plus tard, aucun prix annoncé']],
  ];
  return (
    <section className={section}>
      <h1 className={titre}>L'application Nomadly</h1>
      <p className="mt-4 max-w-3xl text-lg text-[#5d6d63]">
        Prépare, vis et garde tes voyages, seul, à plusieurs ou en famille. Une première version iOS a été validée par l'App Store
        le 14 décembre 2026 et elle est en cours de refonte. Chaque fonction ci-dessous est étiquetée par version,
        rien n'est promis avant d'exister.
      </p>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {blocs.map(([t, badge, items]) => (
          <article key={t} className="rounded-3xl bg-white border border-[#e2d5bd] p-7">
            <span className="rounded-full bg-[#dce8dd] px-3 py-1 text-sm font-bold text-[#174f3a]">{badge}</span>
            <h2 className="mt-3 text-2xl font-extrabold">{t}</h2>
            <ul className="mt-4 space-y-2 text-[#5d6d63]">
              {items.map((i) => <li key={i}>· {i}</li>)}
            </ul>
          </article>
        ))}
      </div>
      <FutureLinks />
      <div className="mt-10"><GpsDemo compact /></div>
      <div className="mt-10"><TribuDemo compact /></div>
      <div id="acces" className="mt-12 rounded-3xl bg-[#efe0c8] p-8">
        <h2 className="text-3xl font-extrabold">Crée ton compte voyageur gratuit</h2>
        <div className="mt-6"><AccesVoyageurs compact /></div>
      </div>
    </section>
  );
}

export function GpsItineraire() {
  return (
    <section className={section}>
      <span className="rounded-full bg-[#e9b44c] px-3 py-1 text-sm font-extrabold">Prévu en V2, pas encore disponible</span>
      <h1 className={`${titre} mt-5`}>GPS et itinéraire de voyage</h1>
      <p className="mt-4 max-w-3xl text-lg text-[#5d6d63]">
        La préparation vient d’abord. Ensuite, en V2, le voyage pourra continuer sur une carte :
        étapes choisies par les adultes, pause, étape du soir et arrivée, avec un itinéraire
        consultable hors ligne quand le réseau disparaît.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-5 rounded-3xl border border-[#e2d5bd] bg-white p-5">
        <img src={ASSETS.nomaCompagnon} alt="Noma, le petit crabe compagnon, entier avec ses pinces, sa carapace à patchs et son appareil photo" width={640} height={638} loading="lazy" className="h-28 w-32 object-contain" />
        <p className="min-w-[240px] flex-1 text-lg text-[#5d6d63]"><strong className="text-[#14231d]">Noma, le petit crabe, suit le voyage.</strong> À chaque étape terminée, une étoile pour l'enfant dans son espace, pendant que les parents gardent la carte et la position.</p>
      </div>
      <div className="mt-10"><GpsDemo /></div>
      <div className="mt-10"><ItineraireDemo /></div>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {[
          ['Étapes sur carte', 'Chaque étape du voyage devient visible pour les adultes qui organisent.'],
          ['Hors ligne', 'L’itinéraire prévu reste consultable sans réseau, comme le demande le voyage itinérant.'],
          ['Enfants protégés', 'Aucune position publique des enfants, aucune demande de position réelle dans cette démonstration.'],
        ].map(([a, b]) => (
          <article key={a} className="rounded-3xl bg-white border border-[#e2d5bd] p-6">
            <h2 className="text-xl font-extrabold">{a}</h2>
            <p className="mt-2 text-[#5d6d63]">{b}</p>
          </article>
        ))}
      </div>
      <div id="acces" className="mt-12 rounded-3xl bg-[#efe0c8] p-8">
        <h2 className="text-3xl font-extrabold">Teste d’abord la préparation</h2>
        <p className="mt-3 text-lg text-[#5d6d63]">Le GPS est prévu en V2, pas encore disponible. Aujourd'hui, tu peux déjà préparer Qui prend quoi, le budget, les rappels et, en famille, les missions avec Noma.</p>
        <div className="mt-6"><AccesVoyageurs compact /></div>
      </div>
    </section>
  );
}

export function CarnetVoyage() {
  return (
    <section className={section}>
      <span className="rounded-full bg-[#e9b44c] px-3 py-1 text-sm font-extrabold">Prévu en V2, pas encore disponible</span>
      <h1 className={`${titre} mt-5`}>Le carnet de voyage</h1>
      <p className="mt-4 max-w-3xl text-lg text-[#5d6d63]">
        Préparer, c'est le début. Pendant le voyage, le carnet garde ce qui compte : un titre, quelques mots,
        une humeur, et les défis de Noma, le petit crabe, pour que les enfants racontent aussi. En V2, chaque
        étape terminée de l'itinéraire pourra ouvrir sa page de carnet.
      </p>
      <div className="mt-10"><CarnetDemo /></div>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {[['Pendant le voyage', 'Un souvenir par jour suffit, même court. Le carnet ne demande pas un roman.'],
          ['Les enfants racontent', 'Défis de Noma, dessins et mots à eux, validés par les parents, jamais visibles par des inconnus.'],
          ['Album plus tard', "L'album photo imprimé viendra après le carnet, quand les voyageurs auront de quoi le remplir. Aucun prix annoncé."]].map(([a,b]) => (
          <article key={a} className="rounded-3xl bg-white border border-[#e2d5bd] p-6"><h2 className="text-xl font-extrabold">{a}</h2><p className="mt-2 text-[#5d6d63]">{b}</p></article>
        ))}
      </div>
      <div id="acces" className="mt-12 rounded-3xl bg-[#efe0c8] p-8">
        <h2 className="text-3xl font-extrabold">Commence par préparer ton voyage</h2>
        <p className="mt-3 text-lg text-[#5d6d63]">Le carnet est prévu en V2, pas encore disponible. Aujourd'hui, tu peux déjà préparer Qui prend quoi, le budget, les rappels et, en famille, les missions avec Noma.</p>
        <div className="mt-6"><AccesVoyageurs compact /></div>
      </div>
    </section>
  );
}

export function Tribu() {
  return (
    <section className={section}>
      <span className="rounded-full bg-[#c75b39] px-3 py-1 text-sm font-extrabold text-white">Prévu en V3, pas encore disponible</span>
      <h1 className={`${titre} mt-5`}>La tribu des voyageurs</h1>
      <p className="mt-4 max-w-3xl text-lg text-[#5d6d63]">
        Plus tard, les adultes pourront rencontrer d’autres voyageurs sur le même itinéraire,
        partager des conseils et gagner des badges d’explorateur. Les enfants restent hors de la tribu :
        jamais visibles, jamais contactables.
      </p>
      <div className="mt-10"><TribuDemo /></div>
      <div id="acces" className="mt-12 rounded-3xl bg-[#efe0c8] p-8">
        <h2 className="text-3xl font-extrabold">Commence par préparer ton voyage</h2>
        <p className="mt-3 text-lg text-[#5d6d63]">La tribu est prévue en V3, pas encore disponible. Aujourd'hui, la préparation et le partage du voyage sont déjà là.</p>
        <div className="mt-6"><AccesVoyageurs compact /></div>
      </div>
    </section>
  );
}

export function Prix() {
  return (
    <section className={section}>
      <h1 className={titre}>Prix</h1>
      <p className="mt-4 max-w-3xl text-lg text-[#5d6d63]">Règle simple : tout ce qui sert à préparer reste gratuit et vraiment utile. Le payant ajoutera du confort, il ne bloquera jamais la préparation.</p>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <article className="rounded-3xl border-2 border-[#174f3a] bg-white p-8">
          <h2 className="text-2xl font-extrabold">Gratuit</h2>
          <p className="mt-2 text-5xl font-extrabold">0 €</p>
          <ul className="mt-5 space-y-2 text-[#5d6d63]">
            <li>· Voyage, liste générée et répartie</li>
            <li>· Budget et rappels</li>
            <li>· Missions avec Noma pour les enfants</li>
            <li>· Aucune donnée du voyage dans le lien copié</li>
          </ul>
        </article>
        <article className="rounded-3xl bg-white border border-[#e2d5bd] p-8">
          <span className="rounded-full bg-[#e9b44c] px-3 py-1 text-sm font-bold">Hypothèse à tester, rien à payer aujourd'hui</span>
          <h2 className="mt-3 text-2xl font-extrabold">Offre premium à venir</h2>
          <p className="mt-2 text-[#5d6d63]">Pas encore de prix : l'offre sera testée avec les premiers voyageurs avant d'être annoncée. Confort envisagé : modèles avancés, statistiques, exports, album et souvenirs en V2.</p>
        </article>
      </div>
      <div id="acces" className="mt-12 rounded-3xl bg-[#efe0c8] p-8">
        <h2 className="text-3xl font-extrabold">Commence gratuitement</h2>
        <div className="mt-6"><AccesVoyageurs compact /></div>
      </div>
    </section>
  );
}

export function APropos() {
  return (
    <section className={section}>
      <h1 className={titre}>À propos</h1>
      <div className="mt-6 max-w-3xl space-y-4 text-lg text-[#5d6d63]">
        <p>Nomadly aide tous les voyageurs en itinérance douce, seul, à plusieurs ou en famille, vélo, van ou camping-car, randonnée, à préparer leur voyage ensemble, le vivre, puis en garder la mémoire.</p>
        <p>La promesse tient en une question : qui prend quoi ? Personne n'oublie rien, personne ne porte deux fois la même chose, et les enfants participent grâce à Noma, le petit crabe compagnon, et à un explorateur que chaque enfant nomme lui-même.</p>
        <p>[Présentation des fondateurs à compléter : noms, parcours, photo. Le collègue associé de Franck n'est pas encore nommé publiquement.]</p>
      </div>
      <div id="acces" className="mt-12 rounded-3xl bg-[#efe0c8] p-8">
        <h2 className="text-3xl font-extrabold">Crée ton compte voyageur gratuit</h2>
        <div className="mt-6"><AccesVoyageurs compact /></div>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section className={section}>
      <h1 className={titre}>Contact</h1>
      <p className="mt-4 text-lg text-[#5d6d63]">Une question, un voyage à tester, un retour de voyage ? Écris-nous : <a className="font-bold text-[#174f3a]" href="mailto:nomadly.portugal@gmail.com">nomadly.portugal@gmail.com</a></p>
      <div id="acces" className="mt-12 rounded-3xl bg-[#efe0c8] p-8">
        <h2 className="text-3xl font-extrabold">Ou crée ton compte gratuit</h2>
        <div className="mt-6"><AccesVoyageurs compact /></div>
      </div>
    </section>
  );
}

export function Legal({ titrePage, children }: { titrePage: string; children: React.ReactNode }) {
  return (
    <section className={section}>
      <h1 className={titre}>{titrePage}</h1>
      <div className="mt-6 max-w-3xl space-y-4 text-[#5d6d63]">{children}</div>
    </section>
  );
}

export function NotFound() {
  return (
    <section className={`${section} text-center`}>
      <NomaFamily className="mx-auto w-full max-w-[380px]" />
      <h1 className={`${titre} mt-6`}>Cette page n'existe pas</h1>
      <p className="mt-4 text-lg text-[#5d6d63]">Le chemin continue par ici.</p>
      <Link to="/" className="mt-6 inline-block rounded-2xl bg-[#174f3a] px-8 py-4 font-bold text-white">Retour à l'accueil</Link>
    </section>
  );
}

export function PreparerVoyage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <p className="inline-block rounded-full bg-[#efe0c8] px-4 py-1 font-bold">Préparer</p>
      <h1 className={`${titre} mt-5 max-w-3xl`}>La checklist complète de ton voyage, simple à répartir.</h1>
      <p className="mt-4 max-w-2xl text-lg text-[#5d6d63]">
        Seul, en groupe entre amis ou en famille. À vélo, en van ou camping-car, en rando, avec un animal si tu veux.
        Nomadly te donne d'abord la liste courte de ton profil, puis le reste du catalogue quand tu le demandes.
      </p>
      <div className="mt-8"><Quiz restaurerSession /></div>
    </section>
  );
}
