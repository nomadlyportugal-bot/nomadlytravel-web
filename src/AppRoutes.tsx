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
const FamilleUnivers = lazy(() => Pages().then((m) => ({ default: m.FamilleUnivers })));
const PreparerVoyage = lazy(() => Pages().then((m) => ({ default: m.PreparerVoyage })));
const GpsItineraire = lazy(() => Pages().then((m) => ({ default: m.GpsItineraire })));
const CarnetVoyage = lazy(() => Pages().then((m) => ({ default: m.CarnetVoyage })));
const LegalPages = () => import('./pages/LegalPages');
const MentionsLegales = lazy(() => LegalPages().then((m) => ({ default: m.MentionsLegales })));
const Confidentialite = lazy(() => LegalPages().then((m) => ({ default: m.Confidentialite })));
const ConditionsUtilisation = lazy(() => LegalPages().then((m) => ({ default: m.ConditionsUtilisation })));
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
        <Route path="mentions-legales" element={<MentionsLegales />} />
        <Route path="confidentialite" element={<Confidentialite />} />
        <Route path="conditions" element={<ConditionsUtilisation />} />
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
