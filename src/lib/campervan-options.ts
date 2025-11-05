export interface CampervanOption {
  name: string;
  icon: string;
  suggestedPrice: number;
  category: string;
}

export const PREDEFINED_OPTIONS: { category: string; options: CampervanOption[] }[] = [
  {
    category: "🛏️ Confort",
    options: [
      { name: "Lit bébé", icon: "🍼", suggestedPrice: 5, category: "Confort" },
      { name: "Chaise haute", icon: "🪑", suggestedPrice: 3, category: "Confort" },
      { name: "Draps et couvertures", icon: "🛏️", suggestedPrice: 8, category: "Confort" },
      { name: "Oreillers supplémentaires", icon: "🛏️", suggestedPrice: 3, category: "Confort" },
    ]
  },
  {
    category: "🍳 Cuisine & Repas",
    options: [
      { name: "Barbecue", icon: "🔥", suggestedPrice: 8, category: "Cuisine" },
      { name: "Plancha", icon: "🍳", suggestedPrice: 8, category: "Cuisine" },
      { name: "Glacière électrique", icon: "❄️", suggestedPrice: 6, category: "Cuisine" },
      { name: "Vaisselle complète", icon: "🍽️", suggestedPrice: 5, category: "Cuisine" },
      { name: "Cafetière Nespresso", icon: "☕", suggestedPrice: 4, category: "Cuisine" },
    ]
  },
  {
    category: "🚗 Mobilité & Navigation",
    options: [
      { name: "GPS", icon: "📍", suggestedPrice: 3, category: "Navigation" },
      { name: "Porte-vélos", icon: "🚴", suggestedPrice: 10, category: "Mobilité" },
      { name: "Coffre de toit", icon: "📦", suggestedPrice: 12, category: "Mobilité" },
      { name: "Remorque", icon: "🚚", suggestedPrice: 15, category: "Mobilité" },
    ]
  },
  {
    category: "⚡ Électricité & Énergie",
    options: [
      { name: "Panneau solaire", icon: "☀️", suggestedPrice: 8, category: "Énergie" },
      { name: "Batterie auxiliaire", icon: "🔋", suggestedPrice: 6, category: "Énergie" },
      { name: "Générateur", icon: "🔌", suggestedPrice: 12, category: "Énergie" },
      { name: "Convertisseur 220V", icon: "⚡", suggestedPrice: 4, category: "Énergie" },
    ]
  },
  {
    category: "🎯 Loisirs & Sports",
    options: [
      { name: "Vélos", icon: "🚴", suggestedPrice: 8, category: "Loisirs" },
      { name: "Paddle / Kayak", icon: "🏄", suggestedPrice: 15, category: "Loisirs" },
      { name: "Table et chaises extérieur", icon: "🪑", suggestedPrice: 6, category: "Loisirs" },
      { name: "Auvent / Tente", icon: "🏕️", suggestedPrice: 10, category: "Loisirs" },
      { name: "Jeux de société", icon: "🎲", suggestedPrice: 3, category: "Loisirs" },
    ]
  },
  {
    category: "🐕 Animaux",
    options: [
      { name: "Autorisation animaux", icon: "🐕", suggestedPrice: 0, category: "Animaux" },
      { name: "Gamelles et tapis", icon: "🐾", suggestedPrice: 3, category: "Animaux" },
    ]
  },
  {
    category: "📶 Connectivité",
    options: [
      { name: "WiFi portable", icon: "📶", suggestedPrice: 5, category: "Connectivité" },
      { name: "Chargeurs multiples", icon: "🔌", suggestedPrice: 2, category: "Connectivité" },
    ]
  },
];

export const PERIOD_TYPES = [
  { value: "summer", label: "Été", icon: "🌞" },
  { value: "winter", label: "Hiver", icon: "❄️" },
  { value: "christmas", label: "Noël", icon: "🎄" },
  { value: "easter", label: "Pâques", icon: "🐰" },
  { value: "high_season", label: "Haute saison", icon: "🔥" },
  { value: "custom", label: "Personnalisé", icon: "📅" },
];
