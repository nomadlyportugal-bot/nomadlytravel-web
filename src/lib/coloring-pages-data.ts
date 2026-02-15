export interface ColoringPage {
  id: number;
  title: string;
  element: "vent" | "eau" | "pierre" | "feu" | "etoiles" | "camping";
  emoji: string;
  image: string;
}

export const KIDS_COLORS = [
  "#EF4444", "#F97316", "#EAB308", "#22C55E", "#06B6D4",
  "#3B82F6", "#8B5CF6", "#EC4899", "#F472B6", "#A3E635",
  "#14B8A6", "#6366F1", "#F59E0B", "#84CC16", "#E879F9",
  "#FB923C", "#34D399", "#60A5FA", "#C084FC", "#FBBF24",
  "#FFFFFF", "#FEF3C7", "#DBEAFE", "#D1FAE5",
];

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
import img41 from "@/assets/coloring/41-baleine.png";
import img42 from "@/assets/coloring/42-pingouin.png";
import img43 from "@/assets/coloring/43-robot.png";
import img44 from "@/assets/coloring/44-licorne.png";
import img45 from "@/assets/coloring/45-bateau-pirate.png";
import img46 from "@/assets/coloring/46-koala.png";
import img47 from "@/assets/coloring/47-fee.png";
import img48 from "@/assets/coloring/48-helicoptere.png";
import img49 from "@/assets/coloring/49-igloo.png";
import img50 from "@/assets/coloring/50-palmier.png";
import img51 from "@/assets/coloring/51-elephant.png";
import img52 from "@/assets/coloring/52-chateau.png";
import img53 from "@/assets/coloring/53-montgolfiere2.png";
import img54 from "@/assets/coloring/54-panda.png";
import img55 from "@/assets/coloring/55-lion.png";
import img56 from "@/assets/coloring/56-nuit-etoilee.png";
import img57 from "@/assets/coloring/57-marguerite.png";
import img58 from "@/assets/coloring/58-surf.png";
import img59 from "@/assets/coloring/59-alien.png";
import img60 from "@/assets/coloring/60-train.png";
import img61 from "@/assets/coloring/61-girafe.png";
import img62 from "@/assets/coloring/62-coffre-tresor.png";
import img63 from "@/assets/coloring/63-bonhomme-neige.png";
import img64 from "@/assets/coloring/64-hippocampe.png";
import img65 from "@/assets/coloring/65-grenouille.png";
import img66 from "@/assets/coloring/66-velo.png";
import img67 from "@/assets/coloring/67-pelican.png";
import img68 from "@/assets/coloring/68-champignon.png";
import img69 from "@/assets/coloring/69-rose-vents.png";
import img70 from "@/assets/coloring/70-pieuvre.png";
import img71 from "@/assets/coloring/71-chat.png";
import img72 from "@/assets/coloring/72-moulin-vent.png";
import img73 from "@/assets/coloring/73-ours-polaire.png";
import img74 from "@/assets/coloring/74-ancre.png";
import img75 from "@/assets/coloring/75-raton-laveur.png";
import img76 from "@/assets/coloring/76-van-surf.png";
import img77 from "@/assets/coloring/77-escargot.png";
import img78 from "@/assets/coloring/78-sirene.png";
import img79 from "@/assets/coloring/79-chamallow.png";
import img80 from "@/assets/coloring/80-chien.png";
import img81 from "@/assets/coloring/81-riviere.png";
import img82 from "@/assets/coloring/82-ecureuil.png";
import img83 from "@/assets/coloring/83-cerf-volant2.png";
import img84 from "@/assets/coloring/84-herisson.png";
import img85 from "@/assets/coloring/85-pirate.png";
import img86 from "@/assets/coloring/86-meduse.png";
import img87 from "@/assets/coloring/87-cabane-arbre.png";
import img88 from "@/assets/coloring/88-flamant.png";
import img89 from "@/assets/coloring/89-carte-tresor.png";
import img90 from "@/assets/coloring/90-biche.png";
import img91 from "@/assets/coloring/91-lapin.png";
import img92 from "@/assets/coloring/92-voilier.png";
import img93 from "@/assets/coloring/93-ourson.png";
import img94 from "@/assets/coloring/94-astronaute.png";
import img95 from "@/assets/coloring/95-libellule.png";
import img96 from "@/assets/coloring/96-baguette.png";
import img97 from "@/assets/coloring/97-abeille.png";
import img98 from "@/assets/coloring/98-phare2.png";
import img99 from "@/assets/coloring/99-lanterne2.png";
import img100 from "@/assets/coloring/100-globe.png";

