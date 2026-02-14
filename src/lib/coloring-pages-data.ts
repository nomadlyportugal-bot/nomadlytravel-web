export interface ColoringPage {
  id: number;
  title: string;
  element: "vent" | "eau" | "pierre" | "feu" | "etoiles" | "camping" | "animaux" | "nature";
  emoji: string;
  // SVG paths for the coloring regions
  regions: ColoringRegion[];
  viewBox: string;
}

export interface ColoringRegion {
  id: string;
  d: string; // SVG path data
  label: string;
  defaultFill?: string;
}

// Color palette for kids
export const KIDS_COLORS = [
  "#EF4444", "#F97316", "#EAB308", "#22C55E", "#06B6D4",
  "#3B82F6", "#8B5CF6", "#EC4899", "#F472B6", "#A3E635",
  "#14B8A6", "#6366F1", "#F59E0B", "#84CC16", "#E879F9",
  "#FB923C", "#34D399", "#60A5FA", "#C084FC", "#FBBF24",
  "#FFFFFF", "#FEF3C7", "#DBEAFE", "#D1FAE5",
];

// Simple coloring pages defined as SVG regions
// Each page has clickable regions kids can fill with colors
export const COLORING_PAGES: ColoringPage[] = [
  // === CAMPING (1-8) ===
  { id: 1, title: "Le camping-car", element: "camping", emoji: "🚐",
    viewBox: "0 0 400 300",
    regions: [
      { id: "body", d: "M50,200 L50,120 L100,120 L120,80 L300,80 L320,120 L350,120 L350,200 Z", label: "Carrosserie" },
      { id: "window1", d: "M130,90 L180,90 L180,120 L130,120 Z", label: "Fenêtre avant" },
      { id: "window2", d: "M200,90 L250,90 L250,120 L200,120 Z", label: "Fenêtre arrière" },
      { id: "wheel1", d: "M100,200 A30,30 0 1,1 100.1,200", label: "Roue avant" },
      { id: "wheel2", d: "M300,200 A30,30 0 1,1 300.1,200", label: "Roue arrière" },
      { id: "sky", d: "M0,0 L400,0 L400,80 L0,80 Z", label: "Ciel" },
      { id: "ground", d: "M0,230 L400,230 L400,300 L0,300 Z", label: "Sol" },
    ]
  },
  { id: 2, title: "La tente", element: "camping", emoji: "⛺",
    viewBox: "0 0 400 300",
    regions: [
      { id: "tent", d: "M200,40 L350,250 L50,250 Z", label: "Tente" },
      { id: "door", d: "M180,250 L200,150 L220,250 Z", label: "Entrée" },
      { id: "flag", d: "M200,40 L200,20 L230,30 L200,40", label: "Drapeau" },
      { id: "sky", d: "M0,0 L400,0 L400,40 L350,250 L200,40 L50,250 L0,40 Z", label: "Ciel" },
      { id: "ground", d: "M0,250 L400,250 L400,300 L0,300 Z", label: "Herbe" },
    ]
  },
  { id: 3, title: "Le feu de camp", element: "feu", emoji: "🔥",
    viewBox: "0 0 400 300",
    regions: [
      { id: "flame1", d: "M200,60 C230,100 250,140 240,180 L200,200 L160,180 C150,140 170,100 200,60 Z", label: "Grande flamme" },
      { id: "flame2", d: "M180,120 C190,100 210,100 220,120 L210,160 L190,160 Z", label: "Flamme intérieure" },
      { id: "log1", d: "M120,200 L280,220 L280,240 L120,220 Z", label: "Bûche 1" },
      { id: "log2", d: "M130,220 L270,200 L280,220 L140,240 Z", label: "Bûche 2" },
      { id: "stone1", d: "M100,220 A15,12 0 1,1 100.1,220", label: "Pierre 1" },
      { id: "stone2", d: "M300,220 A15,12 0 1,1 300.1,220", label: "Pierre 2" },
      { id: "ground", d: "M0,250 L400,250 L400,300 L0,300 Z", label: "Sol" },
    ]
  },
  { id: 4, title: "La boussole", element: "camping", emoji: "🧭",
    viewBox: "0 0 400 400",
    regions: [
      { id: "outer", d: "M200,20 A180,180 0 1,1 199.9,20 Z", label: "Cadran" },
      { id: "inner", d: "M200,60 A140,140 0 1,1 199.9,60 Z", label: "Intérieur" },
      { id: "north", d: "M200,200 L180,100 L200,70 L220,100 Z", label: "Nord" },
      { id: "south", d: "M200,200 L180,300 L200,330 L220,300 Z", label: "Sud" },
      { id: "east", d: "M200,200 L300,180 L330,200 L300,220 Z", label: "Est" },
      { id: "west", d: "M200,200 L100,180 L70,200 L100,220 Z", label: "Ouest" },
    ]
  },
  { id: 5, title: "Le sac à dos", element: "camping", emoji: "🎒",
    viewBox: "0 0 300 400",
    regions: [
      { id: "bag", d: "M60,80 L240,80 L250,350 L50,350 Z", label: "Sac" },
      { id: "pocket", d: "M90,220 L210,220 L210,320 L90,320 Z", label: "Poche" },
      { id: "flap", d: "M60,80 L150,30 L240,80 Z", label: "Rabat" },
      { id: "strap1", d: "M80,80 L60,200 L70,200 L90,80 Z", label: "Bretelle gauche" },
      { id: "strap2", d: "M210,80 L230,200 L240,200 L220,80 Z", label: "Bretelle droite" },
    ]
  },
  { id: 6, title: "La lampe torche", element: "camping", emoji: "🔦",
    viewBox: "0 0 300 400",
    regions: [
      { id: "beam", d: "M100,50 L200,50 L250,180 L50,180 Z", label: "Faisceau" },
      { id: "head", d: "M100,180 L200,180 L200,220 L100,220 Z", label: "Tête" },
      { id: "body", d: "M110,220 L190,220 L190,360 L110,360 Z", label: "Corps" },
      { id: "btn", d: "M190,260 L210,260 L210,300 L190,300 Z", label: "Bouton" },
    ]
  },
  { id: 7, title: "La carte au trésor", element: "camping", emoji: "🗺️",
    viewBox: "0 0 400 300",
    regions: [
      { id: "paper", d: "M30,30 L370,30 L370,270 L30,270 Z", label: "Carte" },
      { id: "island", d: "M150,100 C200,80 250,90 260,130 C270,170 230,190 200,200 C160,190 130,160 140,120 Z", label: "Île" },
      { id: "x", d: "M190,130 L210,150 M210,130 L190,150", label: "X trésor" },
      { id: "wave1", d: "M60,150 Q90,130 120,150 Q150,170 180,150", label: "Vagues" },
      { id: "wave2", d: "M220,200 Q250,180 280,200 Q310,220 340,200", label: "Vagues 2" },
    ]
  },
  { id: 8, title: "Les jumelles", element: "camping", emoji: "🔭",
    viewBox: "0 0 400 300",
    regions: [
      { id: "left", d: "M100,80 A60,60 0 1,1 100.1,80 Z", label: "Lentille gauche" },
      { id: "right", d: "M300,80 A60,60 0 1,1 300.1,80 Z", label: "Lentille droite" },
      { id: "bridge", d: "M160,70 L240,70 L240,90 L160,90 Z", label: "Pont" },
      { id: "tube1", d: "M70,140 L130,140 L130,250 L70,250 Z", label: "Tube gauche" },
      { id: "tube2", d: "M270,140 L330,140 L330,250 L270,250 Z", label: "Tube droit" },
    ]
  },

  // === VENT (9-16) ===
  { id: 9, title: "Le cerf-volant", element: "vent", emoji: "🪁",
    viewBox: "0 0 400 400",
    regions: [
      { id: "top", d: "M200,30 L300,180 L200,180 Z", label: "Triangle haut droit" },
      { id: "top2", d: "M200,30 L100,180 L200,180 Z", label: "Triangle haut gauche" },
      { id: "bot", d: "M200,180 L300,180 L200,330 Z", label: "Triangle bas droit" },
      { id: "bot2", d: "M200,180 L100,180 L200,330 Z", label: "Triangle bas gauche" },
      { id: "tail1", d: "M200,330 L190,360 L210,350 L195,380 Z", label: "Queue" },
      { id: "sky", d: "M0,0 L400,0 L400,400 L0,400 Z", label: "Ciel" },
    ]
  },
  { id: 10, title: "Le moulin à vent", element: "vent", emoji: "🌬️",
    viewBox: "0 0 300 400",
    regions: [
      { id: "blade1", d: "M150,200 L100,50 L150,80 Z", label: "Pale 1" },
      { id: "blade2", d: "M150,200 L250,150 L220,200 Z", label: "Pale 2" },
      { id: "blade3", d: "M150,200 L200,350 L150,320 Z", label: "Pale 3" },
      { id: "blade4", d: "M150,200 L50,250 L80,200 Z", label: "Pale 4" },
      { id: "tower", d: "M120,220 L180,220 L170,390 L130,390 Z", label: "Tour" },
      { id: "center", d: "M150,200 A15,15 0 1,1 149.9,200 Z", label: "Centre" },
    ]
  },
  { id: 11, title: "Les nuages", element: "vent", emoji: "☁️",
    viewBox: "0 0 400 300",
    regions: [
      { id: "cloud1", d: "M80,100 A40,40 0 0,1 120,70 A50,50 0 0,1 200,60 A40,40 0 0,1 250,90 A35,35 0 0,1 250,130 L80,130 Z", label: "Nuage 1" },
      { id: "cloud2", d: "M200,160 A30,30 0 0,1 240,140 A40,40 0 0,1 320,130 A30,30 0 0,1 350,160 A25,25 0 0,1 350,190 L200,190 Z", label: "Nuage 2" },
      { id: "sun", d: "M350,50 A30,30 0 1,1 349.9,50 Z", label: "Soleil" },
      { id: "bird1", d: "M60,180 Q80,160 100,180", label: "Oiseau 1" },
      { id: "bird2", d: "M140,200 Q160,180 180,200", label: "Oiseau 2" },
    ]
  },
  { id: 12, title: "L'oiseau", element: "vent", emoji: "🐦",
    viewBox: "0 0 400 300",
    regions: [
      { id: "body", d: "M150,150 C180,100 280,80 300,120 C310,140 290,180 250,190 L200,200 C160,200 130,180 150,150 Z", label: "Corps" },
      { id: "wing", d: "M200,140 C180,100 230,60 280,100 L250,140 Z", label: "Aile" },
      { id: "tail", d: "M150,170 L80,140 L90,180 L150,170 Z", label: "Queue" },
      { id: "beak", d: "M300,125 L340,120 L310,140 Z", label: "Bec" },
      { id: "eye", d: "M280,115 A5,5 0 1,1 279.9,115 Z", label: "Œil" },
    ]
  },
  { id: 13, title: "La montgolfière", element: "vent", emoji: "🎈",
    viewBox: "0 0 300 400",
    regions: [
      { id: "balloon", d: "M150,30 C250,30 280,120 280,180 C280,240 220,300 150,300 C80,300 20,240 20,180 C20,120 50,30 150,30 Z", label: "Ballon" },
      { id: "stripe1", d: "M70,100 L230,100 L250,150 L50,150 Z", label: "Bande 1" },
      { id: "stripe2", d: "M40,200 L260,200 L250,250 L50,250 Z", label: "Bande 2" },
      { id: "basket", d: "M110,330 L190,330 L200,380 L100,380 Z", label: "Nacelle" },
      { id: "rope1", d: "M120,300 L110,330", label: "Corde 1" },
      { id: "rope2", d: "M180,300 L190,330", label: "Corde 2" },
    ]
  },
  { id: 14, title: "L'avion en papier", element: "vent", emoji: "✈️",
    viewBox: "0 0 400 300",
    regions: [
      { id: "top", d: "M50,150 L350,50 L250,150 Z", label: "Aile supérieure" },
      { id: "bottom", d: "M50,150 L350,50 L300,200 Z", label: "Aile inférieure" },
      { id: "fold", d: "M50,150 L350,50 L250,150 L300,200 Z", label: "Pli central" },
    ]
  },
  { id: 15, title: "La feuille au vent", element: "vent", emoji: "🍃",
    viewBox: "0 0 300 400",
    regions: [
      { id: "leaf", d: "M150,50 C250,100 280,200 200,350 L150,300 L100,350 C20,200 50,100 150,50 Z", label: "Feuille" },
      { id: "vein", d: "M150,50 L150,300", label: "Nervure" },
      { id: "vein2", d: "M150,120 L100,170", label: "Nervure gauche" },
      { id: "vein3", d: "M150,120 L200,170", label: "Nervure droite" },
      { id: "vein4", d: "M150,200 L90,260", label: "Nervure bas gauche" },
      { id: "vein5", d: "M150,200 L210,260", label: "Nervure bas droite" },
    ]
  },
  { id: 16, title: "La plume", element: "vent", emoji: "🪶",
    viewBox: "0 0 300 400",
    regions: [
      { id: "left", d: "M150,50 C80,100 60,200 100,350 L150,350 L150,50 Z", label: "Côté gauche" },
      { id: "right", d: "M150,50 C220,100 240,200 200,350 L150,350 L150,50 Z", label: "Côté droit" },
      { id: "quill", d: "M145,340 L155,340 L155,400 L145,400 Z", label: "Calame" },
    ]
  },

  // === EAU (17-24) ===
  { id: 17, title: "Le poisson", element: "eau", emoji: "🐟",
    viewBox: "0 0 400 300",
    regions: [
      { id: "body", d: "M80,150 C80,80 250,60 320,150 C250,240 80,220 80,150 Z", label: "Corps" },
      { id: "tail", d: "M80,150 L20,80 L20,220 Z", label: "Queue" },
      { id: "fin", d: "M200,100 L220,50 L240,100 Z", label: "Nageoire" },
      { id: "eye", d: "M270,130 A12,12 0 1,1 269.9,130 Z", label: "Œil" },
      { id: "stripe1", d: "M160,90 C170,130 170,170 160,210", label: "Écaille 1" },
      { id: "stripe2", d: "M200,80 C210,120 210,180 200,220", label: "Écaille 2" },
    ]
  },
  { id: 18, title: "Le bateau", element: "eau", emoji: "⛵",
    viewBox: "0 0 400 300",
    regions: [
      { id: "hull", d: "M50,200 L100,260 L300,260 L350,200 Z", label: "Coque" },
      { id: "sail1", d: "M200,40 L200,200 L100,200 Z", label: "Voile gauche" },
      { id: "sail2", d: "M200,60 L200,200 L300,180 Z", label: "Voile droite" },
      { id: "mast", d: "M195,30 L205,30 L205,200 L195,200 Z", label: "Mât" },
      { id: "flag", d: "M200,30 L240,45 L200,60", label: "Drapeau" },
      { id: "water", d: "M0,260 Q50,250 100,260 Q150,270 200,260 Q250,250 300,260 Q350,270 400,260 L400,300 L0,300 Z", label: "Eau" },
    ]
  },
  { id: 19, title: "Le phare", element: "eau", emoji: "🏗️",
    viewBox: "0 0 300 400",
    regions: [
      { id: "top", d: "M120,30 L180,30 L180,60 L120,60 Z", label: "Sommet" },
      { id: "light", d: "M130,60 L170,60 L175,90 L125,90 Z", label: "Lanterne" },
      { id: "body1", d: "M125,90 L175,90 L180,200 L120,200 Z", label: "Corps haut" },
      { id: "stripe", d: "M120,140 L180,140 L180,170 L120,170 Z", label: "Bande rouge" },
      { id: "body2", d: "M115,200 L185,200 L195,350 L105,350 Z", label: "Corps bas" },
      { id: "door", d: "M135,310 L165,310 L165,350 L135,350 Z", label: "Porte" },
      { id: "rock", d: "M50,350 L250,350 L280,390 L20,390 Z", label: "Rocher" },
    ]
  },
  { id: 20, title: "L'étoile de mer", element: "eau", emoji: "⭐",
    viewBox: "0 0 400 400",
    regions: [
      { id: "arm1", d: "M200,200 L200,40 L230,120 Z", label: "Branche 1" },
      { id: "arm2", d: "M200,200 L360,120 L300,180 Z", label: "Branche 2" },
      { id: "arm3", d: "M200,200 L330,330 L260,260 Z", label: "Branche 3" },
      { id: "arm4", d: "M200,200 L70,330 L140,260 Z", label: "Branche 4" },
      { id: "arm5", d: "M200,200 L40,120 L100,180 Z", label: "Branche 5" },
      { id: "center", d: "M200,200 A30,30 0 1,1 199.9,200 Z", label: "Centre" },
    ]
  },
  { id: 21, title: "La baleine", element: "eau", emoji: "🐋",
    viewBox: "0 0 400 300",
    regions: [
      { id: "body", d: "M80,180 C80,100 280,60 350,120 C380,150 380,200 350,220 C280,260 80,240 80,180 Z", label: "Corps" },
      { id: "tail", d: "M80,180 L20,120 L30,180 L20,240 Z", label: "Queue" },
      { id: "belly", d: "M120,200 C180,230 280,230 340,200 L340,220 C280,250 180,250 120,220 Z", label: "Ventre" },
      { id: "eye", d: "M310,140 A8,8 0 1,1 309.9,140 Z", label: "Œil" },
      { id: "spout", d: "M340,100 L330,60 L350,40 L360,70 L370,50 L355,100", label: "Jet d'eau" },
    ]
  },
  { id: 22, title: "Le crabe", element: "eau", emoji: "🦀",
    viewBox: "0 0 400 300",
    regions: [
      { id: "body", d: "M120,120 C120,80 280,80 280,120 L300,200 L100,200 Z", label: "Corps" },
      { id: "claw1", d: "M100,120 L40,80 L30,100 L60,120 L30,140 L40,160 L100,130 Z", label: "Pince gauche" },
      { id: "claw2", d: "M300,120 L360,80 L370,100 L340,120 L370,140 L360,160 L300,130 Z", label: "Pince droite" },
      { id: "leg1", d: "M130,200 L100,260", label: "Patte 1" },
      { id: "leg2", d: "M170,200 L150,260", label: "Patte 2" },
      { id: "leg3", d: "M230,200 L250,260", label: "Patte 3" },
      { id: "leg4", d: "M270,200 L300,260", label: "Patte 4" },
      { id: "eye1", d: "M160,90 A8,8 0 1,1 159.9,90 Z", label: "Œil gauche" },
      { id: "eye2", d: "M240,90 A8,8 0 1,1 239.9,90 Z", label: "Œil droit" },
    ]
  },
  { id: 23, title: "Le dauphin", element: "eau", emoji: "🐬",
    viewBox: "0 0 400 300",
    regions: [
      { id: "body", d: "M50,180 C80,100 200,60 300,100 C350,130 370,160 350,190 C320,220 200,230 100,210 L50,180 Z", label: "Corps" },
      { id: "fin", d: "M200,90 L230,30 L250,100 Z", label: "Nageoire dorsale" },
      { id: "tail", d: "M50,180 L10,140 L20,180 L10,220 Z", label: "Queue" },
      { id: "belly", d: "M100,200 C180,220 300,200 340,180 L340,195 C300,220 180,240 100,220 Z", label: "Ventre" },
      { id: "eye", d: "M310,130 A6,6 0 1,1 309.9,130 Z", label: "Œil" },
      { id: "mouth", d: "M350,160 Q370,170 350,180", label: "Sourire" },
    ]
  },
  { id: 24, title: "Le sous-marin", element: "eau", emoji: "🚢",
    viewBox: "0 0 400 300",
    regions: [
      { id: "hull", d: "M60,150 C60,100 340,100 340,150 C340,200 60,200 60,150 Z", label: "Coque" },
      { id: "tower", d: "M170,60 L230,60 L230,110 L170,110 Z", label: "Tour" },
      { id: "window1", d: "M130,140 A15,15 0 1,1 129.9,140 Z", label: "Hublot 1" },
      { id: "window2", d: "M200,140 A15,15 0 1,1 199.9,140 Z", label: "Hublot 2" },
      { id: "window3", d: "M270,140 A15,15 0 1,1 269.9,140 Z", label: "Hublot 3" },
      { id: "periscope", d: "M195,20 L205,20 L205,60 L195,60 Z", label: "Périscope" },
      { id: "propeller", d: "M60,140 L30,120 L30,180 L60,160 Z", label: "Hélice" },
    ]
  },

  // === PIERRE (25-32) ===
  { id: 25, title: "La montagne", element: "pierre", emoji: "🏔️",
    viewBox: "0 0 400 300",
    regions: [
      { id: "mount1", d: "M50,280 L200,40 L350,280 Z", label: "Montagne" },
      { id: "snow", d: "M200,40 L160,120 L240,120 Z", label: "Neige" },
      { id: "mount2", d: "M0,280 L120,100 L240,280 Z", label: "Montagne 2" },
      { id: "sun", d: "M350,50 A25,25 0 1,1 349.9,50 Z", label: "Soleil" },
      { id: "sky", d: "M0,0 L400,0 L400,60 L350,50 L200,40 L0,60 Z", label: "Ciel" },
      { id: "ground", d: "M0,280 L400,280 L400,300 L0,300 Z", label: "Prairie" },
    ]
  },
  { id: 26, title: "Le château de sable", element: "pierre", emoji: "🏰",
    viewBox: "0 0 400 300",
    regions: [
      { id: "tower1", d: "M80,100 L130,100 L130,240 L80,240 Z", label: "Tour gauche" },
      { id: "tower2", d: "M270,100 L320,100 L320,240 L270,240 Z", label: "Tour droite" },
      { id: "wall", d: "M130,140 L270,140 L270,240 L130,240 Z", label: "Mur" },
      { id: "top1", d: "M70,100 L80,70 L95,100 L110,70 L120,100 L140,100 L140,70 Z", label: "Créneaux gauche" },
      { id: "top2", d: "M260,100 L270,70 L285,100 L300,70 L310,100 L330,100 L330,70 Z", label: "Créneaux droit" },
      { id: "door", d: "M180,180 L220,180 L220,240 L200,240 L180,240 Z", label: "Porte" },
      { id: "flag1", d: "M100,70 L100,40 L130,55 Z", label: "Drapeau gauche" },
      { id: "flag2", d: "M290,70 L290,40 L320,55 Z", label: "Drapeau droit" },
      { id: "sand", d: "M0,240 L400,240 L400,300 L0,300 Z", label: "Sable" },
    ]
  },
  { id: 27, title: "Le dinosaure", element: "pierre", emoji: "🦕",
    viewBox: "0 0 400 300",
    regions: [
      { id: "body", d: "M120,120 C120,80 280,80 280,160 C280,200 200,220 150,200 L120,200 C100,180 100,140 120,120 Z", label: "Corps" },
      { id: "neck", d: "M280,130 L330,60 L350,70 L310,140 Z", label: "Cou" },
      { id: "head", d: "M330,40 C350,30 380,40 380,60 C380,80 360,90 340,80 L330,60 Z", label: "Tête" },
      { id: "tail", d: "M120,160 L40,120 L50,160 L30,200 L120,180 Z", label: "Queue" },
      { id: "leg1", d: "M160,200 L150,270 L175,270 L175,200 Z", label: "Patte avant" },
      { id: "leg2", d: "M230,200 L220,270 L245,270 L245,200 Z", label: "Patte arrière" },
      { id: "eye", d: "M360,55 A5,5 0 1,1 359.9,55 Z", label: "Œil" },
    ]
  },
  { id: 28, title: "Le volcan", element: "pierre", emoji: "🌋",
    viewBox: "0 0 400 300",
    regions: [
      { id: "mount", d: "M50,280 L160,60 L240,60 L350,280 Z", label: "Montagne" },
      { id: "crater", d: "M160,60 L240,60 L220,80 L180,80 Z", label: "Cratère" },
      { id: "lava1", d: "M180,80 L190,40 L200,20 L210,40 L220,80 Z", label: "Lave" },
      { id: "lava2", d: "M190,80 L180,120 L200,140 L220,120 L210,80 Z", label: "Coulée" },
      { id: "rock1", d: "M160,30 A8,8 0 1,1 159.9,30 Z", label: "Roche 1" },
      { id: "rock2", d: "M240,25 A6,6 0 1,1 239.9,25 Z", label: "Roche 2" },
      { id: "ground", d: "M0,280 L400,280 L400,300 L0,300 Z", label: "Sol" },
    ]
  },
  { id: 29, title: "Le cristal", element: "pierre", emoji: "💎",
    viewBox: "0 0 300 400",
    regions: [
      { id: "top", d: "M150,30 L80,150 L150,120 Z", label: "Facette haut gauche" },
      { id: "top2", d: "M150,30 L220,150 L150,120 Z", label: "Facette haut droite" },
      { id: "mid1", d: "M80,150 L150,120 L150,350 L60,300 Z", label: "Facette gauche" },
      { id: "mid2", d: "M220,150 L150,120 L150,350 L240,300 Z", label: "Facette droite" },
      { id: "shine", d: "M120,100 L130,80 L140,100 L130,110 Z", label: "Reflet" },
    ]
  },
  { id: 30, title: "Le coquillage", element: "pierre", emoji: "🐚",
    viewBox: "0 0 400 400",
    regions: [
      { id: "shell", d: "M200,50 C300,50 350,150 350,250 C350,350 250,380 200,380 C150,380 50,350 50,250 C50,150 100,50 200,50 Z", label: "Coquille" },
      { id: "spiral1", d: "M200,100 C260,100 300,180 300,250 C300,320 240,340 200,340 C160,340 100,320 100,250 C100,180 140,100 200,100 Z", label: "Spirale ext." },
      { id: "spiral2", d: "M200,150 C240,150 260,200 260,240 C260,280 230,300 200,300 C170,300 140,280 140,240 C140,200 160,150 200,150 Z", label: "Spirale int." },
      { id: "center", d: "M200,200 A30,30 0 1,1 199.9,200 Z", label: "Centre" },
    ]
  },
  { id: 31, title: "La tortue", element: "pierre", emoji: "🐢",
    viewBox: "0 0 400 300",
    regions: [
      { id: "shell", d: "M120,80 C120,40 280,40 280,80 L300,180 C300,220 100,220 100,180 Z", label: "Carapace" },
      { id: "pattern1", d: "M170,80 L200,60 L230,80 L200,120 Z", label: "Motif 1" },
      { id: "pattern2", d: "M140,130 L170,110 L200,130 L170,160 Z", label: "Motif 2" },
      { id: "pattern3", d: "M200,130 L230,110 L260,130 L230,160 Z", label: "Motif 3" },
      { id: "head", d: "M300,140 C330,130 360,140 360,160 C360,180 330,190 300,180 Z", label: "Tête" },
      { id: "leg1", d: "M130,200 L110,250 L140,250 Z", label: "Patte 1" },
      { id: "leg2", d: "M270,200 L260,250 L290,250 Z", label: "Patte 2" },
      { id: "eye", d: "M340,150 A4,4 0 1,1 339.9,150 Z", label: "Œil" },
    ]
  },
  { id: 32, title: "La grotte", element: "pierre", emoji: "🕳️",
    viewBox: "0 0 400 300",
    regions: [
      { id: "rock", d: "M0,0 L400,0 L400,300 L0,300 Z", label: "Roche" },
      { id: "opening", d: "M100,300 C100,150 150,80 200,60 C250,80 300,150 300,300 Z", label: "Ouverture" },
      { id: "stalactite1", d: "M160,60 L165,100 L155,100 Z", label: "Stalactite 1" },
      { id: "stalactite2", d: "M220,70 L225,120 L215,120 Z", label: "Stalactite 2" },
      { id: "bat", d: "M250,100 L230,90 L240,100 L230,110 L250,100 L270,90 L260,100 L270,110 Z", label: "Chauve-souris" },
    ]
  },

  // === FEU (33-37) ===
  { id: 33, title: "Le soleil", element: "feu", emoji: "☀️",
    viewBox: "0 0 400 400",
    regions: [
      { id: "center", d: "M200,200 A60,60 0 1,1 199.9,200 Z", label: "Disque" },
      { id: "ray1", d: "M200,130 L190,60 L210,60 Z", label: "Rayon 1" },
      { id: "ray2", d: "M260,155 L320,100 L310,120 Z", label: "Rayon 2" },
      { id: "ray3", d: "M270,200 L340,190 L340,210 Z", label: "Rayon 3" },
      { id: "ray4", d: "M260,245 L320,300 L300,290 Z", label: "Rayon 4" },
      { id: "ray5", d: "M200,270 L190,340 L210,340 Z", label: "Rayon 5" },
      { id: "ray6", d: "M140,245 L80,300 L100,290 Z", label: "Rayon 6" },
      { id: "ray7", d: "M130,200 L60,190 L60,210 Z", label: "Rayon 7" },
      { id: "ray8", d: "M140,155 L80,100 L100,110 Z", label: "Rayon 8" },
    ]
  },
  { id: 34, title: "Le dragon", element: "feu", emoji: "🐉",
    viewBox: "0 0 400 300",
    regions: [
      { id: "body", d: "M100,150 C100,100 250,80 280,120 C300,140 300,200 270,220 L150,230 C120,220 90,190 100,150 Z", label: "Corps" },
      { id: "wing", d: "M180,100 L150,30 L200,60 L240,20 L230,90 Z", label: "Aile" },
      { id: "head", d: "M280,120 C310,100 350,110 360,140 C370,170 340,190 310,180 L280,160 Z", label: "Tête" },
      { id: "tail", d: "M100,180 L30,160 L40,200 L20,220 Z", label: "Queue" },
      { id: "fire", d: "M360,130 L390,100 L380,130 L400,120 L380,150 L360,140 Z", label: "Flamme" },
      { id: "eye", d: "M330,130 A5,5 0 1,1 329.9,130 Z", label: "Œil" },
    ]
  },
  { id: 35, title: "La fusée", element: "feu", emoji: "🚀",
    viewBox: "0 0 300 400",
    regions: [
      { id: "nose", d: "M150,20 L110,100 L190,100 Z", label: "Pointe" },
      { id: "body", d: "M110,100 L190,100 L190,280 L110,280 Z", label: "Corps" },
      { id: "window", d: "M150,150 A25,25 0 1,1 149.9,150 Z", label: "Hublot" },
      { id: "fin1", d: "M110,240 L60,310 L110,280 Z", label: "Aileron gauche" },
      { id: "fin2", d: "M190,240 L240,310 L190,280 Z", label: "Aileron droit" },
      { id: "flame1", d: "M130,280 L120,350 L150,320 L180,350 L170,280 Z", label: "Flamme" },
      { id: "flame2", d: "M140,320 L135,380 L150,350 L165,380 L160,320 Z", label: "Flamme intérieure" },
    ]
  },
  { id: 36, title: "L'étoile filante", element: "feu", emoji: "🌠",
    viewBox: "0 0 400 300",
    regions: [
      { id: "star", d: "M300,80 L315,120 L360,120 L325,145 L340,185 L300,160 L260,185 L275,145 L240,120 L285,120 Z", label: "Étoile" },
      { id: "trail1", d: "M260,120 L100,160 L120,150 L60,170 Z", label: "Traînée" },
      { id: "trail2", d: "M260,130 L140,180 L160,170 L80,200 Z", label: "Traînée 2" },
      { id: "sparkle1", d: "M180,140 A3,3 0 1,1 179.9,140 Z", label: "Étincelle 1" },
      { id: "sparkle2", d: "M130,160 A3,3 0 1,1 129.9,160 Z", label: "Étincelle 2" },
    ]
  },
  { id: 37, title: "La lanterne", element: "feu", emoji: "🏮",
    viewBox: "0 0 300 400",
    regions: [
      { id: "top", d: "M100,60 L200,60 L200,80 L100,80 Z", label: "Chapeau" },
      { id: "hook", d: "M145,30 L155,30 L155,60 L145,60 Z", label: "Crochet" },
      { id: "body", d: "M80,80 C80,60 220,60 220,80 L240,280 C240,310 60,310 60,280 Z", label: "Corps" },
      { id: "flame", d: "M150,140 C160,120 170,130 165,150 C175,140 170,170 150,180 C130,170 125,140 135,150 C130,130 140,120 150,140 Z", label: "Flamme" },
      { id: "glass", d: "M100,100 L200,100 L210,260 L90,260 Z", label: "Vitre" },
      { id: "base", d: "M90,300 L210,300 L200,340 L100,340 Z", label: "Base" },
    ]
  },

  // === ÉTOILES (38-40) ===
  { id: 38, title: "La lune", element: "etoiles", emoji: "🌙",
    viewBox: "0 0 400 400",
    regions: [
      { id: "moon", d: "M200,40 A160,160 0 1,1 200,360 A120,120 0 0,0 200,40 Z", label: "Lune" },
      { id: "star1", d: "M80,80 L85,95 L100,95 L88,105 L93,120 L80,110 L67,120 L72,105 L60,95 L75,95 Z", label: "Étoile 1" },
      { id: "star2", d: "M320,200 L325,215 L340,215 L328,225 L333,240 L320,230 L307,240 L312,225 L300,215 L315,215 Z", label: "Étoile 2" },
      { id: "star3", d: "M150,300 L155,315 L170,315 L158,325 L163,340 L150,330 L137,340 L142,325 L130,315 L145,315 Z", label: "Étoile 3" },
      { id: "crater1", d: "M250,150 A15,15 0 1,1 249.9,150 Z", label: "Cratère 1" },
      { id: "crater2", d: "M220,250 A10,10 0 1,1 219.9,250 Z", label: "Cratère 2" },
    ]
  },
  { id: 39, title: "Le télescope", element: "etoiles", emoji: "🔭",
    viewBox: "0 0 400 400",
    regions: [
      { id: "tube", d: "M100,100 L300,200 L290,220 L90,120 Z", label: "Tube" },
      { id: "lens", d: "M80,90 L100,100 L90,120 L70,110 Z", label: "Lentille" },
      { id: "eyepiece", d: "M300,200 L320,210 L310,230 L290,220 Z", label: "Oculaire" },
      { id: "tripod1", d: "M195,210 L150,380 L165,380 L205,215 Z", label: "Pied gauche" },
      { id: "tripod2", d: "M205,215 L250,380 L235,380 L200,210 Z", label: "Pied droit" },
      { id: "tripod3", d: "M200,210 L200,380 L210,380 L210,210 Z", label: "Pied central" },
    ]
  },
  { id: 40, title: "La planète", element: "etoiles", emoji: "🪐",
    viewBox: "0 0 400 400",
    regions: [
      { id: "planet", d: "M200,200 A80,80 0 1,1 199.9,200 Z", label: "Planète" },
      { id: "ring", d: "M60,200 C60,160 340,160 340,200 C340,220 60,220 60,200 Z", label: "Anneau" },
      { id: "spot1", d: "M180,170 A15,12 0 1,1 179.9,170 Z", label: "Tache 1" },
      { id: "spot2", d: "M230,210 A10,8 0 1,1 229.9,210 Z", label: "Tache 2" },
      { id: "star1", d: "M50,60 L55,75 L70,75 L58,85 L63,100 L50,90 L37,100 L42,85 L30,75 L45,75 Z", label: "Étoile" },
      { id: "star2", d: "M340,320 L345,335 L360,335 L348,345 L353,360 L340,350 L327,360 L332,345 L320,335 L335,335 Z", label: "Étoile 2" },
    ]
  },
];

