interface NavLink {
  href: string;
  label: string;
  requiresAuth?: boolean;
  hideForOwners?: boolean;
  showOnlyForOwners?: boolean;
  showOnlyForAdmins?: boolean;
}

export const getNavLinks = (isAuthenticated: boolean, isOwner: boolean, isAdmin: boolean = false): NavLink[] => {
  const allLinks: NavLink[] = [
    { href: "/campervans", label: "Camping-Cars" },
    { href: "/itineraries", label: "Itinéraires" },
    { href: "/community", label: "La Tribu" },
    { href: "/guides", label: "Guides" },
    {
      href: "/messages",
      label: "Messages",
      requiresAuth: true,
    },
    { 
      href: "/become-owner", 
      label: "Devenir Loueur",
      hideForOwners: true,
    },
    {
      href: "/super-admin",
      label: "Super Admin",
      requiresAuth: true,
      showOnlyForAdmins: true,
    },
  ];

  return allLinks.filter(link => {
    if (link.requiresAuth && !isAuthenticated) return false;
    if (link.hideForOwners && isOwner) return false;
    if (link.showOnlyForOwners && !isOwner) return false;
    if (link.showOnlyForAdmins && !isAdmin) return false;
    return true;
  });
};
