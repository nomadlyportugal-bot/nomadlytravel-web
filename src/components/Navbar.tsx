import { useState, useEffect, useMemo } from "react";
import { Menu, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { getNavLinks } from "@/lib/navigation-utils";
import { NavLinks } from "@/components/navbar/NavLinks";
import { UserMenu } from "@/components/navbar/UserMenu";

const Navbar = () => {
  const { user } = useAuth();
  const { data: userRole } = useUserRole(user?.id);
  const isOwner = userRole?.isOwner || false;
  const isAdmin = userRole?.isAdmin || false;
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isHomepage = location.pathname === "/";

  const navLinks = useMemo(
    () => getNavLinks(!!user, isOwner, isAdmin),
    [user, isOwner, isAdmin]
  );

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.classList.add('menu-open');
    } else {
      document.body.classList.remove('menu-open');
    }
    return () => document.body.classList.remove('menu-open');
  }, [isMobileMenuOpen]);

  // Navbar is ALWAYS light-aware now
  const textColorClass = isScrolled ? "text-slate-900" : (isHomepage ? "text-primary" : "text-slate-900");
  const bgColorClass = isScrolled ? "bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm" : "bg-transparent";
  const heightClass = isScrolled ? "h-12 md:h-14" : "h-16 md:h-20";

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-[101] transition-all duration-300 pt-[env(safe-area-inset-top,0px)] ${bgColorClass}`}>
        <nav className={`container mx-auto px-6 flex items-center justify-between transition-all duration-300 ${heightClass}`}>
          <Link to="/" className={`text-2xl font-black tracking-tighter transition-all hover:scale-105 active:scale-95 ${textColorClass}`}>
            Nomadly
          </Link>

          {/* Desktop Navigation */}
          <ul className="hidden md:flex items-center gap-6 text-[10px] font-black uppercase tracking-widest transition-colors">
            <NavLinks 
              links={navLinks} 
              isTransparent={!isScrolled && isHomepage} 
            />
          </ul>

          <div className="hidden md:flex items-center gap-4">
            <UserMenu 
              user={user} 
              isOwner={isOwner} 
            />
          </div>

          {/* Mobile Menu Button */}
          <button
            className={`md:hidden w-10 h-10 flex items-center justify-center rounded-full transition-colors ${isScrolled ? "text-slate-900 bg-slate-50" : (isHomepage ? "text-primary bg-primary/10" : "text-slate-900 bg-slate-100")}`}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </nav>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-[100] bg-white animate-in fade-in duration-300 flex flex-col pt-[calc(5rem+env(safe-area-inset-top,0px))] px-6 overflow-y-auto">
          <ul className="space-y-6">
            <NavLinks links={navLinks} isMobile onLinkClick={() => setIsMobileMenuOpen(false)} />
            <li className="pt-6 border-t border-slate-100">
              <UserMenu user={user} isOwner={isOwner} isMobile onActionClick={() => setIsMobileMenuOpen(false)} />
            </li>
          </ul>
        </div>
      )}
    </>
  );
};

export default Navbar;
