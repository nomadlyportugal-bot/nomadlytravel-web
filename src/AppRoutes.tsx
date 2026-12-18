import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { REDIRECTIONS_ANCIENNES } from './data/seo';
import Layout from './components/Layout';
import Home from './pages/Home';
const EspaceEnfant = lazy(() => import('./pages/EspaceEnfant'));
const Pages = () => import('./pages/Pages');
const Application = lazy(() => Pages().then((m) => ({ default: m.Application })));
const Prix = lazy(() => Pages().then((m) => ({ default: m.Prix })));
const APropos = lazy(() => Pages().then((m) => ({ default: m.APropos })));
const Contact = lazy(() => Pages().then((m) => ({ default: m.Contact })));
const Legal = lazy(() => Pages().then((m) => ({ default: m.Legal })));
const FamilleUnivers = lazy(() => Pages().then((m) => ({ default: m.FamilleUnivers })));
const PreparerVoyage = lazy(() => Pages().then((m) => ({ default: m.PreparerVoyage })));
const GpsItineraire = lazy(() => Pages().then((m) => ({ default: m.GpsItineraire })));
const CarnetVoyage = lazy(() => Pages().then((m) => ({ default: m.CarnetVoyage })));
const NotFound = lazy(() => Pages().then((m) => ({ default: m.NotFound })));
const Compte = () => import('./pages/Account');
const Connexion = lazy(() => Compte().then((m) => ({ default: m.Connexion })));
const Inscription = lazy(() => Compte().then((m) => ({ default: m.Inscription })));
const ReinitialiserMotDePasse = lazy(() => Compte().then((m) => ({ default: m.ReinitialiserMotDePasse })));
const RejoindreVoyage = lazy(() => Compte().then((m) => ({ default: m.RejoindreVoyage })));
const TableauDeBord = lazy(() => Compte().then((m) => ({ default: m.TableauDeBord })));
const Chargement = () => <p className="mx-auto max-w-6xl px-4 py-14 font-semibold text-[#5d6d63]">Chargement de ton voyage…</p>;

