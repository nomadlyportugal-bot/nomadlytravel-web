
// Clé API Google Maps
export const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

// Couleurs de la charte graphique - inspirées de Campanda.fr
export const COLORS = {
  PRIMARY: '#1D9E6A',          // Vert Campanda principal
  PRIMARY_DARK: '#168259',     // Vert foncé pour hover
  PRIMARY_LIGHT: '#E8F5F0',    // Vert très clair pour fonds
  SECONDARY: '#FF8C38',        // Orange pour accents et CTAs secondaires
  SECONDARY_DARK: '#E67D33',   // Orange foncé pour hover
  TEXT_PRIMARY: '#333333',     // Gris texte principal
  TEXT_SECONDARY: '#666666',   // Texte secondaire / sous-titres  
  BACKGROUND: '#FFFFFF',       // Fond blanc
  GRAY_LIGHT: '#F5F5F5',       // Gris clair (fonds secondaires)
  GRAY_MEDIUM: '#E6E6E6',      // Gris moyen (bordures)
  WHITE: '#FFFFFF',            // Blanc pur
  
  // Variations sémantiques
  SUCCESS: '#1D9E6A',          // Vert - succès (même que PRIMARY)
  WARNING: '#FF8C38',          // Orange - avertissement
  ERROR: '#E74C3C',            // Rouge - erreur
  INFO: '#3498DB',             // Bleu - information
  
  // Couleur utilisée pour les polylines sur les cartes
  POLYLINE: '#1D9E6A',         // Utilise le vert Campanda
  
  // Anciennes couleurs maintenues pour compatibilité
  ORANGE_CTA: '#FF8C38',       // Redirection vers SECONDARY
  ORANGE_HOVER: '#E67D33',     // Redirection vers SECONDARY_DARK
};

// Typographie
export const TYPOGRAPHY = {
  HEADING_FONT: '"Nunito", sans-serif',  // Campanda utilise une police arrondie similaire à Nunito
  BODY_FONT: '"Open Sans", sans-serif',   // Police de corps du texte
};

// Breakpoints (pour une meilleure réactivité)
export const BREAKPOINTS = {
  SM: '640px',
  MD: '768px',
  LG: '1024px',
  XL: '1280px',
  XXL: '1536px',
};

// Animation durées
export const ANIMATION = {
  FAST: '150ms',
  NORMAL: '300ms',
  SLOW: '500ms',
};

// Z-index pour une meilleure gestion des couches
export const Z_INDEX = {
  BACKGROUND: -1,
  DEFAULT: 0,
  STICKY: 100,
  DROPDOWN: 200,
  MODAL: 300,
  TOOLTIP: 400,
  TOAST: 500,
};
