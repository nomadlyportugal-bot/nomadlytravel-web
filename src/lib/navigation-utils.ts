interface NavLink {
  href: string;
  labelKey: string; // i18n key instead of static label
  requiresAuth?: boolean;
  hideForOwners?: boolean;
  showOnlyForOwners?: boolean;
  showOnlyForAdmins?: boolean;
  children?: NavLink[];
}

export type { NavLink };

export const getNavLinks = (isAuthenticated: boolean, isOwner: boolean, isAdmin: boolean = false): NavLink[] => {
  const allLinks: NavLink[] = [
    { href: "/campervans", labelKey: "nav.campervans" },
    { href: "/sales", labelKey: "nav.buy" },
    {
      href: "/itineraries",
      labelKey: "nav.itineraries",
      children: [
        { href: "/itineraries", labelKey: "nav.itineraries" },
        { href: "/navigator", labelKey: "nav.navigator" },
      ]
    },
    {
      href: "/community",
      labelKey: "nav.community",
      children: [
        { href: "/community", labelKey: "nav.community" },
        { href: "/kids", labelKey: "nav.kidsQuest" },
      ]
    },
    { href: "/guides", labelKey: "nav.guides" },
    { href: "/pricing", labelKey: "footer.pricing" },
    {
      href: "/messages",
      labelKey: "nav.messages",
      requiresAuth: true,
    },
    {
      href: "/become-owner",
      labelKey: "nav.becomeOwner",
      hideForOwners: true,
    },
    {
      href: "/super-admin",
      labelKey: "nav.superAdmin",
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