export const COLORING_PAGES: ColoringPage[] = [
  // Original 1-40
  { id: 1, title: "Le camping-car", element: "camping", emoji: "🚐", image: img01 },
  { id: 2, title: "La tente", element: "camping", emoji: "⛺", image: img02 },
  { id: 3, title: "Le feu de camp", element: "feu", emoji: "🔥", image: img03 },
  { id: 4, title: "La boussole", element: "camping", emoji: "🧭", image: img04 },
  { id: 5, title: "Le cerf-volant", element: "vent", emoji: "🪁", image: img05 },
  { id: 6, title: "La montgolfière", element: "vent", emoji: "🎈", image: img06 },
  { id: 7, title: "Le dauphin", element: "eau", emoji: "🐬", image: img07 },
  { id: 8, title: "Le bateau", element: "eau", emoji: "⛵", image: img08 },
  { id: 9, title: "Le phare", element: "eau", emoji: "🏗️", image: img09 },
  { id: 10, title: "L'étoile de mer", element: "eau", emoji: "⭐", image: img10 },
  { id: 11, title: "La montagne", element: "pierre", emoji: "🏔️", image: img11 },
  { id: 12, title: "Le château de sable", element: "pierre", emoji: "🏰", image: img12 },
  { id: 13, title: "Le dragon", element: "feu", emoji: "🐉", image: img13 },
  { id: 14, title: "La fusée", element: "feu", emoji: "🚀", image: img14 },
  { id: 15, title: "Le soleil", element: "feu", emoji: "☀️", image: img15 },
  { id: 16, title: "La lune", element: "etoiles", emoji: "🌙", image: img16 },
  { id: 17, title: "La tortue", element: "pierre", emoji: "🐢", image: img17 },
  { id: 18, title: "Le sac à dos", element: "camping", emoji: "🎒", image: img18 },
  { id: 19, title: "L'arc-en-ciel", element: "vent", emoji: "🌈", image: img19 },
  { id: 20, title: "Le poisson", element: "eau", emoji: "🐟", image: img20 },
  { id: 21, title: "Le volcan", element: "pierre", emoji: "🌋", image: img21 },
  { id: 22, title: "Le hibou", element: "etoiles", emoji: "🦉", image: img22 },
  { id: 23, title: "L'oiseau", element: "vent", emoji: "🐦", image: img23 },
  { id: 24, title: "Le trésor", element: "camping", emoji: "💰", image: img24 },
  { id: 25, title: "La planète", element: "etoiles", emoji: "🪐", image: img25 },
  { id: 26, title: "Le papillon", element: "vent", emoji: "🦋", image: img26 },
  { id: 27, title: "Le sous-marin", element: "eau", emoji: "🚢", image: img27 },
  { id: 28, title: "Le crabe", element: "eau", emoji: "🦀", image: img28 },
  { id: 29, title: "Le cristal", element: "pierre", emoji: "💎", image: img29 },
  { id: 30, title: "Le moulin", element: "vent", emoji: "🌬️", image: img30 },
  { id: 31, title: "La lanterne", element: "feu", emoji: "🏮", image: img31 },
  { id: 32, title: "Le télescope", element: "etoiles", emoji: "🔭", image: img32 },
  { id: 33, title: "Le renard", element: "pierre", emoji: "🦊", image: img33 },
  { id: 34, title: "Le coquillage", element: "eau", emoji: "🐚", image: img34 },
  { id: 35, title: "L'avion en papier", element: "vent", emoji: "✈️", image: img35 },
  { id: 36, title: "La feuille", element: "vent", emoji: "🍃", image: img36 },
  { id: 37, title: "Le dinosaure", element: "pierre", emoji: "🦕", image: img37 },
  { id: 38, title: "L'étoile", element: "etoiles", emoji: "🌟", image: img38 },
  { id: 39, title: "La plume", element: "vent", emoji: "🪶", image: img39 },
  { id: 40, title: "Les jumelles", element: "camping", emoji: "🔭", image: img40 },
  // New 41-100
  { id: 41, title: "La baleine", element: "eau", emoji: "🐋", image: img41 },
  { id: 42, title: "Le pingouin", element: "eau", emoji: "🐧", image: img42 },
  { id: 43, title: "Le robot", element: "etoiles", emoji: "🤖", image: img43 },
  { id: 44, title: "La licorne", element: "etoiles", emoji: "🦄", image: img44 },
  { id: 45, title: "Le bateau pirate", element: "eau", emoji: "🏴‍☠️", image: img45 },
  { id: 46, title: "Le koala", element: "pierre", emoji: "🐨", image: img46 },
  { id: 47, title: "La fée", element: "etoiles", emoji: "🧚", image: img47 },
  { id: 48, title: "L'hélicoptère", element: "vent", emoji: "🚁", image: img48 },
  { id: 49, title: "L'igloo", element: "eau", emoji: "🏠", image: img49 },
  { id: 50, title: "Le palmier", element: "camping", emoji: "🌴", image: img50 },
  { id: 51, title: "L'éléphant", element: "pierre", emoji: "🐘", image: img51 },
  { id: 52, title: "Le château", element: "pierre", emoji: "🏰", image: img52 },
  { id: 53, title: "La montgolfière 2", element: "vent", emoji: "🎈", image: img53 },
  { id: 54, title: "Le panda", element: "pierre", emoji: "🐼", image: img54 },
  { id: 55, title: "Le lion", element: "feu", emoji: "🦁", image: img55 },
  { id: 56, title: "La nuit étoilée", element: "etoiles", emoji: "🌌", image: img56 },
  { id: 57, title: "La marguerite", element: "vent", emoji: "🌼", image: img57 },
  { id: 58, title: "Le surf", element: "eau", emoji: "🏄", image: img58 },
  { id: 59, title: "L'alien", element: "etoiles", emoji: "👽", image: img59 },
  { id: 60, title: "Le train", element: "camping", emoji: "🚂", image: img60 },
  { id: 61, title: "La girafe", element: "pierre", emoji: "🦒", image: img61 },
  { id: 62, title: "Le coffre au trésor", element: "camping", emoji: "🗝️", image: img62 },
  { id: 63, title: "Le bonhomme de neige", element: "eau", emoji: "⛄", image: img63 },
  { id: 64, title: "L'hippocampe", element: "eau", emoji: "🐴", image: img64 },
  { id: 65, title: "La grenouille", element: "eau", emoji: "🐸", image: img65 },
  { id: 66, title: "Le vélo", element: "camping", emoji: "🚲", image: img66 },
  { id: 67, title: "Le pélican", element: "vent", emoji: "🐦", image: img67 },
  { id: 68, title: "Le champignon", element: "pierre", emoji: "🍄", image: img68 },
  { id: 69, title: "La rose des vents", element: "vent", emoji: "🧭", image: img69 },
  { id: 70, title: "La pieuvre", element: "eau", emoji: "🐙", image: img70 },
  { id: 71, title: "Le chat", element: "camping", emoji: "🐱", image: img71 },
  { id: 72, title: "Le moulin à vent", element: "vent", emoji: "🌀", image: img72 },
  { id: 73, title: "L'ours polaire", element: "eau", emoji: "🐻‍❄️", image: img73 },
  { id: 74, title: "L'ancre", element: "eau", emoji: "⚓", image: img74 },
  { id: 75, title: "Le raton laveur", element: "pierre", emoji: "🦝", image: img75 },
  { id: 76, title: "Le van surf", element: "camping", emoji: "🚐", image: img76 },
  { id: 77, title: "L'escargot", element: "pierre", emoji: "🐌", image: img77 },
  { id: 78, title: "La sirène", element: "eau", emoji: "🧜‍♀️", image: img78 },
  { id: 79, title: "Les chamallows", element: "feu", emoji: "🔥", image: img79 },
  { id: 80, title: "Le chien", element: "camping", emoji: "🐶", image: img80 },
  { id: 81, title: "La rivière", element: "eau", emoji: "🏞️", image: img81 },
  { id: 82, title: "L'écureuil", element: "pierre", emoji: "🐿️", image: img82 },
  { id: 83, title: "Le cerf-volant 2", element: "vent", emoji: "🪁", image: img83 },
  { id: 84, title: "Le hérisson", element: "pierre", emoji: "🦔", image: img84 },
  { id: 85, title: "Le pirate", element: "camping", emoji: "🏴‍☠️", image: img85 },
  { id: 86, title: "La méduse", element: "eau", emoji: "🪼", image: img86 },
  { id: 87, title: "La cabane dans l'arbre", element: "pierre", emoji: "🌳", image: img87 },
  { id: 88, title: "Le flamant rose", element: "eau", emoji: "🦩", image: img88 },
  { id: 89, title: "La carte au trésor", element: "camping", emoji: "🗺️", image: img89 },
  { id: 90, title: "La biche", element: "pierre", emoji: "🦌", image: img90 },
  { id: 91, title: "Le lapin", element: "pierre", emoji: "🐰", image: img91 },
  { id: 92, title: "Le voilier", element: "eau", emoji: "⛵", image: img92 },
  { id: 93, title: "L'ourson", element: "pierre", emoji: "🧸", image: img93 },
  { id: 94, title: "L'astronaute", element: "etoiles", emoji: "👨‍🚀", image: img94 },
  { id: 95, title: "La libellule", element: "vent", emoji: "🪽", image: img95 },
  { id: 96, title: "La baguette magique", element: "etoiles", emoji: "✨", image: img96 },
  { id: 97, title: "L'abeille", element: "vent", emoji: "🐝", image: img97 },
  { id: 98, title: "Le phare 2", element: "eau", emoji: "🗼", image: img98 },
  { id: 99, title: "La lanterne 2", element: "feu", emoji: "🏮", image: img99 },
  { id: 100, title: "Le globe", element: "etoiles", emoji: "🌍", image: img100 },
];

export const ELEMENT_COLORS: Record<string, { bg: string; text: string; emoji: string; name: string }> = {
  vent: { bg: "hsl(199, 70%, 90%)", text: "hsl(199, 70%, 30%)", emoji: "🌬️", name: "Vent" },
  eau: { bg: "hsl(210, 70%, 90%)", text: "hsl(210, 70%, 30%)", emoji: "🌊", name: "Eau" },
  pierre: { bg: "hsl(30, 30%, 90%)", text: "hsl(30, 30%, 30%)", emoji: "🪨", name: "Pierre" },
  feu: { bg: "hsl(15, 80%, 92%)", text: "hsl(15, 80%, 30%)", emoji: "🔥", name: "Feu" },
  etoiles: { bg: "hsl(45, 80%, 90%)", text: "hsl(45, 80%, 30%)", emoji: "⭐", name: "Étoiles" },
  camping: { bg: "hsl(140, 40%, 90%)", text: "hsl(140, 40%, 30%)", emoji: "🏕️", name: "Camping" },
};
