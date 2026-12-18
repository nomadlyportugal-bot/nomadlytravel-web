import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Bike, BookOpen, BusFront, Footprints, Map, Users, CircleUserRound, Home, ChevronDown, Star, ListChecks } from 'lucide-react';
import { Logo2027 } from './Brand';

export function Logo() { return <Logo2027 />; }

const PREPARER = [
  ['/famille-velo', Bike, 'À vélo', 'Sacoches, casques et répartition'],
  ['/famille-van', BusFront, 'En van', 'Couchages, repas et affaires de chacun'],
  ['/famille-rando', Footprints, 'En rando', 'Sacs équilibrés et affaires de chacun'],
] as const;

export default function Layout() {
  const { pathname } = useLocation();
  const [menuPreparer, setMenuPreparer] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const panneauMobileRef = useRef<HTMLDivElement>(null);
  const navMobileRef = useRef<HTMLElement>(null);
  const pointeurDansMenu = useRef(false);
  // Après une fermeture explicite (clic, Échap, scroll) curseur encore sur le
  // menu, le survol/focus ne doit pas le rouvrir tant que le curseur n'est
  // pas ressorti : c'était la cause du menu impossible à fermer.
  const rouvrirBloque = useRef(false);
  const [menuMobile, setMenuMobile] = useState(false);
  const fermerPreparer = () => {
    setMenuPreparer(false);
    if (pointeurDansMenu.current) rouvrirBloque.current = true;
  };
  useEffect(() => {
    const titres: Record<string, string> = {
      '/': 'Nomadly · Prépare, vis et garde tes voyages',
      '/preparer': 'Préparer ton voyage · Nomadly',
      '/espace-enfant': 'Espace enfant · Nomadly',
      '/application': "L'application · Nomadly",
      '/gps-itineraire': 'GPS et itinéraire · Nomadly',
      '/carnet-voyage': 'Carnet de voyage · Nomadly',
      '/tribu': 'La tribu des voyageurs · Nomadly',
      '/prix': 'Prix · Nomadly',
      '/a-propos': 'À propos · Nomadly',
      '/contact': 'Contact · Nomadly',
      '/famille-velo': 'Préparer un voyage à vélo · Nomadly',
      '/famille-van': 'Préparer un voyage en van · Nomadly',
      '/famille-rando': 'Préparer une randonnée · Nomadly',
      '/connexion': 'Connexion · Nomadly',
      '/inscription': 'Inscription · Nomadly',
      '/tableau-de-bord': 'Tes voyages · Nomadly',
      '/reinitialiser-mot-de-passe': 'Nouveau mot de passe · Nomadly',
      '/mentions-legales': 'Mentions légales · Nomadly',
      '/confidentialite': 'Confidentialité · Nomadly',
      '/conditions': "Conditions d'utilisation · Nomadly",
    };
    document.title = titres[pathname] ?? 'Nomadly · Voyages pour tous';
    window.scrollTo(0, 0);
    setMenuPreparer(false);
    setMenuMobile(false);
    pointeurDansMenu.current = false;
    rouvrirBloque.current = false;
  }, [pathname]);
  // Fermeture universelle des deux menus Préparer : clic extérieur, Échap,
  // défilement de la page et redimensionnement ferment toujours, à toute largeur.
  useEffect(() => {
    const fermerTout = () => {
      setMenuPreparer(false);
      setMenuMobile(false);
      if (pointeurDansMenu.current) rouvrirBloque.current = true;
    };
    const clicDehors = (e: PointerEvent) => {
      const cible = e.target as Node;
      if (menuRef.current && !menuRef.current.contains(cible)) setMenuPreparer(false);
      if (!panneauMobileRef.current?.contains(cible) && !navMobileRef.current?.contains(cible)) setMenuMobile(false);
    };
    const echap = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      fermerTout();
      if (document.activeElement instanceof HTMLElement && menuRef.current?.contains(document.activeElement)) document.activeElement.blur();
    };
    const defilement = (e: Event) => { if (e.target === document) fermerTout(); };
    document.addEventListener('pointerdown', clicDehors);
    document.addEventListener('keydown', echap);
    window.addEventListener('scroll', defilement, { passive: true });
    window.addEventListener('resize', fermerTout);
    return () => {
      document.removeEventListener('pointerdown', clicDehors);
      document.removeEventListener('keydown', echap);
      window.removeEventListener('scroll', defilement);
      window.removeEventListener('resize', fermerTout);
    };
  }, []);
  const lien = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap text-[15px] font-bold ${isActive ? 'text-[#c75b39]' : 'text-[#14231d] hover:text-[#174f3a]'}`;
  return (
    <div className="min-h-screen bg-[#f7f1e5] text-[#14231d]">
      <header className="sticky top-0 z-40 border-b border-[#e2d5bd] bg-[#f7f1e5]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
          <Link to="/" aria-label="Nomadly, accueil"><Logo2027 /></Link>
          <nav className="hidden items-center gap-3 md:flex lg:gap-5 xl:gap-7" aria-label="Navigation principale">
            <div ref={menuRef} className="relative"
              onMouseEnter={() => { pointeurDansMenu.current = true; if (!rouvrirBloque.current) setMenuPreparer(true); }}
              onMouseLeave={() => { pointeurDansMenu.current = false; rouvrirBloque.current = false; setMenuPreparer(false); }}
              onFocus={() => { if (!rouvrirBloque.current) setMenuPreparer(true); }}
              onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setMenuPreparer(false); }}>
              <button type="button" aria-expanded={menuPreparer} aria-haspopup="true" onClick={() => { if (!menuPreparer) { rouvrirBloque.current = false; setMenuPreparer(true); } /* déjà ouvert au survol : le clic ne referme pas par surprise, fermeture au départ du curseur, Échap ou clic extérieur */ }}
                className={`flex items-center gap-1 whitespace-nowrap text-[15px] font-bold ${pathname.startsWith('/famille-') || pathname === '/preparer' ? 'text-[#c75b39]' : 'text-[#14231d] hover:text-[#174f3a]'}`}>
                Préparer <ChevronDown className={`h-4 w-4 transition ${menuPreparer ? 'rotate-180' : ''}`} />
              </button>
              {menuPreparer && (
                <div className="absolute left-1/2 top-full z-50 w-80 max-w-[calc(100vw-2rem)] -translate-x-1/2 pt-3">
                  <div className="rounded-3xl border border-[#e2d5bd] bg-white p-2 shadow-xl">
                    <Link to="/preparer" onClick={fermerPreparer} className="flex items-start gap-3 rounded-2xl px-4 py-3 hover:bg-[#f7f1e5]">
                      <ListChecks className="mt-0.5 h-6 w-6 shrink-0 text-[#174f3a]" />
                      <span><strong className="block text-[#14231d]">Préparer notre voyage</strong><span className="text-sm text-[#5d6d63]">Seul, en groupe ou en famille : la checklist simple à répartir</span></span>
                    </Link>
                    {PREPARER.map(([to, Icon, label, desc]) => (
                      <Link key={to} to={to} onClick={fermerPreparer} className="flex items-start gap-3 rounded-2xl px-4 py-3 hover:bg-[#f7f1e5]">
                        <Icon className="mt-0.5 h-6 w-6 shrink-0 text-[#174f3a]" />
                        <span><strong className="block text-[#14231d]">{label}</strong><span className="text-sm text-[#5d6d63]">{desc}</span></span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <NavLink to="/espace-enfant" className={({ isActive }) => `flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-[15px] font-extrabold ${isActive ? 'bg-[#c75b39] text-white' : 'bg-[#fff3d6] text-[#a84a2e] hover:bg-[#e9b44c] hover:text-[#14231d]'}`}>
              <Star className="h-4 w-4 fill-current" /> Espace enfant
            </NavLink>
            <NavLink to="/gps-itineraire" className={({ isActive }) => `${lien({ isActive })} hidden lg:block`}>GPS</NavLink>
            <NavLink to="/tribu" className={({ isActive }) => `${lien({ isActive })} hidden lg:block`}>Tribu</NavLink>
            <NavLink to="/prix" className={({ isActive }) => `${lien({ isActive })} hidden lg:block`}>Prix</NavLink>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/connexion" className="hidden items-center gap-2 whitespace-nowrap font-bold text-[#174f3a] hover:text-[#c75b39] sm:flex">
              <CircleUserRound className="h-5 w-5" /> <span className="hidden xl:inline">Compte</span>
            </Link>
            <Link to="/preparer" className="whitespace-nowrap rounded-full bg-[#174f3a] px-3 py-3 text-sm font-bold text-[#f7f1e5] shadow-sm hover:bg-[#0f3d2c] lg:px-6">
              Préparer notre voyage
            </Link>
          </div>
        </div>
      </header>
      <main className="pb-28 md:pb-0"><Outlet /></main>
      {/* Navigation mobile pensée application : Préparer ouvre le sous-menu vélo, van, rando */}
      {menuMobile && (
        <div ref={panneauMobileRef} className="fixed inset-x-3 bottom-24 z-40 max-h-[70vh] overflow-y-auto rounded-3xl border border-[#e2d5bd] bg-white p-2 shadow-xl md:hidden" role="menu" aria-label="Préparer, sous-menu">
          <Link to="/preparer" onClick={() => setMenuMobile(false)} className="flex items-center gap-3 rounded-2xl px-4 py-3 font-bold text-[#14231d] hover:bg-[#f7f1e5]">
            <ListChecks className="h-6 w-6 text-[#174f3a]" /> Préparer notre voyage
          </Link>
          {PREPARER.map(([to, Icon, label, desc]) => (
            <Link key={to} to={to} onClick={() => setMenuMobile(false)} className="flex items-center gap-3 rounded-2xl px-4 py-3 hover:bg-[#f7f1e5]">
              <Icon className="h-6 w-6 shrink-0 text-[#174f3a]" />
              <span><strong className="block text-[#14231d]">{label}</strong><span className="text-sm text-[#5d6d63]">{desc}</span></span>
            </Link>
          ))}
          <Link to="/gps-itineraire" onClick={() => setMenuMobile(false)} className="flex items-center gap-3 rounded-2xl px-4 py-3 font-bold text-[#14231d] hover:bg-[#f7f1e5]"><Map className="h-6 w-6 text-[#174f3a]" /> GPS et itinéraire</Link>
          <Link to="/carnet-voyage" onClick={() => setMenuMobile(false)} className="flex items-center gap-3 rounded-2xl px-4 py-3 font-bold text-[#14231d] hover:bg-[#f7f1e5]"><BookOpen className="h-6 w-6 text-[#174f3a]" /> Carnet de voyage</Link>
          <Link to="/tribu" onClick={() => setMenuMobile(false)} className="flex items-center gap-3 rounded-2xl px-4 py-3 font-bold text-[#14231d] hover:bg-[#f7f1e5]"><Users className="h-6 w-6 text-[#174f3a]" /> La tribu</Link>
          <Link to="/prix" onClick={() => setMenuMobile(false)} className="flex items-center gap-3 rounded-2xl px-4 py-3 font-bold text-[#14231d] hover:bg-[#f7f1e5]">Prix</Link>
        </div>
      )}
      <nav ref={navMobileRef} className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-4 rounded-3xl border border-[#e2d5bd] bg-[#fffdf8] px-2 py-2 text-[#14231d] shadow-xl md:hidden" aria-label="Navigation mobile">
        <Link to="/" onClick={() => setMenuMobile(false)} className={`flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-bold ${pathname === '/' ? 'bg-[#174f3a] text-white' : 'text-[#5d6d63]'}`}>
          <Home className="h-5 w-5" />Accueil
        </Link>
        <button type="button" aria-expanded={menuMobile} aria-haspopup="true" onClick={() => setMenuMobile((v) => !v)}
          className={`flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-bold ${menuMobile || pathname.startsWith('/famille-') || pathname === '/preparer' ? 'bg-[#174f3a] text-white' : 'text-[#5d6d63]'}`}>
          <ListChecks className="h-5 w-5" />Préparer
        </button>
        <Link to="/espace-enfant" onClick={() => setMenuMobile(false)} className={`flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-extrabold ${pathname === '/espace-enfant' ? 'bg-[#c75b39] text-white' : 'bg-[#fff3d6] text-[#a84a2e]'}`}>
          <Star className="h-5 w-5 fill-current" />Enfant
        </Link>
        <Link to="/connexion" onClick={() => setMenuMobile(false)} className={`flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-bold ${pathname.startsWith('/connexion') || pathname.startsWith('/inscription') ? 'bg-[#174f3a] text-white' : 'text-[#5d6d63]'}`}>
          <CircleUserRound className="h-5 w-5" />Compte
        </Link>
      </nav>
      <footer className="border-t border-[#e2d5bd] bg-[#efe0c8] text-[#14231d]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-36 pt-12 sm:px-6 md:grid-cols-4 md:pb-12">
          <div className="md:col-span-2">
            <Logo2027 />
            <p className="mt-4 max-w-sm text-[#5d6d63]">Prépare, vis et garde tes voyages, seul, à plusieurs ou en famille. Chacun sait quoi prendre, même les enfants.</p>
          </div>
          <nav aria-label="Voyager" className="flex flex-col gap-3">
            <p className="font-display text-lg font-bold">Voyager</p>
            <Link to="/famille-velo" className="flex items-center gap-2 hover:text-[#a84a2e]"><Bike className="h-4 w-4" /> À vélo</Link>
            <Link to="/famille-van" className="flex items-center gap-2 hover:text-[#a84a2e]"><BusFront className="h-4 w-4" /> En van</Link>
            <Link to="/famille-rando" className="flex items-center gap-2 hover:text-[#a84a2e]"><Footprints className="h-4 w-4" /> En rando</Link>
            <Link to="/gps-itineraire" className="hover:text-[#a84a2e]">GPS et itinéraire · V2</Link>
            <Link to="/carnet-voyage" className="hover:text-[#a84a2e]">Carnet de voyage · V2</Link>
            <Link to="/tribu" className="hover:text-[#a84a2e]">La tribu · V3</Link>
          </nav>
          <nav aria-label="Nomadly" className="flex flex-col gap-3">
            <p className="font-display text-lg font-bold">Nomadly</p>
            <Link to="/espace-enfant" className="font-bold text-[#a84a2e] hover:text-[#c75b39]">⭐ Espace enfant</Link>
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
