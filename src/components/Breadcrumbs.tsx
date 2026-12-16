import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  path: string;
}

// Static route-to-breadcrumb mapping for SEO pages
const ROUTE_LABELS: Record<string, string> = {
  "/campervans": "Nos Camping-Cars",
  "/campervans/algarve": "Algarve",
  "/campervans/lisbonne": "Lisbonne",
  "/campervans/porto": "Porto",
  "/campervans/faro": "Faro",
  "/campervans/lagos": "Lagos",
  "/location-entre-particuliers": "Location Entre Particuliers",
  "/location-camping-car-pas-cher": "Location Pas Cher",
  "/road-trip-portugal": "Road Trip Portugal",
  "/itineraries": "Itinéraires",
  "/guides": "Guides",
  "/community": "Communauté",
  "/faq": "FAQ",
  "/about": "À Propos",
  "/contact": "Contact",
  "/pricing": "Tarifs",
  "/become-owner": "Devenir Propriétaire",
  "/sales": "Véhicules en Vente",
  "/terms": "CGV",
  "/privacy": "Confidentialité",
  "/legal": "Mentions Légales",
  "/cookies": "Cookies",
  "/kids": "Espace Kids",
  "/kids/coloriages": "Coloriages",
};

interface BreadcrumbsProps {
  /** Override auto-detected breadcrumbs with custom items */
  items?: BreadcrumbItem[];
  /** Optional custom label for the current (last) breadcrumb */
  currentLabel?: string;
  /** Additional CSS classes */
  className?: string;
}

const Breadcrumbs = ({ items, currentLabel, className = "" }: BreadcrumbsProps) => {
  const location = useLocation();

  // Build breadcrumbs from current path if no custom items provided
  const breadcrumbs: BreadcrumbItem[] = items || (() => {
    const segments = location.pathname.split("/").filter(Boolean);
    const crumbs: BreadcrumbItem[] = [];

    let currentPath = "";
    for (const segment of segments) {
      currentPath += `/${segment}`;
      const label = ROUTE_LABELS[currentPath] || decodeURIComponent(segment).replace(/-/g, " ");
      crumbs.push({
        label: label.charAt(0).toUpperCase() + label.slice(1),
        path: currentPath,
      });
    }

    return crumbs;
  })();

  // Override the last item's label if currentLabel is provided
  if (currentLabel && breadcrumbs.length > 0) {
    breadcrumbs[breadcrumbs.length - 1].label = currentLabel;
  }

  // Don't render on homepage
  if (breadcrumbs.length === 0) return null;

  return (
    <nav
      aria-label="Fil d'Ariane"
      className={`text-sm text-muted-foreground ${className}`}
    >
      <ol
        className="flex items-center flex-wrap gap-1"
        itemScope
        itemType="https://schema.org/BreadcrumbList"
      >
        {/* Home */}
        <li
          className="flex items-center"
          itemProp="itemListElement"
          itemScope
          itemType="https://schema.org/ListItem"
        >
          <Link
            to="/"
            className="flex items-center gap-1 hover:text-primary transition-colors"
            itemProp="item"
          >
            <Home className="h-3.5 w-3.5" />
            <span itemProp="name" className="sr-only sm:not-sr-only">Accueil</span>
          </Link>
          <meta itemProp="position" content="1" />
        </li>

        {/* Path segments */}
        {breadcrumbs.map((crumb, index) => {
          const isLast = index === breadcrumbs.length - 1;
          const position = index + 2; // +2 because Home is position 1

          return (
            <li
              key={crumb.path}
              className="flex items-center"
              itemProp="itemListElement"
              itemScope
              itemType="https://schema.org/ListItem"
            >
              <ChevronRight className="h-3.5 w-3.5 mx-1 text-muted-foreground/50 flex-shrink-0" />
              {isLast ? (
                <span
                  className="font-medium text-foreground truncate max-w-[200px]"
                  itemProp="name"
                  aria-current="page"
                >
                  {crumb.label}
                </span>
              ) : (
                <Link
                  to={crumb.path}
                  className="hover:text-primary transition-colors truncate max-w-[200px]"
                  itemProp="item"
                >
                  <span itemProp="name">{crumb.label}</span>
                </Link>
              )}
              <meta itemProp="position" content={String(position)} />
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