export default function AppRoutes() {
  return (
    <Suspense fallback={<Chargement />}>
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="preparer" element={<PreparerVoyage />} />
        <Route path="espace-enfant" element={<EspaceEnfant />} />
        <Route path="application" element={<Application />} />
        <Route path="gps-itineraire" element={<GpsItineraire />} />
        <Route path="carnet-voyage" element={<CarnetVoyage />} />
        <Route path="prix" element={<Prix />} />
        <Route path="a-propos" element={<APropos />} />
        <Route path="contact" element={<Contact />} />
        <Route path="famille-velo" element={<FamilleUnivers id="velo" />} />
        <Route path="famille-van" element={<FamilleUnivers id="van" />} />
        <Route path="famille-rando" element={<FamilleUnivers id="rando" />} />
        <Route path="mentions-legales" element={
          <Legal titrePage="Mentions légales">
            <p>Nomadly est un service web de préparation et d’organisation de voyage, porté par Franck Salomon et Bruno Dos Santos.</p>
            <p>Contact : <a className="font-bold text-[#174f3a]" href="mailto:bonjour@nomadlytravel.com">bonjour@nomadlytravel.com</a></p>
            <p>Le site est hébergé sur GitHub Pages. Les comptes et voyages sauvegardés sont hébergés chez Supabase en Europe.</p>
            <p>Aucun paiement n’est demandé sur ce site. Aucune peluche et aucun téléchargement d’application mobile ne sont vendus ou proposés ici.</p>
          </Legal>
        } />
        <Route path="confidentialite" element={
          <Legal titrePage="Confidentialité">
            <p>Sans compte, ton voyage, tes étapes, ton carnet et tes rappels sont enregistrés sur cet appareil pour rester consultables hors ligne. Les e-mails des adultes invités ne sont pas conservés dans cette copie appareil.</p>
            <p>Si tu crées un compte, ton adresse e-mail, ton profil privé et les voyages que tu choisis de sauvegarder sont enregistrés chez Supabase en Europe. Un voyage sauvegardé contient liste, budget, dépenses, étapes, carnet, rappels, voyageurs déclarés, âges des enfants, animal et propositions enfant.</p>
            <p>Si le propriétaire partage un voyage, chaque membre accepté avec son compte voit et peut modifier ce voyage. Le lien ou code d’invitation expire, peut être régénéré ou fermé, et ne donne aucun accès sans connexion. Le code n’est pas conservé en clair sur le serveur. L’e-mail d’invitation d’un adulte est visible par le propriétaire seulement et retiré des exports partagés. Si le propriétaire demande l’envoi des invitations, Nomadly envoie l’e-mail aux adultes sélectionnés et conserve un journal privé de statut et de date pour éviter les doublons. Aucun e-mail d’invitation n’est adressé à un enfant ou à un adolescent.</p>
            <p>Il n’y a ni profil enfant public, ni messagerie, ni position d’enfant demandée. Un adolescent de 8 à 16 ans peut rejoindre un voyage comme membre supervisé sur invitation, avec prénom et âge déclarés dans le voyage. Un petit de 4 à 7 ans propose des objets via les parents, qui valident.</p>
            <p>Ta position actuelle n’est lue que si tu cliques sur Ma position et autorises ton navigateur. Elle s’affiche sur cet écran, n’est ni enregistrée ni partagée par Nomadly. La météo du départ envoie la destination saisie à Open-Meteo. Les liens carte et itinéraire ouvrent OpenStreetMap ou Google Maps avec les lieux que tu as saisis.</p>
            <p>Nomadly utilise le stockage local de ton navigateur pour la session connectée, le voyage sur cet appareil et le fonctionnement hors ligne. Aucun cookie publicitaire n’est déposé par Nomadly.</p>
            <p>Tu peux exporter tes données depuis ton compte, supprimer un voyage dont tu es propriétaire, quitter un voyage partagé et supprimer ton compte depuis ton tableau de bord. Pour exercer tes droits d’accès, de rectification ou d’effacement, écris à bonjour@nomadlytravel.com depuis l’adresse de ton compte.</p>
          </Legal>
        } />
        <Route path="conditions" element={
          <Legal titrePage="Conditions d'utilisation">
            <p>Nomadly aide à préparer et organiser un voyage, seul, à plusieurs ou en famille : liste Qui prend quoi, budget, étapes, rappels, carnet et missions enfant. Le service web est gratuit et aucun paiement n’est demandé sur ce site.</p>
            <p>Sans compte, le voyage est enregistré sur cet appareil. Connecté, tu peux le sauvegarder, le partager avec des membres acceptés, quitter un voyage partagé, et seul le propriétaire peut inviter, révoquer un membre ou supprimer le voyage.</p>
            <p>Le propriétaire est responsable des personnes qu’il invite et des informations déclarées dans le voyage. Un adolescent ne rejoint un voyage partagé que sur invitation et sous la responsabilité des adultes qui l’invitent. Un petit enfant utilise l’espace enfant sous la supervision de ses parents.</p>
            <p>Les listes, budgets conseillés, rappels, cartes externes et météos sont des aides à la préparation. Vérifie toujours papiers, réservations, conditions de route, météo et règles locales avant de partir. Nomadly ne remplace ni les services d’urgence, ni les professionnels du voyage, de la santé ou de la sécurité.</p>
            <p>Tu t’engages à ne pas utiliser Nomadly pour exposer un enfant, contacter un inconnu, publier des informations trompeuses ou accéder au voyage d’une autre personne sans invitation. Nomadly peut fermer un accès utilisé contrairement à ces règles.</p>
            <p>Contact : bonjour@nomadlytravel.com.</p>
          </Legal>
        } />
        {Object.entries(REDIRECTIONS_ANCIENNES).map(([ancien, cible]) => (
          <Route key={ancien} path={ancien.slice(1)} element={<Navigate to={cible} replace />} />
        ))}
        <Route path="campervans/*" element={<Navigate to="/famille-van" replace />} />
        <Route path="vans/*" element={<Navigate to="/famille-van" replace />} />
        <Route path="owner/*" element={<Navigate to="/a-propos" replace />} />
        <Route path="guides/*" element={<Navigate to="/application" replace />} />
        <Route path="community/*" element={<Navigate to="/" replace />} />
        <Route path="kids/*" element={<Navigate to="/espace-enfant" replace />} />
        <Route path="itineraries/*" element={<Navigate to="/gps-itineraire" replace />} />
        <Route path="connexion" element={<Connexion />} />
        <Route path="inscription" element={<Inscription />} />
        <Route path="rejoindre" element={<RejoindreVoyage />} />
        <Route path="tableau-de-bord" element={<TableauDeBord />} />
        <Route path="reinitialiser-mot-de-passe" element={<ReinitialiserMotDePasse />} />
        <Route path="admin" element={<Navigate to="/" replace />} />
        <Route path="dashboard" element={<Navigate to="/tableau-de-bord" replace />} />
        <Route path="my-dashboard" element={<Navigate to="/tableau-de-bord" replace />} />
        <Route path="admin/*" element={<Navigate to="/" replace />} />
        <Route path="login" element={<Navigate to="/connexion" replace />} />
        <Route path="register" element={<Navigate to="/inscription" replace />} />
        <Route path="about" element={<Navigate to="/a-propos" replace />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
    </Suspense>
  );
}
