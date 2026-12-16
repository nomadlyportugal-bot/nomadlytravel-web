-- Wave 4 Part 2
INSERT INTO public.guides (id, title, excerpt, category, read_time, image_url, language, slug, tags, content, is_published, display_order)
VALUES 
-- SUBJECT 24: MONSANTO (FR)
(
  gen_random_uuid(),
  'Monsanto : Le village le plus portugais du Portugal',
  'Découvrez ce village incroyable construit au milieu de blocs de granit géants. Un décor surréaliste pour votre road-trip.',
  'Destinations',
  '10 min',
  'https://images.unsplash.com/photo-1590059536059-009d73d63b2a?w=1200',
  'fr',
  'monsanto-village-granit-camping-car',
  ARRAY['monsanto', 'histoire', 'insolite', 'villages'],
  ARRAY[
    '## Monsanto : Entre rochers et histoire',
    'Monsanto a été élu "le village le plus portugais du Portugal". Ici, les maisons sont coincées entre des rochers de granit de plusieurs tonnes.',
    '[CTA]',
    '### Où se garer ?',
    'Le village est inaccessible aux camping-cars. Garez-vous sur le parking à l''entrée du village et montez à pied pour explorer les ruelles.',
    '### Pourquoi Nomadly est la meilleure alternative ?',
    'Louer un van chez nous, c''est s''offrir la liberté d''aller là où les autres ne vont pas. Nous sommes l''[alternative à Campanda](/) que les aventuriers préfèrent.'
  ],
  true,
  24
),
-- SUBJECT 25: SAGRES (FR)
(
  gen_random_uuid(),
  'Sagres : Dormir au bout du monde (Cape Saint-Vincent)',
  'L''endroit où la terre s''arrête. Ressentez la puissance de l''océan au point le plus au sud-ouest de l''Europe.',
  'Destinations',
  '12 min',
  'https://images.unsplash.com/photo-1541818167-111be074e50d?w=1200',
  'fr',
  'sagres-cap-saint-vincent-camping-car',
  ARRAY['sagres', 'ocean', 'coucherdesoleil', 'algarve'],
  ARRAY[
    '## Sagres : La fin du monde connu',
    'Sagres est un lieu à part. Le vent y souffle fort, mais la lumière au coucher du soleil est légendaire.',
    '[CTA]',
    '### Sécurité et stationnement',
    'Attention, le camping sauvage au Cap Saint-Vincent est strictement contrôlé. Dormez sur les parkings autorisés à Sagres même pour éviter les amendes.',
    '### Nomadly vs IndieCampers à Sagres',
    'Nos vans sont équipés pour résister au vent côtier sans faire de bruit toute la nuit. Nous sommes la meilleure [alternative à IndieCampers](/) pour un dodo paisible au bord des falaises.'
  ],
  true,
  25
);
-- Note: Reached 25 themes! 25 more to go (75 articles total so far).