export const ELEMENT_COLORS: Record<string, { bg: string; text: string; emoji: string; name: string }> = {
  vent: { bg: "hsl(199, 70%, 90%)", text: "hsl(199, 70%, 30%)", emoji: "🌬️", name: "Vent" },
  eau: { bg: "hsl(210, 70%, 90%)", text: "hsl(210, 70%, 30%)", emoji: "🌊", name: "Eau" },
  pierre: { bg: "hsl(30, 30%, 90%)", text: "hsl(30, 30%, 30%)", emoji: "🪨", name: "Pierre" },
  feu: { bg: "hsl(15, 80%, 92%)", text: "hsl(15, 80%, 30%)", emoji: "🔥", name: "Feu" },
  etoiles: { bg: "hsl(45, 80%, 90%)", text: "hsl(45, 80%, 30%)", emoji: "⭐", name: "Étoiles" },
  camping: { bg: "hsl(140, 40%, 90%)", text: "hsl(140, 40%, 30%)", emoji: "🏕️", name: "Camping" },
  animaux: { bg: "hsl(25, 60%, 90%)", text: "hsl(25, 60%, 30%)", emoji: "🦊", name: "Animaux" },
  nature: { bg: "hsl(120, 40%, 90%)", text: "hsl(120, 40%, 30%)", emoji: "🌿", name: "Nature" },
};
