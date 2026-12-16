interface NavLink {
  href: string;
  labelKey: string;
  requiresAuth?: boolean;
  hideForOwners?: boolean;
  showOnlyForOwners?: boolean;
  showOnlyForAdmins?: boolean;
  children?: NavLink[];
}

export type { NavLink };

export const getNavLinks = (isAuthenticated: boolean, _isOwner: boolean, isAdmin: boolean = false): NavLink[] => {
  const allLinks: NavLink[] = [
    { href: "/", labelKey: "Voyages" },
    { href: "/trip/new", labelKey: "Préparer" },
    { href: "/navigator", labelKey: "nav.navigator" },
    { href: "/community", labelKey: "nav.community" },
    { href: "/noma", labelKey: "Mode Noma" },
    { href: "/family", labelKey: "Famille" },
    {
      href: "/messages",
      labelKey: "nav.messages",
      requiresAuth: true,
    },
    {
      href: "/super-admin",
      labelKey: "nav.superAdmin",
      requiresAuth: true,
      showOnlyForAdmins: true,
    },
  ];

  return allLinks.filter((link) => {
    if (link.requiresAuth && !isAuthenticated) return false;
    if (link.showOnlyForAdmins && !isAdmin) return false;
    return true;
  });
};
