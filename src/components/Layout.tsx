import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Bike, BusFront, Footprints, Map, Users, CircleUserRound, Home } from 'lucide-react';
import { Logo2027 } from './Brand';

export function Logo() { return <Logo2027 />; }

const NAV = [
  ['/famille-velo', 'Vélo'],
  ['/famille-van', 'Van'],
  ['/famille-rando', 'Rando'],
  ['/gps-itineraire', 'GPS'],
  ['/tribu', 'Tribu'],
  ['/prix', 'Prix'],
] as const;

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    const titres: Record<string, string> = {
      '/': 'Nomadly · Prépare, vis et garde tes voyages, en famille',
      '/application': "L'application · Nomadly",
      '/gps-itineraire': 'GPS et itinéraire · Nomadly',
      '/tribu': 'La tribu des familles · Nomadly',
      '/prix': 'Prix · Nomadly',
      '/a-propos': 'À propos · Nomadly',
      '/contact': 'Contact · Nomadly',
      '/famille-velo': 'Famille à vélo · Nomadly',
      '/famille-van': 'Famille en van · Nomadly',
      '/famille-rando': 'Famille en rando · Nomadly',
      '/connexion': 'Connexion · Nomadly',
      '/inscription': 'Inscription · Nomadly',
      '/tableau-de-bord': 'Mon voyage · Nomadly',
      '/admin': 'Admin · Nomadly',
      '/mentions-legales': 'Mentions légales · Nomadly',
      '/confidentialite': 'Confidentialité · Nomadly',
      '/conditions': "Conditions d'utilisation · Nomadly",
    };
    document.title = titres[pathname] ?? 'Nomadly · Voyages en famille';
    window.scrollTo(0, 0);
  }, [pathname]);
  const dediee = pathname.startsWith('/famille-');
  const lien = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap text-[15px] font-bold ${isActive ? 'text-[#c75b39]' : 'text-[#14231d] hover:text-[#174f3a]'}`;
  return (
    <div className="min-h-screen bg-[#f7f1e5] text-[#14231d]">
      <header className="sticky top-0 z-40 border-b border-[#e2d5bd] bg-[#f7f1e5]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" aria-label="Nomadly, accueil"><Logo2027 /></Link>
          {!dediee && (
            <nav className="hidden items-center gap-7 lg:flex" aria-label="Navigation principale">
              {NAV.map(([to, label]) => <NavLink key={to} to={to} className={lien}>{label}</NavLink>)}
            </nav>
          )}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/connexion" className="hidden items-center gap-2 whitespace-nowrap font-bold text-[#174f3a] hover:text-[#c75b39] sm:flex">
              <CircleUserRound className="h-5 w-5" /> Compte
            </Link>
            <a href="/#preparer" className="whitespace-nowrap rounded-full bg-[#174f3a] px-4 py-3 text-sm font-bold text-[#f7f1e5] shadow-sm hover:bg-[#0f3d2c] sm:px-6">
              Préparer notre voyage
            </a>
          </div>
        </div>
      </header>
      <main className="pb-24 lg:pb-0"><Outlet /></main>
      {/* Navigation mobile pensée application */}
      <nav className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-5 rounded-3xl border border-[#e2d5bd] bg-[#fffdf8] px-2 py-2 text-[#14231d] shadow-xl lg:hidden" aria-label="Navigation mobile">
        {[
          ['/', Home, 'Accueil'],
          ['/famille-velo', Bike, 'Vélo'],
          ['/gps-itineraire', Map, 'GPS'],
          ['/tribu', Users, 'Tribu'],
          ['/connexion', CircleUserRound, 'Compte'],
        ].map(([to, Icon, label]) => {
          const I = Icon as typeof Home;
          const actif = to === '/' ? pathname === '/' : pathname.startsWith(to as string);
          return (
            <Link key={to as string} to={to as string} className={`flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-bold ${actif ? 'bg-[#174f3a] text-white' : 'text-[#5d6d63]'}`}>
              <I className="h-5 w-5" />{label as string}
            </Link>
          );
        })}
      </nav>
      <footer className="border-t border-[#e2d5bd] bg-[#efe0c8] text-[#14231d]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-32 pt-12 sm:px-6 md:grid-cols-4 lg:pb-12">
          <div className="md:col-span-2">
            <Logo2027 />
            <p className="mt-4 max-w-sm text-[#5d6d63]">Prépare, vis et garde tes voyages, en famille. Chacun sait quoi prendre, même les enfants.</p>
          </div>
          <nav aria-label="Voyager" className="flex flex-col gap-3">
            <p className="font-display text-lg font-bold">Voyager</p>
            <Link to="/famille-velo" className="flex items-center gap-2 hover:text-[#a84a2e]"><Bike className="h-4 w-4" /> Famille à vélo</Link>
            <Link to="/famille-van" className="flex items-center gap-2 hover:text-[#a84a2e]"><BusFront className="h-4 w-4" /> Famille en van</Link>
            <Link to="/famille-rando" className="flex items-center gap-2 hover:text-[#a84a2e]"><Footprints className="h-4 w-4" /> Famille en rando</Link>
            <Link to="/gps-itineraire" className="hover:text-[#a84a2e]">GPS et itinéraire · V2</Link>
            <Link to="/tribu" className="hover:text-[#a84a2e]">La tribu · V3</Link>
          </nav>
          <nav aria-label="Nomadly" className="flex flex-col gap-3">
            <p className="font-display text-lg font-bold">Nomadly</p>
            <Link to="/application" className="hover:text-[#a84a2e]">L'application</Link>
            <Link to="/prix" className="hover:text-[#a84a2e]">Prix</Link>
            <Link to="/a-propos" className="hover:text-[#a84a2e]">À propos</Link>
            <Link to="/contact" className="hover:text-[#a84a2e]">Contact</Link>
            <Link to="/mentions-legales" className="hover:text-[#a84a2e]">Mentions légales</Link>
            <Link to="/confidentialite" className="hover:text-[#a84a2e]">Confidentialité</Link>
            <Link to="/conditions" className="hover:text-[#a84a2e]">Conditions d'utilisation</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
