export const SITE_URL = 'https://nomadlytravel.com';
export const OG_IMAGE = `${SITE_URL}/og-nomadly.png`;

export type SeoRoute = {
  path: string;
  title: string;
  description: string;
  heading: string;
  summary: string;
  index: boolean;
};

export const SEO_ROUTES: SeoRoute[] = [
  { path: '/', title: 'Nomadly · Qui prend quoi ? Checklist de voyage à répartir', description: 'La checklist complète de ton voyage, simple à répartir. Seul, en groupe ou en famille, à vélo, en van ou en rando, avec budget, rappels, itinéraire et missions Noma.', heading: 'Qui prend quoi ? La checklist complète de ton voyage, simple à répartir.', summary: 'Dis qui voyage et comment. Nomadly génère la liste courte de ton profil, la répartit entre les voyageurs et ajoute budget conseillé, rappels, étapes et carnet. En famille, chaque enfant prépare aussi son sac avec Noma, le petit crabe.', index: true },
  { path: '/preparer', title: 'Préparer ton voyage · Checklist répartie Nomadly', description: 'Prépare un voyage seul, en groupe ou en famille. Nomadly génère ta checklist, répartit Qui prend quoi par prénom et conseille ton budget.', heading: 'La checklist complète de ton voyage, simple à répartir.', summary: 'Choisis ton profil, les voyageurs, le mode de voyage, la destination et les dates. Ta liste répartie apparaît, avec budget, rappels et, en famille, le moment enfant avec Noma.', index: true },
  { path: '/espace-enfant', title: 'Espace enfant avec Noma · Nomadly', description: 'Ton enfant choisit son explorateur, lui donne son nom et prépare son sac en missions avec Noma. Il propose des objets, les parents valident.', heading: 'Ton espace, ton explorateur, tes missions avec Noma.', summary: 'Petit de 4 à 7 ans ou adolescent de 8 à 16 ans, chaque enfant nomme son explorateur, propose des objets en mission et gagne étoiles, patchs et niveaux. Les parents valident, sans profil public ni contact inconnu.', index: true },
  { path: '/application', title: 'Nomadly sur le web · Organisateur de voyage complet', description: 'Checklist répartie, budget, rappels, étapes, carte, carnet, sauvegarde et partage du voyage, sur téléphone et ordinateur.', heading: 'Nomadly sur le web, avant, pendant et après le voyage.', summary: 'Prépare la liste et le budget, enregistre les étapes et les dépenses pendant le voyage, puis garde tes souvenirs dans le carnet. Compte, sauvegarde et partage sont inclus.', index: true },
  { path: '/gps-itineraire', title: 'GPS et itinéraire de voyage · Nomadly', description: 'Enregistre tes étapes, ouvre leur carte, lance un itinéraire vélo, van ou marche et consulte ton voyage hors ligne sur cet appareil.', heading: 'GPS et itinéraire de voyage.', summary: 'Ajoute tes étapes datées, coche celles terminées, ouvre la carte ou l’itinéraire adapté à ton mode de voyage. Ta position n’est lue que si tu l’autorises et n’est ni enregistrée ni partagée.', index: true },
  { path: '/carnet-voyage', title: 'Carnet de voyage · Nomadly', description: 'Garde les souvenirs de ton voyage dans un carnet texte daté, avec humeur et défis Noma, enregistré sur ton appareil et ton compte.', heading: 'Le carnet de voyage Nomadly.', summary: 'Un titre, quelques mots, une date et une humeur. Les défis de Noma aident les enfants à raconter aussi, dans le voyage familial seulement.', index: true },
  { path: '/prix', title: 'Prix Nomadly · Gratuit sur le web', description: 'Nomadly web est gratuit : voyage, liste répartie, budget, rappels, étapes, carnet, compte, sauvegarde, partage et missions Noma.', heading: 'Nomadly web est gratuit.', summary: 'Aucun paiement n’est demandé sur ce site. Prépare ton voyage, sauvegarde-le avec ton compte et partage Qui prend quoi avec les autres voyageurs.', index: true },
  { path: '/a-propos', title: 'À propos de Nomadly · Qui prend quoi ?', description: 'Nomadly aide tous les voyageurs en itinérance douce à préparer ensemble, avec un mode famille dédié autour de Noma, le petit crabe.', heading: 'À propos de Nomadly.', summary: 'La promesse tient en une question : qui prend quoi ? Personne n’oublie rien, personne ne porte deux fois la même chose, et les enfants participent sans être exposés à des inconnus.', index: true },
  { path: '/contact', title: 'Contact Nomadly', description: 'Une question ou un retour de voyage ? Écris à Nomadly à bonjour@nomadlytravel.com.', heading: 'Contact Nomadly.', summary: 'Une question ou un retour de voyage ? Écris-nous à bonjour@nomadlytravel.com.', index: true },
  { path: '/famille-velo', title: 'Préparer un voyage à vélo · Nomadly', description: 'Sacoches réparties, casques comptés, budget et rappels pour ton voyage à vélo, seul, en groupe ou en famille avec Noma.', heading: 'Préparer un voyage à vélo.', summary: 'Réponds aux questions de préparation, ta liste répartie apparaît avec les affaires communes, celles de chacun et, en famille, la mission de ton enfant avec Noma.', index: true },
  { path: '/famille-van', title: 'Préparer un voyage en van ou camping-car · Nomadly', description: 'Couchages, repas et affaires de chacun répartis pour ton voyage en van ou camping-car, seul, en groupe ou en famille.', heading: 'Préparer un voyage en van ou camping-car.', summary: 'Les voyageurs d’abord, le véhicule après : liste répartie, budget, rappels et missions enfant en mode famille.', index: true },
  { path: '/famille-rando', title: 'Préparer une randonnée · Nomadly', description: 'Sacs équilibrés, goûters comptés et affaires réparties pour ta randonnée, seul, en groupe ou en famille avec Noma.', heading: 'Préparer une randonnée.', summary: 'Ta liste de randonnée tient compte des voyageurs, des dates et de la météo, puis répartit Qui prend quoi entre chacun.', index: true },
  { path: '/mentions-legales', title: 'Mentions légales · Nomadly', description: 'Mentions légales du service web Nomadly, contact et hébergement.', heading: 'Mentions légales Nomadly.', summary: 'Nomadly est un service web de préparation et d’organisation de voyage. Contact : bonjour@nomadlytravel.com.', index: true },
  { path: '/confidentialite', title: 'Confidentialité · Nomadly', description: 'Comment Nomadly enregistre ton voyage sur ton appareil, ton compte, le partage, la position consentie et les données des enfants.', heading: 'Confidentialité Nomadly.', summary: 'Sans compte, ton voyage reste sur cet appareil. Connecté, tu choisis ce que tu sauvegardes et partages. Aucun profil enfant public, aucune messagerie, aucune position d’enfant.', index: true },
  { path: '/conditions', title: 'Conditions d’utilisation · Nomadly', description: 'Conditions d’utilisation du service web gratuit Nomadly : préparation, sauvegarde, partage et missions enfant.', heading: 'Conditions d’utilisation Nomadly.', summary: 'Nomadly aide à préparer et organiser un voyage : liste Qui prend quoi, budget, étapes, rappels, carnet et missions enfant.', index: true },
  { path: '/connexion', title: 'Connexion · Nomadly', description: 'Connecte-toi à ton compte Nomadly pour retrouver et partager tes voyages.', heading: 'Connexion Nomadly.', summary: 'Retrouve tes voyages sauvegardés et partagés.', index: false },
  { path: '/inscription', title: 'Créer ton compte voyageur · Nomadly', description: 'Crée ton compte Nomadly gratuit pour sauvegarder et partager tes voyages.', heading: 'Crée ton compte voyageur Nomadly.', summary: 'Sauvegarde ton voyage, retrouve-le sur tes autres appareils et invite les autres voyageurs.', index: false },
  { path: '/rejoindre', title: 'Rejoindre un voyage · Nomadly', description: 'Rejoins un voyage Nomadly partagé avec ton compte et ton prénom.', heading: 'Rejoindre un voyage Nomadly.', summary: 'Connecte-toi ou crée ton compte, confirme ton prénom et participe à Qui prend quoi.', index: false },
  { path: '/tableau-de-bord', title: 'Tes voyages · Nomadly', description: 'Tes voyages Nomadly sauvegardés et partagés.', heading: 'Tes voyages Nomadly.', summary: 'Ouvre, sauvegarde et partage tes voyages.', index: false },
  { path: '/reinitialiser-mot-de-passe', title: 'Nouveau mot de passe · Nomadly', description: 'Choisis un nouveau mot de passe pour ton compte Nomadly.', heading: 'Nouveau mot de passe Nomadly.', summary: 'Choisis un nouveau mot de passe pour ton compte.', index: false },
];

