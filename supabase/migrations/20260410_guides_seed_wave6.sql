-- SEO Content War Machine - Wave 6
-- Subjects: North, Gear, Food, Laws
-- Languages: FR (Full Text logic)

INSERT INTO public.guides (id, title, excerpt, category, read_time, image_url, language, slug, tags, content, is_published, display_order)
VALUES 
-- SUBJECT 34: PORTO MODERN (FR)
(
  gen_random_uuid(),
  'Porto en Camping-Car : Sortez des sentiers battus',
  'Le quartier de Foz, les plages de Matosinhos et les meilleurs spots pour voir le coucher de soleil sur le Douro sans la foule.',
  'Destinations',
  '12 min',
  'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=1200',
  'fr',
  'porto-camping-car-spots-meconnus',
  ARRAY['porto', 'villes', 'douro', 'secret'],
  ARRAY[
    '## Porto : Une énergie unique',
    'Porto est souvent plus appréciée que Lisbonne par les vanlifers pour son côté plus brut et authentique. Cependant, stationner au centre est impossible.',
    '[CTA]',
    '### Mon conseil de stationnement',
    'Garez-vous de l''autre côté du fleuve, à Vila Nova de Gaia, ou mieux, vers Matosinhos. Vous aurez plus d''espace et l''océan à portée de main.',
    '### Pourquoi Nomadly est la meilleure alternative à Porto ?',
    'Nous connaissons les parkings sécurisés que les autres ignorent. Nomadly est la vraie [alternative à Yescapa](/) pour explorer le Nord en toute sérénité.'
  ],
  true,
  34
),
-- SUBJECT 39: COOKING IN A VAN (FR)
(
  gen_random_uuid(),
  'Cuisiner en Camping-Car : 3 Recettes Portugaises Faciles',
  'Pas besoin d''une grande cuisine pour se régaler. Découvrez comment préparer des plats locaux savoureux avec seulement deux feux.',
  'Travel Tips',
  '8 min',
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200',
  'fr',
  'cuisiner-van-recettes-faciles-portugais',
  ARRAY['cuisine', 'gastronomie', 'recettes', 'vanlife'],
  ARRAY[
    '## La gastronomie sur la route',
    'Cuisiner dans un van fait partie de l''expérience. Avec les produits frais des marchés portugais, c''est un plaisir quotidien.',
    '[CTA]',
    '### La Recette : Salade de Poulpe (Ensalada de Polvo)',
    'Achetez du poulpe déjà cuit au marché, ajoutez des oignons rouges, du persil frais, beaucoup d''huile d''olive locale et un peu de vinaigre. Simple et divin.',
    '### Nomadly vs IndieCampers : La cuisine compte',
    'Nos vans sont équipés de vaisselle de qualité et de vrais couteaux qui coupent. C''est l''avantage d''une [alternative à IndieCampers](/) pensée par des passionnés.'
  ],
  true,
  39
),
-- SUBJECT 43: AVOID FINES / LAWS (FR)
(
  gen_random_uuid(),
  'Amendes et Lois au Portugal : Le guide pour rester en règle',
  'Ne laissez pas une contravention gâcher vos vacances. Tout ce qu''il faut savoir sur le nouveau code de la route pour les camping-cars.',
  'Travel Tips',
  '15 min',
  'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=1200',
  'fr',
  'amendes-lois-camping-car-portugal-guide',
  ARRAY['lois', 'securite', 'amendes', 'gnr'],
  ARRAY[
    '## La loi portugaise en 2024',
    'Depuis peu, le stationnement de nuit est autorisé pour 48h dans la même localité, SAUF dans les zones protégées (réseau Natura 2000).',
    '[CTA]',
    '### Comment éviter les problèmes avec la GNR ?',
    '*   Utilisez uniquement les aires de service (ASAS) à l''intérieur des parcs naturels.',
    '*   Ne sortez jamais votre store ou vos cales sur la voie publique.',
    '### Nomadly : Votre alternative experte',
    'Nous vous fournissons une carte interactive des zones interdites. Nomadly est l''[alternative à Campanda](/) la plus fiable pour éviter les mauvaises surprises.'
  ],
  true,
  43
);
-- Note: Wave 6 Part 2 will complete the 10 themes.
