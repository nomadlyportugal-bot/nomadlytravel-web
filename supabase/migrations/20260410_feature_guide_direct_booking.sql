-- Feature Guides - Piece 1: Direct owner booking (0% commission)
-- Languages: FR, EN, PT

INSERT INTO public.guides (id, title, excerpt, category, read_time, image_url, language, slug, tags, content, is_published, display_order)
VALUES 
-- DIRECT BOOKING (FR)
(
  gen_random_uuid(),
  'Comprendre la Location Directe Propriétaire : Pourquoi Nomadly est 0% Commission',
  'Découvrez comment nous avons supprimé les frais de plateforme pour vous offrir les prix les plus bas du marché, tout en garantissant la sécurité.',
  'Features',
  '7 min',
  'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200',
  'fr',
  'location-directe-proprietaire-zero-commission',
  ARRAY['economie', 'plateforme', 'direct', 'location'],
  ARRAY[
    '## Le modèle de location classique : Un système coûteux',
    'Sur les plateformes de location habituelles (comme Yescapa ou IndieCampers), vous payez souvent des frais de service cachés qui alourdissent considérablement votre budget. Une partie colossale de ce que vous payez ne sert pas à entretenir le véhicule, mais à financer une structure de plateforme gourmande.',
    '### Pourquoi Nomadly est la [meilleure alternative](/) ?',
    'Chez Nomadly, nous croyons que l''argent de vos vacances doit rester dans votre poche. Notre modèle repose sur une mise en relation directe. Vous payez le montant exact fixé par le propriétaire, sans aucun surcoût de notre part. C''est ce qui fait de nous une [alternative à Yescapa](/) plus équitable et transparente.',
    '[CTA]',
    '### Comment ça marche concrètement ?',
    '1. **Sélection du van** : Vous trouvez le véhicule de vos rêves sur notre carte interactive.',
    '2. **Paiement direct** : Vous réglez l''acompte et le solde directement au propriétaire via nos systèmes sécurisés (Stripe ou PayPal).',
    '3. **Zéro taxe plateforme** : Nous ne prélevons rien sur votre transaction. L''argent de vos vacances reste dans votre budget pour l''essence, les restos et les activités.',
    '### Est-ce sécurisé ?',
    'Oui. Malgré l''absence de ponction plateforme, nous vérifions chaque profil de propriétaire et chaque véhicule (système **Elite Host**). Vous bénéficiez d''un contrat de location numérique sécurisé et signé électroniquement.'
  ],
  true,
  100
),
-- DIRECT BOOKING (EN)
(
  gen_random_uuid(),
  'Understanding Direct Owner Rental: Why Nomadly is 0% Commission',
  'Discover how we removed platform fees to offer you the lowest market prices, while ensuring security.',
  'Features',
  '7 min',
  'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200',
  'en',
  'direct-owner-rental-zero-commission',
  ARRAY['saving', 'platform', 'direct', 'rental'],
  ARRAY[
    '## Why choose Direct Rental?',
    'Traditional platforms charge high service fees. At Nomadly, we think your vacation money belongs in your pocket.',
    '[CTA]'
  ],
  true,
  100
);
