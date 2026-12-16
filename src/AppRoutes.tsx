
import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Index from './pages/Index';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';
import ProtectedRoute from './components/ProtectedRoute';
import RoleProtectedRoute from './components/RoleProtectedRoute';
import RequireRole from './components/RequireRole';
import Profile from './pages/Profile';

// Loading fallback pour les composants chargés paresseusement
const LoadingFallback = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-nomadly-orange"></div>
  </div>
);

// Chargement paresseux des composants pour améliorer les performances
const DashboardComponent = lazy(() => import('./pages/Dashboard'));
const VansComponent = lazy(() => import('./pages/Vans'));
const VanDetailComponent = lazy(() => import('./pages/VanDetail'));
const AddVanComponent = lazy(() => import('./pages/AddVan'));
const AddVanListingComponent = lazy(() => import('./pages/AddVanListing'));
const OwnerDashboardComponent = lazy(() => import('./pages/OwnerDashboard'));
const ItinerariesComponent = lazy(() => import('./pages/Itineraries'));
const ItineraryDetailComponent = lazy(() => import('./pages/ItineraryDetail'));
const ItineraryCreateComponent = lazy(() => import('./pages/ItineraryCreate'));

// Pages admin - utilisation de variables séparées pour éviter les conflits de chunk
const AdminDashboardComponent = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminItinerariesComponent = lazy(() => import('./pages/admin/AdminItineraries'));
const AdminItineraryEditComponent = lazy(() => import('./pages/AdminItineraryEdit'));
const AdminVansComponent = lazy(() => import('./pages/admin/AdminVans'));
const AdminVanEditComponent = lazy(() => import('./pages/admin/AdminVanEdit'));
const AdminUsersComponent = lazy(() => import('./pages/admin/AdminUsers'));
const AdminSettingsComponent = lazy(() => import('./pages/admin/AdminSettings'));

// Page À propos (à créer)
const AboutPage = () => (
  <div className="container mx-auto px-4 py-12">
    <h1 className="text-3xl font-bold mb-6 text-nomadly-text">À propos de Nomadly</h1>
    <div className="prose max-w-none text-nomadly-text">
      <p className="mb-4">
        Nomadly est votre partenaire de confiance pour explorer la liberté sur roues. Notre plateforme connecte les voyageurs avec des vans aménagés de qualité et des itinéraires soigneusement conçus pour vivre des aventures inoubliables.
      </p>
      <p className="mb-4">
        Que vous soyez un voyageur passionné à la recherche du van parfait pour votre prochaine aventure, ou un propriétaire souhaitant rentabiliser votre van aménagé, Nomadly est là pour vous.
      </p>
      <p className="mb-4">
        Cette page est en cours de construction et sera bientôt mise à jour avec plus d'informations sur notre équipe et notre mission.
      </p>
    </div>
  </div>
);

