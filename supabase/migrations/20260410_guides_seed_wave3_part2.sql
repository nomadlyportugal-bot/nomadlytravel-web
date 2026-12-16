-- Wave 3 Part 2
INSERT INTO public.guides (id, title, excerpt, category, read_time, image_url, language, slug, tags, content, is_published, display_order)
VALUES 
-- SUBJECT 19: SINTRA (FR)
(
  gen_random_uuid(),
  'Sintra en Camping-Car : Comment éviter les pièges',
  'Le palais de Pena et les jardins mystiques de Sintra sont incontournables. Mais attention au stationnement !',
  'Destinations',
  '11 min',
  'https://images.unsplash.com/photo-1590494056972-736005be9eb2?w=1200',
  'fr',
  'sintra-palais-pena-camping-car-parking',
  ARRAY['sintra', 'chateau', 'parking', 'conseils'],
  ARRAY[
    '## Sintra : Un décor de conte de fées',
    'Sintra est magnifique mais ses routes sont un cauchemar pour les grands camping-cars. Ne tentez pas de monter au Palais de Pena avec votre véhicule.',
    '[CTA]',
    '### Ma stratégie de visite',
    'La meilleure option est de stationner dans un camping à proximité (Sintra ou Cascais) et d''utiliser les bus locaux ou Uber pour monter aux châteaux.',
    '### Nomadly vs les plateformes traditionnelles',
    'Contrairement à une [alternative à IndieCampers](/) impersonnelle, nous vous donnons les coordonnées GPS exactes des parkings autorisés à Sintra.'
  ],
  true,
  19
),
-- SUBJECT 20: SERRA DA ESTRELA (FR)
(
  gen_random_uuid(),
  'Serra da Estrela : Sommets et Fromages au Portugal',
  'Montez au point culminant du Portugal continental. Un voyage entre sommets enneigés et vallées glaciaires.',
  'Destinations',
  '14 min',
  'https://images.unsplash.com/photo-1541829070764-84a7d30dee63?w=1200',
  'fr',
  'serra-da-estrela-camping-car-montagne',
  ARRAY['montagne', 'fromage', 'neige', 'nature'],
  ARRAY[
    '## Le toit du Portugal',
    'La Serra da Estrela offre des paysages alpins surprenants. En camping-car, la montée vers Torre est impressionnante.',
    '[CTA]',
    '### Spécialité locale',
    'Ne repartez pas sans avoir goûté au "Queijo da Serra", le fromage de brebis crémeux le plus célèbre du pays.',
    '### Service local vs Yescapa',
    'Pour la montagne, vous avez besoin d''un van fiable. Nomadly est l''[alternative à Yescapa](/) qui garantit l''entretien technique rigoureux de chaque véhicule.'
  ],
  true,
  20
);
-- Note: Continuing to add subjects to reach 50...
