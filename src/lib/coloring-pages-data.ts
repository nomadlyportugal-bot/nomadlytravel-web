export interface ColoringPage {
  id: number;
  title: string;
  element: "vent" | "eau" | "pierre" | "feu" | "etoiles" | "camping";
  emoji: string;
  image: string; // imported image path
}

// Color palette for kids
export const KIDS_COLORS = [
  "#EF4444", "#F97316", "#EAB308", "#22C55E", "#06B6D4",
  "#3B82F6", "#8B5CF6", "#EC4899", "#F472B6", "#A3E635",
  "#14B8A6", "#6366F1", "#F59E0B", "#84CC16", "#E879F9",
  "#FB923C", "#34D399", "#60A5FA", "#C084FC", "#FBBF24",
  "#FFFFFF", "#FEF3C7", "#DBEAFE", "#D1FAE5",
];

// Import all coloring page images
import img01 from "@/assets/coloring/01-camping-car.png";
import img02 from "@/assets/coloring/02-tente.png";
import img03 from "@/assets/coloring/03-feu-de-camp.png";
import img04 from "@/assets/coloring/04-boussole.png";
import img05 from "@/assets/coloring/05-cerf-volant.png";
import img06 from "@/assets/coloring/06-montgolfiere.png";
import img07 from "@/assets/coloring/07-dauphin.png";
import img08 from "@/assets/coloring/08-bateau.png";
import img09 from "@/assets/coloring/09-phare.png";
import img10 from "@/assets/coloring/10-etoile-mer.png";
import img11 from "@/assets/coloring/11-montagne.png";
import img12 from "@/assets/coloring/12-chateau-sable.png";
import img13 from "@/assets/coloring/13-dragon.png";
import img14 from "@/assets/coloring/14-fusee.png";
import img15 from "@/assets/coloring/15-soleil.png";
import img16 from "@/assets/coloring/16-lune.png";
import img17 from "@/assets/coloring/17-tortue.png";
import img18 from "@/assets/coloring/18-sac-a-dos.png";
import img19 from "@/assets/coloring/19-arc-en-ciel.png";
import img20 from "@/assets/coloring/20-poisson.png";
import img21 from "@/assets/coloring/21-volcan.png";
import img22 from "@/assets/coloring/22-hibou.png";
import img23 from "@/assets/coloring/23-oiseau.png";
import img24 from "@/assets/coloring/24-tresor.png";
import img25 from "@/assets/coloring/25-planete.png";
import img26 from "@/assets/coloring/26-papillon.png";
import img27 from "@/assets/coloring/27-sous-marin.png";
import img28 from "@/assets/coloring/28-crabe.png";
import img29 from "@/assets/coloring/29-cristal.png";
import img30 from "@/assets/coloring/30-moulin.png";
import img31 from "@/assets/coloring/31-lanterne.png";
import img32 from "@/assets/coloring/32-telescope.png";
import img33 from "@/assets/coloring/33-renard.png";
import img34 from "@/assets/coloring/34-coquillage.png";
import img35 from "@/assets/coloring/35-avion-papier.png";
import img36 from "@/assets/coloring/36-feuille.png";
import img37 from "@/assets/coloring/37-dinosaure.png";
import img38 from "@/assets/coloring/38-etoile-filante.png";
import img39 from "@/assets/coloring/39-plume.png";
import img40 from "@/assets/coloring/40-jumelles.png";

