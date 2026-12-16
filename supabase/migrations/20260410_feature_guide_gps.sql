-- Feature Guides - Piece 2: Integrated GPS Planner
-- Languages: FR, EN, PT

INSERT INTO public.guides (id, title, excerpt, category, read_time, image_url, language, slug, tags, content, is_published, display_order)
VALUES 
-- GPS PLANNER (FR)
(
  gen_random_uuid(),
  'Planifiez votre Itinéraire avec le GPS Nomadly Intégré',
  'Plus besoin de jongler entre dix applications. Notre GPS intelligent calcule vos trajets et vous propose les meilleures étapes selon votre véhicule.',
  'Features',
  '5 min',
  'https://images.unsplash.com/photo-1548345680-f5475ee511d7?w=1200',
  'fr',
  'gps-nomadly-planificateur-itineraire',
  ARRAY['gps', 'itineraire', 'technologie', 'navigation'],
  ARRAY[
    '## Voyager sans stress : Le Routeur Nomadly',
    'La navigation en camping-car est différente d''une navigation en voiture. Les dimensions de votre van comptent. C''est pourquoi nous avons intégré un planificateur de route directement dans Nomadly.',
    '### Comment utiliser le GPS Nomadly ?',
    'Sur chaque fiche de van ou d''itinéraire, vous trouverez un bouton "Voir sur la carte". Notre système calcule instantanément le trajet le plus optimisé.',
    '[CTA]',
    '### Fonctions clés du GPS',
    '*   **Calcul d''étapes** : Ajoutez des arrêts intermédiaires entre Faro et Lagos.',
    '*   **Points d''intérêt (POI)** : Localisez les sources d''eau, les aires de vidange et les spots de dodo autorisés.',
    '*   **Précision locale** : Nos cartes sont mises à jour avec les spécificités des routes portugaises (N125, autoroutes A22, etc.).',
    '### Utilisation hors-ligne',
    'Nous vous conseillons de sauvegarder vos itinéraires favoris dans votre espace personnel pour y accéder même dans les zones à faible couverture réseau sur la Costa Vicentina.'
  ],
  true,
  101
);
