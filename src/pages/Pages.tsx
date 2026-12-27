import { ASSETS, NomaFamily, useExplorateurPartage } from '@/components/Brand';
import { Link } from 'react-router-dom';
import AccesVoyageurs from '@/components/AccesVoyageurs';
import Quiz from '@/components/Quiz';
import MissionNoma from '@/components/MissionNoma';
import { CarnetReel, GpsReel, RappelsReels } from '@/components/VoyageReel';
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
          <h2 className="text-3xl font-extrabold">Prépare ton voyage</h2>
          <p className="mt-3 text-lg text-[#5d6d63]">Compte gratuit pour sauvegarder et partager, ou préparation immédiate sans compte.</p>
          <div className="mt-6"><AccesVoyageurs compact /></div>
        </div>
      </section>
    </>
  );
}

export function Application() {
  const blocs: [string, string[]][] = [
    ['Avant le voyage', ['Destination, dates, durée et météo du départ', 'Vélo, van ou camping-car, randonnée, animal déclaré', 'Adultes, enfants, bébés et invitations du voyage', 'Qui prend quoi, réparti par prénom', 'Budget conseillé, postes, dépenses et reste', 'Rappels J-21, J-3, veille, départ, étapes et retour', 'Missions Noma : enfant propose, parents valident']],
    ['Pendant le voyage', ['Étapes enregistrées, carte et itinéraire externe', 'Position actuelle seulement si tu l’autorises, jamais partagée', 'Voyage consultable hors ligne sur cet appareil après première ouverture', 'Dépenses comparées au budget', 'Coches et attributions partagées avec les membres acceptés']],
    ['Après le voyage', ['Carnet texte enregistré sur appareil et compte', 'Souvenirs datés avec humeur et défis Noma', 'Export de tes données depuis ton compte', 'Nouveau voyage depuis Préparer']],
  ];
  return (
    <section className={section}>
      <h1 className={titre}>Nomadly sur le web</h1>
      <p className="mt-4 max-w-3xl text-lg text-[#5d6d63]">Prépare, vis et garde tes voyages, seul, à plusieurs ou en famille. Chaque fonction ci-dessous est utilisable ici, sur téléphone et ordinateur.</p>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {blocs.map(([t, items]) => (
          <article key={t} className="rounded-3xl bg-white border border-[#e2d5bd] p-7">
            <h2 className="text-2xl font-extrabold">{t}</h2>
            <ul className="mt-4 space-y-2 text-[#5d6d63]">{items.map((i) => <li key={i}>· {i}</li>)}</ul>
          </article>
        ))}
      </div>
      <div className="mt-10"><GpsReel compact /></div>
      <div className="mt-10"><RappelsReels compact /></div>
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
      <span className="rounded-full bg-[#dce8dd] px-3 py-1 text-sm font-extrabold text-[#174f3a]">Étapes, carte, position consentie</span>
      <h1 className={`${titre} mt-5`}>GPS et itinéraire de voyage</h1>
      <p className="mt-4 max-w-3xl text-lg text-[#5d6d63]">Enregistre tes étapes, ouvre leur carte, lance l’itinéraire adapté à ton mode de voyage et consulte ton voyage hors ligne sur cet appareil.</p>
      <div className="mt-8 flex flex-wrap items-center gap-5 rounded-3xl border border-[#e2d5bd] bg-white p-5">
        <img src={ASSETS.nomaCompagnon} alt="Noma, le petit crabe compagnon" width={640} height={638} loading="lazy" className="h-28 w-32 object-contain" />
        <p className="min-w-[240px] flex-1 text-lg text-[#5d6d63]"><strong className="text-[#14231d]">Noma suit le voyage.</strong> Chaque étape terminée donne une étoile à l’enfant dans son espace. Sa position n’est jamais demandée.</p>
      </div>
      <div className="mt-10"><GpsReel /></div>
      <div className="mt-10"><RappelsReels /></div>
    </section>
  );
}

export function CarnetVoyage() {
  return (
    <section className={section}>
      <span className="rounded-full bg-[#dce8dd] px-3 py-1 text-sm font-extrabold text-[#174f3a]">Souvenirs texte enregistrés</span>
      <h1 className={`${titre} mt-5`}>Le carnet de voyage</h1>
      <p className="mt-4 max-w-3xl text-lg text-[#5d6d63]">Un titre, quelques mots, une date et une humeur. Les défis de Noma aident les enfants à raconter aussi. Le carnet est enregistré sur cet appareil et dans ton compte quand tu sauvegardes.</p>
      <div className="mt-10"><CarnetReel /></div>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {[['Pendant le voyage', 'Un souvenir par jour suffit, même court.'], ['Les enfants racontent', 'Défis Noma et mots à eux, dans le voyage familial, sans profil public ni contact inconnu, visibles seulement par les membres acceptés du voyage.'], ['Partagé seulement avec ton groupe', 'Les membres acceptés du voyage voient le carnet sauvegardé sur le compte.']].map(([a,b]) => (
          <article key={a} className="rounded-3xl bg-white border border-[#e2d5bd] p-6"><h2 className="text-xl font-extrabold">{a}</h2><p className="mt-2 text-[#5d6d63]">{b}</p></article>
        ))}
      </div>
    </section>
  );
}

export function Prix() {
  return (
    <section className={section}>
      <h1 className={titre}>Prix</h1>
      <p className="mt-4 max-w-3xl text-lg text-[#5d6d63]">Nomadly web est gratuit. Aucun paiement n’est demandé sur ce site.</p>
      <article className="mt-10 max-w-2xl rounded-3xl border-2 border-[#174f3a] bg-white p-8">
        <h2 className="text-2xl font-extrabold">Gratuit</h2>
        <p className="mt-2 text-5xl font-extrabold">0 €</p>
        <ul className="mt-5 space-y-2 text-[#5d6d63]">
          <li>· Voyage, liste générée et répartie</li><li>· Budget, dépenses et rappels</li>
          <li>· Étapes, carte, itinéraire et carnet texte</li><li>· Compte, sauvegarde et partage du voyage</li>
          <li>· Missions avec Noma pour les enfants</li>
        </ul>
      </article>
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
        <p>Nomadly est porté par Franck Salomon et Bruno Dos Santos, avec une règle simple : les enfants participent au voyage familial sans jamais être exposés à des inconnus.</p>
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
      <p className="mt-4 text-lg text-[#5d6d63]">Une question ou un retour de voyage ? Écris-nous : <a className="font-bold text-[#174f3a]" href="mailto:bonjour@nomadlytravel.com">bonjour@nomadlytravel.com</a></p>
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
      <div className="mt-6 max-w-4xl space-y-4 text-[#43534a]">{children}</div>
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
