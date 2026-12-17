import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import EspaceEnfant from './pages/EspaceEnfant';
import { Application, Prix, APropos, Contact, Legal, FamilleUnivers, GpsItineraire, CarnetVoyage, Tribu, NotFound } from './pages/Pages';
import { Connexion, Inscription, TableauDeBord } from './pages/Account';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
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
            <p>Le site est en démonstration : les écrans de compte ne créent pas de vrai compte, aucun identifiant n'est envoyé ni enregistré. Tes choix sont gardés dans cet onglet seulement, le temps de la session, et rien n'est envoyé à un serveur. Le bouton de partage copie seulement l’adresse de la page, sans destination, budget ni choix.</p>
            <p>Les enfants ne sont jamais visibles par des inconnus : ils proposent des objets en mission et les parents valident avant que ça entre dans la liste.</p>
            <p>[Responsable du traitement des e-mails de la bêta à compléter]</p>
            <p>[Durée de conservation des e-mails de la bêta à compléter]</p>
          </Legal>
        } />
        <Route path="conditions" element={
          <Legal titrePage="Conditions d'utilisation">
            <p>Version prototype, gratuite, fournie pour tester la préparation de voyage, seul, à plusieurs ou en famille. Les écrans de compte sont une démonstration : aucun identifiant n'est envoyé ni enregistré, et aucun voyage n'est sauvegardé sur un serveur.</p>
            <p>[Conditions complètes à rédiger au lancement commercial, avec l'offre premium si elle est confirmée.]</p>
          </Legal>
        } />
        {/* Anciennes routes de l'ancien produit : redirigées vers l'organisateur de voyage */}
        <Route path="vans/*" element={<Navigate to="/famille-van" replace />} />
        <Route path="itineraries/*" element={<Navigate to="/gps-itineraire" replace />} />
        <Route path="connexion" element={<Connexion />} />
        <Route path="inscription" element={<Inscription />} />
        <Route path="tableau-de-bord" element={<TableauDeBord />} />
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
