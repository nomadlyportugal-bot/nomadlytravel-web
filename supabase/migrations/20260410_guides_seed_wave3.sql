-- SEO Content War Machine - Wave 3
-- Subjects: Major Destinations (Peniche, Douro, Sintra, Nazaré, etc.)
-- Languages: FR, EN, PT (Multilang support)

INSERT INTO public.guides (id, title, excerpt, category, read_time, image_url, language, slug, tags, content, is_published, display_order)
VALUES 
-- SUBJECT 16: PENICHE (FR)
(
  gen_random_uuid(),
  'Peniche en Camping-Car : Le guide ultime du surfeur',
  'Découvrez les meilleurs spots de surf et aires de stationnement à Peniche, la capitale de la vague au Portugal.',
  'Destinations',
  '12 min',
  'https://images.unsplash.com/photo-1531736275454-adc48d079ce9?w=1200',
  'fr',
  'peniche-surf-camping-car-portugal',
  ARRAY['surf', 'peniche', 'ocean', 'parking'],
  ARRAY[
    '## Peniche : Là où la terre finit et l''océan commence',
    'Peniche est une presqu''île unique. Pour les vanlifers, c''est un paradis car on y trouve toujours un côté abrité du vent. C''est le meilleur spot pour la location de camping-car au Portugal.',
    '[CTA]',
    '### Les meilleurs spots de dodo',
    '*   **Le parking de Supertubos** : Idéal pour voir les pros au réveil.',
    '*   **Baleal** : Pour une ambiance plus relax et des bars de plage.',
    '### Pourquoi choisir Nomadly plutôt qu''une alternative comme Yescapa ?',
    'Chez Nomadly, nous connaissons chaque recoin de Peniche. Nous sommes la meilleure [alternative à Yescapa](/) pour ceux qui veulent un service local et personnalisé.'
  ],
  true,
  16
),
-- SUBJECT 17: DOURO VALLEY (FR)
(
  gen_random_uuid(),
  'La Vallée du Douro en Van : Entre vignes et fleuve',
  'Un itinéraire sinueux au coeur de la plus ancienne région viticole au monde. Conseils de conduite et points de vue époustouflants.',
  'Destinations',
  '15 min',
  'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=1200',
  'fr',
  'vallee-douro-camping-car-itineraire',
  ARRAY['vignes', 'douro', 'gastronomie', 'paysages'],
  ARRAY[
    '## Le Douro : Un paysage classé à l''UNESCO',
    'Conduire un camping-car dans le Douro demande de la patience (les routes sont étroites) mais la récompense est immense. Les terrasses de vignes plongeant dans le fleuve sont un spectacle permanent.',
    '[CTA]',
    '### Nos Quintas préférées pour stationner',
    'De nombreuses exploitations viticoles acceptent les camping-cars pour une nuit en échange de l''achat de quelques bouteilles.',
    '### Nomadly : La meilleure alternative pour explorer le Nord',
    'Si vous cherchez une [alternative à IndieCampers](/) pour un départ de Porto, Nomadly vous offre des vans mieux équipés pour la montagne.'
  ],
  true,
  17
),
-- SUBJECT 18: NAZARÉ (FR)
(
  gen_random_uuid(),
  'Nazaré : Face aux vagues géantes en camping-car',
  'Vivez l''adrénaline de Nazaré. Où se garer pour voir le phare et les montagnes d''eau sans être bloqué par la foule.',
  'Destinations',
  '9 min',
  'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=1200',
  'fr',
  'nazare-vagues-geantes-camping-car',
  ARRAY['nazare', 'vagues', 'spectacle', 'hiver'],
  ARRAY[
    '## Nazaré : Le défi de l''Atlantique',
    'Nazaré est célèbre pour ses records du monde du surf. En hiver, les vagues peuvent atteindre 30 mètres de haut.',
    '[CTA]',
    '### Conseils pour stationner',
    'Ne tentez pas de descendre vers le phare en van pendant les jours de grosse houle, c''est le chaos. Garez-vous sur les hauteurs (Sítio) et marchez.',
    '### Pourquoi nous sommes la meilleure alternative au Portugal ?',
    'Contrairement à d''autres plateformes comme Campanda, nous vous assistons en temps réel si vous vous retrouvez coincé dans une ruelle de Nazaré. Nous sommes la vraie [alternative à Campanda](/) de proximité.'
  ],
  true,
  18
);

-- Note: Wave 3 continued in next parts to avoid file size limits.