export const COLORING_PAGES: ColoringPage[] = [
  // CAMPING (1-8)
  { id: 1, title: "Le camping-car", element: "camping", emoji: "🚐", image: img01 },
  { id: 2, title: "La tente", element: "camping", emoji: "⛺", image: img02 },
  { id: 3, title: "Le feu de camp", element: "feu", emoji: "🔥", image: img03 },
  { id: 4, title: "La boussole", element: "camping", emoji: "🧭", image: img04 },
  { id: 5, title: "Le cerf-volant", element: "vent", emoji: "🪁", image: img05 },
  { id: 6, title: "La montgolfière", element: "vent", emoji: "🎈", image: img06 },
  { id: 7, title: "Le dauphin", element: "eau", emoji: "🐬", image: img07 },
  { id: 8, title: "Le bateau", element: "eau", emoji: "⛵", image: img08 },
  // EAU (9-16)
  { id: 9, title: "Le phare", element: "eau", emoji: "🏗️", image: img09 },
  { id: 10, title: "L'étoile de mer", element: "eau", emoji: "⭐", image: img10 },
  { id: 11, title: "La montagne", element: "pierre", emoji: "🏔️", image: img11 },
  { id: 12, title: "Le château de sable", element: "pierre", emoji: "🏰", image: img12 },
  { id: 13, title: "Le dragon", element: "feu", emoji: "🐉", image: img13 },
  { id: 14, title: "La fusée", element: "feu", emoji: "🚀", image: img14 },
  { id: 15, title: "Le soleil", element: "feu", emoji: "☀️", image: img15 },
  { id: 16, title: "La lune", element: "etoiles", emoji: "🌙", image: img16 },
  // PIERRE / NATURE (17-24)
  { id: 17, title: "La tortue", element: "pierre", emoji: "🐢", image: img17 },
  { id: 18, title: "Le sac à dos", element: "camping", emoji: "🎒", image: img18 },
  { id: 19, title: "L'arc-en-ciel", element: "vent", emoji: "🌈", image: img19 },
  { id: 20, title: "Le poisson", element: "eau", emoji: "🐟", image: img20 },
  { id: 21, title: "Le volcan", element: "pierre", emoji: "🌋", image: img21 },
  { id: 22, title: "Le hibou", element: "etoiles", emoji: "🦉", image: img22 },
  { id: 23, title: "L'oiseau", element: "vent", emoji: "🐦", image: img23 },
  { id: 24, title: "Le trésor", element: "camping", emoji: "💰", image: img24 },
  // FEU / ÉTOILES (25-32)
  { id: 25, title: "La planète", element: "etoiles", emoji: "🪐", image: img25 },
  { id: 26, title: "Le papillon", element: "vent", emoji: "🦋", image: img26 },
  { id: 27, title: "Le sous-marin", element: "eau", emoji: "🚢", image: img27 },
  { id: 28, title: "Le crabe", element: "eau", emoji: "🦀", image: img28 },
  { id: 29, title: "Le cristal", element: "pierre", emoji: "💎", image: img29 },
  { id: 30, title: "Le moulin", element: "vent", emoji: "🌬️", image: img30 },
  { id: 31, title: "La lanterne", element: "feu", emoji: "🏮", image: img31 },
  { id: 32, title: "Le télescope", element: "etoiles", emoji: "🔭", image: img32 },
  // MIXED (33-40)
  { id: 33, title: "Le renard", element: "pierre", emoji: "🦊", image: img33 },
  { id: 34, title: "Le coquillage", element: "eau", emoji: "🐚", image: img34 },
  { id: 35, title: "L'avion en papier", element: "vent", emoji: "✈️", image: img35 },
  { id: 36, title: "La feuille", element: "vent", emoji: "🍃", image: img36 },
  { id: 37, title: "Le dinosaure", element: "pierre", emoji: "🦕", image: img37 },
  { id: 38, title: "L'étoile", element: "etoiles", emoji: "🌟", image: img38 },
  { id: 39, title: "La plume", element: "vent", emoji: "🪶", image: img39 },
  { id: 40, title: "Les jumelles", element: "camping", emoji: "🔭", image: img40 },
];

export const ELEMENT_COLORS: Record<string, { bg: string; text: string; emoji: string; name: string }> = {
  vent: { bg: "hsl(199, 70%, 90%)", text: "hsl(199, 70%, 30%)", emoji: "🌬️", name: "Vent" },
  eau: { bg: "hsl(210, 70%, 90%)", text: "hsl(210, 70%, 30%)", emoji: "🌊", name: "Eau" },
  pierre: { bg: "hsl(30, 30%, 90%)", text: "hsl(30, 30%, 30%)", emoji: "🪨", name: "Pierre" },
  feu: { bg: "hsl(15, 80%, 92%)", text: "hsl(15, 80%, 30%)", emoji: "🔥", name: "Feu" },
  etoiles: { bg: "hsl(45, 80%, 90%)", text: "hsl(45, 80%, 30%)", emoji: "⭐", name: "Étoiles" },
  camping: { bg: "hsl(140, 40%, 90%)", text: "hsl(140, 40%, 30%)", emoji: "🏕️", name: "Camping" },
};
