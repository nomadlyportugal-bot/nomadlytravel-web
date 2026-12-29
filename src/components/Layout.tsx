import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Bike, BookOpen, BusFront, Footprints, Map, CircleUserRound, Home, ChevronDown, Star, ListChecks } from 'lucide-react';
import { Logo2027 } from './Brand';
import { seoPourChemin, urlCanonique, OG_IMAGE } from '@/data/seo';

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
  const boutonPreparerRef = useRef<HTMLButtonElement>(null);
  const boutonMobileRef = useRef<HTMLButtonElement>(null);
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
    const seo = seoPourChemin(pathname);
    document.title = seo.title;
    const poser = (selecteur: string, attribut: string, valeur: string) => {
      document.querySelector(selecteur)?.setAttribute(attribut, valeur);
    };
    poser('meta[name="description"]', 'content', seo.description);
    poser('meta[name="robots"]', 'content', seo.index ? 'index,follow' : 'noindex,nofollow');
    poser('link[rel="canonical"]', 'href', urlCanonique(seo.path));
    poser('meta[property="og:title"]', 'content', seo.title);
    poser('meta[property="og:description"]', 'content', seo.description);
    poser('meta[property="og:url"]', 'content', urlCanonique(seo.path));
    poser('meta[property="og:image"]', 'content', OG_IMAGE);
    poser('meta[name="twitter:title"]', 'content', seo.title);
    poser('meta[name="twitter:description"]', 'content', seo.description);
    poser('meta[name="twitter:image"]', 'content', OG_IMAGE);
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
      const focusDansMenu = menuRef.current?.contains(document.activeElement) || panneauMobileRef.current?.contains(document.activeElement);
      if (!focusDansMenu) {
        setMenuPreparer(false);
        setMenuMobile(false);
      }
      if (pointeurDansMenu.current) rouvrirBloque.current = true;
    };
    const clicDehors = (e: PointerEvent) => {
      const cible = e.target as Node;
      if (menuRef.current && !menuRef.current.contains(cible)) setMenuPreparer(false);
      if (!panneauMobileRef.current?.contains(cible) && !navMobileRef.current?.contains(cible)) setMenuMobile(false);
    };
    const echap = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const focusDesktop = menuRef.current?.contains(document.activeElement);
      const focusMobile = panneauMobileRef.current?.contains(document.activeElement) || navMobileRef.current?.contains(document.activeElement);
      setMenuPreparer(false);
      setMenuMobile(false);
      if (pointeurDansMenu.current) rouvrirBloque.current = true;
      if (focusDesktop) boutonPreparerRef.current?.focus();
      else if (focusMobile) boutonMobileRef.current?.focus();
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
    `whitespace-nowrap rounded-full px-1 py-2.5 text-[15px] font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a84a2e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f1e5] ${isActive ? 'text-[#a84a2e] underline underline-offset-4' : 'text-[#14231d] hover:text-[#174f3a]'}`;
  return (
    <div className="min-h-screen bg-[#f7f1e5] text-[#14231d]">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#174f3a] focus:px-5 focus:py-3 focus:font-bold focus:text-white">Aller au contenu</a>
      <header className={pathname === '/' ? "absolute inset-x-0 top-0 z-40" : "sticky top-0 z-40 bg-[#f7f1e5]/95 backdrop-blur-xl"}>
        <div className="mx-auto flex max-w-[1672px] flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 sm:px-6">
          <Link to="/" aria-label="Nomadly, accueil" className="rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a84a2e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f1e5]"><Logo2027 /></Link>
          <nav className="hidden items-center gap-3 md:flex lg:gap-5 xl:gap-7" aria-label="Navigation principale">
            <div ref={menuRef} className="relative"
              onMouseEnter={() => { pointeurDansMenu.current = true; if (!rouvrirBloque.current) setMenuPreparer(true); }}
              onMouseLeave={() => { pointeurDansMenu.current = false; rouvrirBloque.current = false; if (!menuRef.current?.contains(document.activeElement)) setMenuPreparer(false); }}
              onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setMenuPreparer(false); }}>
              <button ref={boutonPreparerRef} type="button" aria-expanded={menuPreparer} aria-controls="preparer-panneau" aria-current={pathname.startsWith('/famille-') || pathname === '/preparer' ? 'page' : undefined}
                onClick={() => { const ouvrir = !menuPreparer; rouvrirBloque.current = !ouvrir && pointeurDansMenu.current; setMenuPreparer(ouvrir); }}
                onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setMenuPreparer(true); requestAnimationFrame(() => menuRef.current?.querySelector<HTMLElement>('#preparer-panneau a')?.focus()); } }}
                className={`flex items-center gap-1 whitespace-nowrap rounded-full px-1 py-2.5 text-[15px] font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a84a2e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f1e5] ${pathname.startsWith('/famille-') || pathname === '/preparer' ? 'text-[#a84a2e] underline underline-offset-4' : 'text-[#14231d] hover:text-[#174f3a]'}`}>
                Préparer <ChevronDown className={`h-4 w-4 transition ${menuPreparer ? 'rotate-180' : ''}`} aria-hidden="true" focusable="false" />
              </button>
              {menuPreparer && (
                <div id="preparer-panneau" className="absolute left-1/2 top-full z-50 w-80 max-w-[calc(100vw-2rem)] -translate-x-1/2 pt-3">
                  <div className="rounded-3xl border border-[#e2d5bd] bg-white p-2 shadow-xl">
                    <Link to="/preparer" onClick={fermerPreparer} className="flex items-start gap-3 rounded-2xl px-4 py-3 hover:bg-[#f7f1e5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#a84a2e]">
                      <ListChecks className="mt-0.5 h-6 w-6 shrink-0 text-[#174f3a]" aria-hidden="true" focusable="false" />
                      <span><strong className="block text-[#14231d]">Préparer notre voyage</strong><span className="text-sm text-[#5d6d63]">Seul, en groupe ou en famille : la checklist simple à répartir</span></span>
                    </Link>
                    {PREPARER.map(([to, Icon, label, desc]) => (
                      <Link key={to} to={to} onClick={fermerPreparer} className="flex items-start gap-3 rounded-2xl px-4 py-3 hover:bg-[#f7f1e5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#a84a2e]">
                        <Icon aria-hidden="true" focusable="false" className="mt-0.5 h-6 w-6 shrink-0 text-[#174f3a]" />
                        <span><strong className="block text-[#14231d]">{label}</strong><span className="text-sm text-[#5d6d63]">{desc}</span></span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <NavLink to="/espace-enfant" className={({ isActive }) => `flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-[15px] font-extrabold ${isActive ? 'bg-[#a84a2e] text-white' : 'bg-[#fff3d6] text-[#a84a2e] hover:bg-[#e9b44c] hover:text-[#14231d]'}`}>
              <Star className="h-4 w-4 fill-current" aria-hidden="true" focusable="false" /> Espace enfant
            </NavLink>
            <NavLink to="/gps-itineraire" className={({ isActive }) => `${lien({ isActive })} hidden lg:block`}>GPS</NavLink>
            <NavLink to="/carnet-voyage" className={({ isActive }) => `${lien({ isActive })} hidden lg:block`}>Carnet</NavLink>
            <NavLink to="/prix" className={({ isActive }) => `${lien({ isActive })} hidden lg:block`}>Prix</NavLink>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/connexion" aria-label="Compte" className="hidden items-center gap-2 whitespace-nowrap rounded-full px-2 py-2.5 font-bold text-[#174f3a] hover:text-[#8a3a1f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a84a2e] sm:flex">
              <CircleUserRound className="h-5 w-5" aria-hidden="true" focusable="false" /> <span className="hidden xl:inline">Compte</span>
            </Link>
            <Link to="/preparer" className="whitespace-nowrap rounded-full bg-[#174f3a] px-3 py-3 text-sm font-extrabold text-[#f7f1e5] shadow-lg shadow-[#174f3a]/20 transition hover:-translate-y-0.5 hover:bg-[#0f3d2c] motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a84a2e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f1e5] lg:px-6">
              Créer notre liste gratuite
            </Link>
          </div>
        </div>
      </header>
      <main id="contenu" tabIndex={-1} className="pb-28 outline-none md:pb-0"><Outlet /></main>
      <nav ref={navMobileRef} className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-4 rounded-3xl border border-[#e2d5bd] bg-[#fffdf8] px-2 py-2 text-[#14231d] shadow-xl md:hidden" aria-label="Navigation mobile">
        <Link to="/" aria-current={pathname === '/' ? 'page' : undefined} onClick={() => setMenuMobile(false)} className={`flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-bold ${pathname === '/' ? 'bg-[#174f3a] text-white' : 'text-[#5d6d63]'}`}>
          <Home className="h-5 w-5" aria-hidden="true" focusable="false" />Accueil
        </Link>
        <button ref={boutonMobileRef} type="button" aria-expanded={menuMobile} aria-controls="preparer-panneau-mobile" aria-current={pathname.startsWith('/famille-') || pathname === '/preparer' ? 'page' : undefined} onClick={() => setMenuMobile((v) => !v)}
          className={`flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-bold ${menuMobile || pathname.startsWith('/famille-') || pathname === '/preparer' ? 'bg-[#174f3a] text-white' : 'text-[#5d6d63]'}`}>
          <ListChecks className="h-5 w-5" aria-hidden="true" focusable="false" />Préparer
        </button>
        <Link to="/espace-enfant" aria-current={pathname === '/espace-enfant' ? 'page' : undefined} onClick={() => setMenuMobile(false)} className={`flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-extrabold ${pathname === '/espace-enfant' ? 'bg-[#a84a2e] text-white' : 'bg-[#fff3d6] text-[#a84a2e]'}`}>
          <Star className="h-5 w-5 fill-current" aria-hidden="true" focusable="false" />Enfant
        </Link>
        <Link to="/connexion" aria-current={pathname.startsWith('/connexion') || pathname.startsWith('/inscription') ? 'page' : undefined} onClick={() => setMenuMobile(false)} className={`flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-bold ${pathname.startsWith('/connexion') || pathname.startsWith('/inscription') ? 'bg-[#174f3a] text-white' : 'text-[#5d6d63]'}`}>
          <CircleUserRound className="h-5 w-5" aria-hidden="true" focusable="false" />Compte
        </Link>
      </nav>
      {/* Navigation mobile pensée application : Préparer ouvre le sous-menu vélo, van, rando */}
      {menuMobile && (
        <div ref={panneauMobileRef} className="fixed inset-x-3 bottom-24 overscroll-contain z-40 max-h-[70vh] overflow-y-auto rounded-3xl border border-[#e2d5bd] bg-white p-2 shadow-xl md:hidden" id="preparer-panneau-mobile" aria-label="Préparer, sous-menu">
          <Link to="/preparer" onClick={() => setMenuMobile(false)} className="flex items-center gap-3 rounded-2xl px-4 py-3 font-bold text-[#14231d] hover:bg-[#f7f1e5]">
            <ListChecks className="h-6 w-6 text-[#174f3a]" aria-hidden="true" focusable="false" /> Préparer notre voyage
          </Link>
          {PREPARER.map(([to, Icon, label, desc]) => (
            <Link key={to} to={to} onClick={() => setMenuMobile(false)} className="flex items-center gap-3 rounded-2xl px-4 py-3 hover:bg-[#f7f1e5]">
              <Icon aria-hidden="true" focusable="false" className="h-6 w-6 shrink-0 text-[#174f3a]" />
              <span><strong className="block text-[#14231d]">{label}</strong><span className="text-sm text-[#5d6d63]">{desc}</span></span>
            </Link>
          ))}
          <Link to="/gps-itineraire" onClick={() => setMenuMobile(false)} className="flex items-center gap-3 rounded-2xl px-4 py-3 font-bold text-[#14231d] hover:bg-[#f7f1e5]"><Map className="h-6 w-6 text-[#174f3a]" aria-hidden="true" focusable="false" /> GPS et itinéraire</Link>
          <Link to="/carnet-voyage" onClick={() => setMenuMobile(false)} className="flex items-center gap-3 rounded-2xl px-4 py-3 font-bold text-[#14231d] hover:bg-[#f7f1e5]"><BookOpen className="h-6 w-6 text-[#174f3a]" aria-hidden="true" focusable="false" /> Carnet de voyage</Link>
          <Link to="/prix" onClick={() => setMenuMobile(false)} className="flex items-center gap-3 rounded-2xl px-4 py-3 font-bold text-[#14231d] hover:bg-[#f7f1e5]">Prix</Link>
        </div>
      )}
      <footer className="border-t border-[#e2d5bd] bg-[#efe0c8] text-[#14231d]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-36 pt-12 sm:px-6 md:grid-cols-4 md:pb-12">
          <div className="md:col-span-2">
            <Logo2027 />
            <p className="mt-4 max-w-sm text-[#4a5a50]">Prépare, vis et garde tes voyages, seul, à plusieurs ou en famille. Chacun sait quoi prendre, même les enfants.</p>
          </div>
          <nav aria-label="Voyager" className="flex flex-col gap-3">
            <p className="font-display text-lg font-bold">Voyager</p>
            <Link to="/preparer" className="flex items-center gap-2 hover:text-[#8a3a1f] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a3a1f]"><ListChecks className="h-4 w-4" aria-hidden="true" focusable="false" /> Préparer</Link>
            <Link to="/famille-velo" className="flex items-center gap-2 hover:text-[#8a3a1f] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a3a1f]"><Bike className="h-4 w-4" aria-hidden="true" focusable="false" /> À vélo</Link>
            <Link to="/famille-van" className="flex items-center gap-2 hover:text-[#8a3a1f] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a3a1f]"><BusFront className="h-4 w-4" aria-hidden="true" focusable="false" /> En van</Link>
            <Link to="/famille-rando" className="flex items-center gap-2 hover:text-[#8a3a1f] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a3a1f]"><Footprints className="h-4 w-4" aria-hidden="true" focusable="false" /> En rando</Link>
            <Link to="/gps-itineraire" className="hover:text-[#8a3a1f] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a3a1f]">GPS et itinéraire</Link>
            <Link to="/carnet-voyage" className="hover:text-[#8a3a1f] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a3a1f]">Carnet de voyage</Link>
          </nav>
          <nav aria-label="Nomadly" className="flex flex-col gap-3">
            <p className="font-display text-lg font-bold">Nomadly</p>
            <Link to="/espace-enfant" className="font-bold text-[#8a3a1f] hover:text-[#7a2d18]">⭐ Espace enfant</Link>
            <Link to="/application" className="hover:text-[#8a3a1f] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a3a1f]">Nomadly sur le web</Link>
            <Link to="/prix" className="hover:text-[#8a3a1f] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a3a1f]">Prix</Link>
            <Link to="/a-propos" className="hover:text-[#8a3a1f] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a3a1f]">À propos</Link>
            <Link to="/contact" className="hover:text-[#8a3a1f] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a3a1f]">Contact</Link>
            <Link to="/mentions-legales" className="hover:text-[#8a3a1f] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a3a1f]">Mentions légales</Link>
            <Link to="/confidentialite" className="hover:text-[#8a3a1f] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a3a1f]">Confidentialité</Link>
            <Link to="/conditions" className="hover:text-[#8a3a1f] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a3a1f]">Conditions d'utilisation</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