export const REDIRECTIONS_ANCIENNES: Record<string, string> = {
  '/campervans': '/famille-van',
  '/campervan': '/famille-van',
  '/vans': '/famille-van',
  '/pricing': '/prix',
  '/become-owner': '/a-propos',
  '/owner': '/a-propos',
  '/owners': '/a-propos',
  '/my-bookings': '/tableau-de-bord',
  '/bookings': '/tableau-de-bord',
  '/auth': '/connexion',
  '/navigator': '/gps-itineraire',
  '/itineraries': '/gps-itineraire',
  '/trip/new': '/preparer',
  '/guides': '/application',
  '/community': '/',
  '/messages': '/contact',
  '/settings': '/tableau-de-bord',
  '/kids': '/espace-enfant',
  '/kids-quest': '/espace-enfant',
  '/coloriages': '/espace-enfant',
  '/faq': '/#faq',
  '/terms': '/conditions',
  '/privacy': '/confidentialite',
  '/legal': '/mentions-legales',
  '/cookies': '/confidentialite',
  '/sales': '/',
  '/location-entre-particuliers': '/famille-van',
  '/location-camping-car-pas-cher': '/famille-van',
  '/road-trip-portugal': '/famille-van',
  '/pt': '/',
  '/en': '/',
  '/es': '/',
  '/equipement.html': '/espace-enfant',
};

export const seoPourChemin = (pathname: string) =>
  SEO_ROUTES.find((route) => route.path === pathname) ?? SEO_ROUTES[0];

export const urlCanonique = (path: string) => `${SITE_URL}${path === '/' ? '/' : path}`;
