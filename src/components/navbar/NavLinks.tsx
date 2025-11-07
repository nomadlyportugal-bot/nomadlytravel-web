import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

interface NavLink {
  href: string;
  label: string;
}

interface NavLinksProps {
  links: NavLink[];
  onLinkClick?: () => void;
  isMobile?: boolean;
}

export const NavLinks = ({ links, onLinkClick, isMobile = false }: NavLinksProps) => {
  return (
    <>
      {links.map((link) => (
        <li key={link.href}>
          <Link
            to={link.href}
            className={cn(
              "text-foreground/80 hover:text-primary font-medium transition-colors",
              isMobile && "block"
            )}
            onClick={onLinkClick}
          >
            {link.label}
          </Link>
        </li>
      ))}
    </>
  );
};
