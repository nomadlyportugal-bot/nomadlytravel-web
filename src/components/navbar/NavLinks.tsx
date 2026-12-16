import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";
import type { NavLink } from "@/lib/navigation-utils";

interface NavLinksProps {
  links: NavLink[];
  onLinkClick?: () => void;
  isMobile?: boolean;
  isTransparent?: boolean;
}



const DropdownNavItem = ({ 
  link, 
  onLinkClick, 
  isMobile,
  isTransparent
}: { 
  link: NavLink; 
  onLinkClick?: () => void; 
  isMobile: boolean;
  isTransparent?: boolean;
}) => {


  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (isMobile) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMobile]);

  if (isMobile) {
    return (
      <>
        <li>
          <button
            onClick={() => setOpen(!open)}
            className="w-full flex items-center justify-between text-foreground/80 hover:text-primary font-medium transition-colors"
          >
            {t(link.labelKey)}
            <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
          </button>
        </li>
        {open && link.children?.map((child) => (
          <li key={child.href} className="pl-4">
            <Link
              to={child.href}
              className="block text-foreground/70 hover:text-primary font-medium transition-colors text-sm"
              onClick={onLinkClick}
            >
              {t(child.labelKey)}
            </Link>
          </li>
        ))}
      </>
    );
  }

  return (
    <li ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "flex items-center gap-1 font-bold transition-colors",
          isTransparent ? "text-primary hover:text-primary/80" : "text-slate-500 hover:text-slate-900"
        )}


      >
        {t(link.labelKey)}
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-2 min-w-[180px] bg-background border border-border rounded-lg shadow-lg py-1 z-50">
          {link.children?.map((child) => (
            <Link
              key={child.href}
              to={child.href}
              className="block px-4 py-2.5 text-sm text-foreground/80 hover:text-primary hover:bg-muted transition-colors"
              onClick={() => { setOpen(false); onLinkClick?.(); }}
            >
              {t(child.labelKey)}
            </Link>
          ))}
        </div>
      )}
    </li>
  );
};

export const NavLinks = ({ links, onLinkClick, isMobile = false, isTransparent = false }: NavLinksProps) => {


  const { t } = useTranslation();
  
  return (
    <>
      {links.map((link) => 
        link.children ? (
          <DropdownNavItem key={link.href} link={link} onLinkClick={onLinkClick} isMobile={isMobile} isTransparent={isTransparent} />


        ) : (
          <li key={link.href}>
            <Link
              to={link.href}
              className={cn(
                "font-bold transition-colors",
                isTransparent ? "text-primary hover:text-primary/80" : "text-slate-500 hover:text-slate-900",
                isMobile && "block text-foreground/80 hover:text-primary font-medium"
              )}


              onClick={onLinkClick}
            >
              {t(link.labelKey)}
            </Link>
          </li>
        )
      )}
    </>
  );
};