// Page Contact (à créer)
const ContactPage = () => (
  <div className="container mx-auto px-4 py-12">
    <h1 className="text-3xl font-bold mb-6 text-nomadly-text">Contactez-nous</h1>
    <div className="prose max-w-none text-nomadly-text">
      <p className="mb-4">
        Vous avez des questions ou besoin d'assistance ? N'hésitez pas à nous contacter.
      </p>
      <p className="mb-4">
        Email: <a href="mailto:contact@nomadly.com" className="text-nomadly-orange">contact@nomadly.com</a>
      </p>
      <p className="mb-4">
        Téléphone: +33 1 23 45 67 89
      </p>
      <p className="mb-4">
        Cette page est en cours de construction et un formulaire de contact sera bientôt disponible.
      </p>
    </div>
  </div>
);

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="app" element={<Index />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        
        {/* Pages statiques */}
        <Route path="about" element={<AboutPage />} />
        <Route path="contact" element={<ContactPage />} />
        
        {/* Page de profil utilisateur - Accessible à tous les utilisateurs authentifiés */}
        <Route path="profile" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />
        
        {/* Tableau de bord utilisateur - Accessible à tous les utilisateurs authentifiés */}
        <Route path="dashboard" element={
          <ProtectedRoute>
            <Suspense fallback={<LoadingFallback />}>
              <DashboardComponent />
            </Suspense>
          </ProtectedRoute>
        } />
        
        {/* Tableau de bord admin (Propriétaires de vans) - Protégé par rôle */}
        <Route path="my-dashboard" element={
          <RoleProtectedRoute allowedRoles={['admin', 'superadmin']}>
            <Suspense fallback={<LoadingFallback />}>
              <OwnerDashboardComponent />
            </Suspense>
          </RoleProtectedRoute>
        } />
        
        {/* Routes des vans */}
        <Route path="vans">
          <Route index element={
            <Suspense fallback={<LoadingFallback />}>
              <VansComponent />
            </Suspense>
          } />
          <Route path=":id" element={
            <Suspense fallback={<LoadingFallback />}>
              <VanDetailComponent />
            </Suspense>
          } />
          <Route path="add" element={
            <RoleProtectedRoute allowedRoles={['admin', 'superadmin']}>
              <Suspense fallback={<LoadingFallback />}>
                <AddVanComponent />
              </Suspense>
            </RoleProtectedRoute>
          } />
          <Route path="create-listing" element={
            <RoleProtectedRoute allowedRoles={['admin', 'superadmin']}>
              <Suspense fallback={<LoadingFallback />}>
                <AddVanListingComponent />
              </Suspense>
            </RoleProtectedRoute>
          } />
        </Route>
        
        {/* Routes des itinéraires */}
        <Route path="itineraries">
          <Route index element={
            <Suspense fallback={<LoadingFallback />}>
              <ItinerariesComponent />
            </Suspense>
          } />
          <Route path=":id" element={
            <Suspense fallback={<LoadingFallback />}>
              <ItineraryDetailComponent />
            </Suspense>
          } />
          <Route path="create" element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingFallback />}>
                <ItineraryCreateComponent />
              </Suspense>
            </ProtectedRoute>
          } />
        </Route>
        
        {/* Chemins alternatifs pour la création d'itinéraire */}
        <Route path="voyage/nouveau" element={
          <Navigate to="/itineraries/create" replace />
        } />
        <Route path="itineraire/create" element={
          <Navigate to="/itineraries/create" replace />
        } />
        
        {/* Routes Super Admin - Utilisation de RoleProtectedRoute avec vérification améliorée superadmin */}
        <Route path="admin">
          <Route index element={
            <RoleProtectedRoute allowedRoles={['superadmin']}>
              <Suspense fallback={<LoadingFallback />}>
                <AdminDashboardComponent />
              </Suspense>
            </RoleProtectedRoute>
          } />
          <Route path="itineraries" element={
            <RoleProtectedRoute allowedRoles={['superadmin']}>
              <Suspense fallback={<LoadingFallback />}>
                <AdminItinerariesComponent />
              </Suspense>
            </RoleProtectedRoute>
          } />
          <Route path="itineraries/:id" element={
            <RoleProtectedRoute allowedRoles={['superadmin']}>
              <Suspense fallback={<LoadingFallback />}>
                <AdminItineraryEditComponent />
              </Suspense>
            </RoleProtectedRoute>
          } />
          <Route path="vans" element={
            <RoleProtectedRoute allowedRoles={['superadmin']}>
              <Suspense fallback={<LoadingFallback />}>
                <AdminVansComponent />
              </Suspense>
            </RoleProtectedRoute>
          } />
          <Route path="vans/:id" element={
            <RoleProtectedRoute allowedRoles={['superadmin']}>
              <Suspense fallback={<LoadingFallback />}>
                <AdminVanEditComponent />
              </Suspense>
            </RoleProtectedRoute>
          } />
          <Route path="users" element={
            <RoleProtectedRoute allowedRoles={['superadmin']}>
              <Suspense fallback={<LoadingFallback />}>
                <AdminUsersComponent />
              </Suspense>
            </RoleProtectedRoute>
          } />
          <Route path="settings" element={
            <RoleProtectedRoute allowedRoles={['superadmin']}>
              <Suspense fallback={<LoadingFallback />}>
                <AdminSettingsComponent />
              </Suspense>
            </RoleProtectedRoute>
          } />
        </Route>
        
        {/* Route générique pour gérer les 404 */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
