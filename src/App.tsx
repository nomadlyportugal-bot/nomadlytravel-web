import { BrowserRouter, HashRouter } from 'react-router-dom';
import AppRoutes from './AppRoutes';
import { FournisseurCompte } from './lib/auth';

// Routage par ancre uniquement pour l'aperçu autonome en un seul fichier.
const Router = import.meta.env.VITE_HASH_ROUTER === '1' ? HashRouter : BrowserRouter;

export default function App() {
  return (
    <Router>
      <FournisseurCompte>
        <AppRoutes />
      </FournisseurCompte>
    </Router>
  );
}
