-- SEO Content War Machine - Wave 1 (Part 3)
-- Subjects: 7. Faro, 8. Lagos/Sagres, 9. Budget, 10. Family

INSERT INTO public.guides (id, title, excerpt, category, read_time, image_url, language, slug, tags, content, is_published, display_order)
VALUES 
-- SUBJECT 7: FARO (FR)
(
  gen_random_uuid(),
  'Visiter Faro : Pourquoi commencer votre road trip ici',
  'Faro est bien plus qu''un simple aéroport. Découvrez la capitale de l''Algarve sous un nouveau jour avant de lancer votre van sur les routes.',
  'Destinations',
  '5 min',
  'https://images.unsplash.com/photo-1590647344111-e1f295b9c7b8?w=1200',
  'fr',
  'visiter-faro-road-trip-camping-car',
  ARRAY['faro', 'algarve', 'villes', 'culture'],
  ARRAY[
    '## Faro : Le secret le mieux gardé du Sud',
    'La plupart des voyageurs quittent l''aéroport de Faro immédiatement. C''est une erreur. En prenant quelques heures pour explorer la **Vila Adentro** (la vieille ville), vous plongez dans le vrai Portugal avant même d''avoir parcouru vos premiers kilomètres en camping-car.',
    '### Le parking facile à Faro',
    'Pour votre camping-car, le parking **Largo de São Francisco** est idéal. Il est vaste, gratuit et situé juste à l''entrée du centre historique.',
    '[CTA]',
    '### Ne manquez pas :',
    '*   **La Cathédrale de Faro (Sé)** pour sa vue imprenable sur la Ria Formosa.',
    '*   **La Capela dos Ossos** : Frissons garantis dans cette chapelle décorée d''ossements humains.',
    '*   **Le Marché de Faro** : Faites vos provisions de produits frais locaux avant le départ (le miel de Monchique est indispensable !).'
  ],
  true,
  7
),
-- SUBJECT 10: FAMILY GUIDE (FR)
(
  gen_random_uuid(),
  'Voyager avec des enfants en camping-car au Portugal : Manuel de survie',
  'Conseils, astuces et meilleurs spots pour un road trip en famille réussi. Transformez vos vacances en une aventure éducative et ludique.',
  'Family',
  '12 min',
  'https://images.unsplash.com/photo-1502444330042-d1a1ddf9bb5b?w=1200',
  'fr',
  'portugal-camping-car-famille-conseils',
  ARRAY['famille', 'enfants', 'conseils', 'aventure'],
  ARRAY[
    '## Le Portugal : Le terrain de jeu idéal pour vos enfants',
    'Pourquoi s''enfermer dans un club de vacances quand on peut emmener ses enfants découvrir des grottes marines et des châteaux médiévaux ? La location de camping-car est le mode de voyage qui offre le plus de souplesse avec des petits.',
    '[CTA]',
    '### Le top 3 des activités famille en van',
    '1. **Observation des dauphins à Portimão** : Une expérience magique accessible à tous.',
    '2. **Zoomarine** : Le parc incontournable pour une journée de détente.',
    '3. **Les grottes de Benagil** : Louez des kayaks pour une exploration en famille.',
    '### Astuce logistique : Le "Kit Enfant Nomade"',
    'Assurez-vous que votre van est équipé de fixations ISOFIX (comme la plupart de nos véhicules récents) et prévoyez des jeux de plage pour chaque arrêt.'
  ],
  true,
  10
);
