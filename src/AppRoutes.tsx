import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import EspaceEnfant from './pages/EspaceEnfant';
import { Application, Prix, APropos, Contact, Legal, FamilleUnivers, PreparerVoyage, GpsItineraire, CarnetVoyage, Tribu, NotFound } from './pages/Pages';
import { Connexion, Inscription, ReinitialiserMotDePasse, RejoindreVoyage, TableauDeBord } from './pages/Account';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="preparer" element={<PreparerVoyage />} />
        <Route path="espace-enfant" element={<EspaceEnfant />} />
        <Route path="application" element={<Application />} />
        <Route path="gps-itineraire" element={<GpsItineraire />} />
        <Route path="carnet-voyage" element={<CarnetVoyage />} />
        <Route path="tribu" element={<Tribu />} />
        <Route path="prix" element={<Prix />} />
        <Route path="a-propos" element={<APropos />} />
        <Route path="contact" element={<Contact />} />
        <Route path="famille-velo" element={<FamilleUnivers id="velo" />} />
        <Route path="famille-van" element={<FamilleUnivers id="van" />} />
        <Route path="famille-rando" element={<FamilleUnivers id="rando" />} />
        <Route path="mentions-legales" element={
          <Legal titrePage="Mentions légales">
            <p>[Raison sociale à compléter]</p>
            <p>[Adresse à compléter]</p>
            <p>[Numéro d'immatriculation à compléter]</p>
            <p>Contact : nomadly.portugal@gmail.com</p>
            <p>[Hébergeur à compléter selon le déploiement choisi]</p>
            <p>[Dépôt de marque : à compléter quand le dépôt européen sera fait]</p>
          </Legal>
        } />
        <Route path="confidentialite" element={
          <Legal titrePage="Confidentialité">
            <p>Si tu crées un compte, ton adresse e-mail, ton mot de passe chiffré par le fournisseur d'authentification et ton profil privé sont enregistrés sur le serveur de compte Nomadly hébergé en Europe. Ton profil n'est lisible et modifiable que par toi. Sans compte, le voyage que tu prépares reste dans cet onglet et une liste enregistrée reste sur ton appareil. Connecté, si tu choisis de sauvegarder un voyage, sa liste, son budget, ses voyageurs déclarés, les âges des enfants, l'animal et les propositions sont enregistrés en Europe pour être retrouvés sur tes autres appareils. Si le propriétaire partage le voyage, chaque membre accepté avec son compte voit et peut modifier ce voyage partagé depuis son téléphone. Le lien ou le code d’invitation expire, peut être régénéré ou fermé, et ne donne aucun accès sans compte connecté. Le code n’est pas conservé en clair sur le serveur. Pour ajouter une personne adulte, prénom et e-mail d’invitation peuvent être enregistrés ; cet e-mail reste visible par le propriétaire seulement, jamais par les autres membres, et il est retiré des exports partagés. Si le propriétaire clique sur l’envoi des invitations, Nomadly envoie à ces adultes un e-mail avec le lien du voyage et garde un journal d’envoi privé au propriétaire, statut et date, pour éviter les doublons. Aucun e-mail d’invitation n’est envoyé à un enfant ou à un adolescent.</p>
            <p>Les enfants ne sont jamais visibles par des inconnus : un adolescent de 8 à 16 ans peut rejoindre comme membre supervisé sur invitation des parents, avec prénom, âge et explorateur seulement, aucun e-mail enfant collecté dans le voyage ; un petit de 4 à 7 ans propose des objets en mission via les parents, qui valident avant que ça entre dans la liste. Le propriétaire peut révoquer un membre ; supprimer le voyage ou son compte propriétaire supprime le voyage partagé pour tous.</p>
            <p>[Responsable du traitement du compte, des voyages et des invitations à compléter]</p>
            <p>[Durée de conservation du compte, des voyages et des journaux d'invitation à compléter]</p>
          </Legal>
        } />
        <Route path="conditions" element={
          <Legal titrePage="Conditions d'utilisation">
            <p>Nomadly aide à préparer un voyage, seul, à plusieurs ou en famille. Le compte voyageur est réel : il garde ton profil privé. Sans compte, le voyage préparé reste dans l'onglet. Connecté, tu peux le sauvegarder, le partager avec des membres acceptés chacun sur son téléphone, quitter un voyage partagé, et seul le propriétaire peut inviter, révoquer ou supprimer le voyage.</p>
            <p>[Conditions complètes à rédiger au lancement commercial, avec l'offre premium si elle est confirmée.]</p>
          </Legal>
        } />
        {/* Anciennes routes de l'ancien produit : redirigées vers l'organisateur de voyage */}
        <Route path="vans/*" element={<Navigate to="/famille-van" replace />} />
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
  );
}
