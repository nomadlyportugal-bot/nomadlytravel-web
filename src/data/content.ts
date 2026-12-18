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
    titre: 'Préparer un voyage à vélo',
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
    titre: 'Préparer un voyage en van',
    promesse: 'Les affaires de chacun, les couchages, les repas : les voyageurs d\u2019abord, le véhicule après. En famille, les enfants ont leurs missions avec Noma.',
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
    titre: 'Préparer une randonnée',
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
    r: 'Noma, c\u2019est le petit crabe compagnon qui accompagne les enfants dans leurs missions. Le petit explorateur, lui, n\u2019a pas de nom : chaque enfant le nomme lui-même, ou il prend son nom. Ton explorateur porte ton nom.',
  },
  {
    q: 'Qui décide des affaires de l\u2019enfant ?',
    r: 'L\u2019enfant propose des objets dans ses missions avec Noma, et les parents valident dans leur partie avant que ça entre dans la liste. Les objets imposés, casque ou gourde, restent réglés par les parents.',
  },
  {
    q: 'C\u2019est gratuit ?',
    r: 'Nomadly web est gratuit : créer un voyage, générer et répartir la liste, suivre le budget, enregistrer étapes et carnet, préparer avec les enfants. Aucun paiement n’est demandé sur ce site.',
  },
  {
    q: 'Faut-il créer un compte ?',
    r: 'Non, tu peux préparer ton voyage sans compte : il est enregistré sur cet appareil. Avec un compte, tu sauvegardes voyage, liste, budget, étapes et carnet, tu les retrouves sur tes autres appareils et tu invites les autres voyageurs. Chacun rejoint avec son compte et son prénom, sur son téléphone. Le code d’invitation expire et ne donne aucun accès sans connexion.',
  },
  {
    q: 'Mes enfants sont-ils visibles par d\u2019autres personnes ?',
    r: 'Il n’y a ni profil enfant public, ni messagerie, ni position demandée. Ton enfant propose des objets en mission avec Noma, tu valides dans ta partie. Dans un voyage partagé, seuls les membres acceptés voient le prénom, l’âge et les propositions déclarés dans ce voyage.',
  },
  {
    q: 'Quels voyages sont concernés ?',
    r: 'Tous les voyageurs en itinérance douce, seul, à plusieurs ou en famille : vélo, van ou camping-car, randonnée et road trip. La famille a son mode dédié avec Noma.',
  },
  {
    q: 'Où utiliser Nomadly ?',
    r: 'Nomadly s’utilise sur ce site, sur téléphone et ordinateur. Aucun téléchargement d’application n’est proposé sur ce site.',
  },
];
