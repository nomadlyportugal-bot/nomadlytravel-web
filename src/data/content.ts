export type UniversId = 'velo' | 'van' | 'rando';

export interface Univers {
  id: UniversId;
  label: string;
  titre: string;
  promesse: string;
  commun: string[];
  parPersonne: string[];
  enfants: string[];
  mission: { objet: string; icone: string }[];
}

export const UNIVERS: Record<UniversId, Univers> = {
  velo: {
    id: 'velo',
    label: 'Vélo',
    titre: 'Préparer un voyage à vélo en famille',
    promesse: 'Sacoches réparties, casques comptés, enfants qui préparent leur sac avec Noma, le petit crabe.',
    commun: ['Tente ou abri commun', 'Trousse de secours', 'Kit de réparation vélo', 'Pompe', 'Chargeurs et batterie externe'],
    parPersonne: ['Gourde', 'Casque', 'Tenue de rechange', 'Serviette'],
    enfants: ['Doudou ou objet rassurant', 'Carnet de jeux', 'Lampe frontale'],
    mission: [
      { objet: 'Ta gourde', icone: '🥤' },
      { objet: 'Ton casque', icone: '🪖' },
      { objet: 'Ta casquette', icone: '🧢' },
      { objet: 'Ta lampe frontale', icone: '🔦' },
      { objet: 'Ton pull chaud', icone: '🧶' },
    ],
  },
  van: {
    id: 'van',
    label: 'Van ou camping-car',
    titre: 'Préparer un voyage en van en famille',
    promesse: 'Les affaires de chacun, les couchages des enfants, les repas : la famille d\u2019abord, le véhicule après.',
    commun: ['Draps et couvertures', 'Sac de linge sale', 'Jeux des enfants', 'Trousse de secours', 'Papiers du véhicule'],
    parPersonne: ['Pyjama', 'Serviette', 'Gourde', 'Tenue de rechange'],
    enfants: ['Doudou ou objet rassurant', 'Livre du soir', 'Lampe de nuit'],
    mission: [
      { objet: 'Ton pyjama', icone: '🌙' },
      { objet: 'Ton doudou', icone: '🧸' },
      { objet: 'Ta gourde', icone: '🥤' },
      { objet: 'Ta brosse à dents', icone: '🪥' },
      { objet: 'Ton livre du soir', icone: '📖' },
    ],
  },
  rando: {
    id: 'rando',
    label: 'Randonnée',
    titre: 'Préparer une randonnée en famille',
    promesse: 'Sacs équilibrés, goûters comptés, chaque enfant responsable de son petit sac.',
    commun: ['Tente ou abri commun', 'Trousse de secours', 'Réchaud et popote', 'Carte ou itinéraire hors ligne'],
    parPersonne: ['Gourde', 'Chaussures de marche', 'Veste de pluie', 'Tenue de rechange'],
    enfants: ['Petit sac à dos', 'Goûter', 'Loupe ou jumelles'],
    mission: [
      { objet: 'Ta gourde', icone: '🥤' },
      { objet: 'Ton goûter', icone: '🍎' },
      { objet: 'Ta casquette', icone: '🧢' },
      { objet: 'Tes jumelles', icone: '🔭' },
      { objet: 'Ton pull chaud', icone: '🧶' },
    ],
  },
};

export const FAQ = [
  {
    q: 'Qui est Noma ?',
    r: 'Noma, c\u2019est le petit crabe compagnon, en peluche, qui accompagne les enfants dans leurs missions. Le petit explorateur, lui, n\u2019a pas de nom : chaque enfant le nomme lui-même, ou il prend son nom. Ton explorateur porte ton nom.',
  },
  {
    q: 'Qui décide des affaires de l\u2019enfant ?',
    r: 'Les parents, dans leur partie : ils règlent la liste de ce que l\u2019enfant doit prendre. L\u2019enfant voit le résultat dans sa partie, en mission jeu avec Noma, il coche ce qu\u2019il trouve et gagne étoiles et patchs, sans changer la liste.',
  },
  {
    q: 'C\u2019est gratuit ?',
    r: 'Le cœur de la préparation reste gratuit : créer un voyage, générer la liste, la répartir et préparer avec les enfants. Une offre premium famille est envisagée plus tard pour du confort en plus, jamais pour débloquer la préparation.',
  },
  {
    q: 'Faut-il créer un compte ?',
    r: 'Le prototype du site fonctionne sans compte : tes choix sont gardés dans cet onglet seulement, le temps de la session, et rien n\u2019est envoyé à un serveur. Le lien copié ne contient ni destination, ni budget, ni choix.',
  },
  {
    q: 'Mes enfants sont-ils visibles par d\u2019autres personnes ?',
    r: 'Non. Ce que ton enfant doit prendre, c\u2019est toi qui le règles dans ta partie parents. Il voit juste le résultat en mission avec Noma, personne d\u2019autre ne le voit. Pas de discussion avec des inconnus, pas de position publique.',
  },
  {
    q: 'Quels voyages sont concernés ?',
    r: 'D\u2019abord les familles en itinérance douce : vélo, van ou camping-car, randonnée et road trip. Avion, bateau et kayak sont en liste d\u2019attente.',
  },
  {
    q: 'L\u2019application existe déjà ?',
    r: 'Une première version iOS a été validée par l\u2019App Store le 14 décembre 2026 et elle est en cours de refonte. Le lien public arrivera quand la nouvelle version rouvrira.',
  },
];
