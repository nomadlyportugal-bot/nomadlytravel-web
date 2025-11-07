interface NavLink {
  href: string;
  label: string;
  requiresAuth?: boolean;
  hideForOwners?: boolean;
  showOnlyForOwners?: boolean;
}

export const getNavLinks = (isAuthenticated: boolean, isOwner: boolean): NavLink[] => {
  const allLinks: NavLink[] = [
    { href: "/campervans", label: "Camping-Cars" },
    { href: "/itineraries", label: "Itinéraires" },
    { href: "/community", label: "La Tribu" },
    { href: "/guides", label: "Guides" },
    { 
      href: "/become-owner", 
      label: "Devenir Loueur",
      hideForOwners: true,
    },
    { 
      href: "/dashboard", 
      label: "Mon Compte",
      requiresAuth: true,
    },
  ];

  return allLinks.filter(link => {
    if (link.requiresAuth && !isAuthenticated) return false;
    if (link.hideForOwners && isOwner) return false;
    if (link.showOnlyForOwners && !isOwner) return false;
    return true;
  });
};
