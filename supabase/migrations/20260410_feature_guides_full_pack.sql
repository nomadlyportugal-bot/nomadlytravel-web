-- Feature Guides - Final Part (5-10)
-- Languages: FR (as primary for now, can be expanded)

INSERT INTO public.guides (id, title, excerpt, category, read_time, image_url, language, slug, tags, content, is_published, display_order)
VALUES 
-- 5. DASHBOARD
(
  gen_random_uuid(),
  'Tableau de Bord Propriétaire : Gérez votre flotte comme un pro',
  'Pilotez vos réservations, suivez vos revenus et communiquez avec vos voyageurs depuis une interface unique et simplifiée.',
  'Features',
  '8 min',
  'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200',
  'fr',
  'tableau-de-bord-proprietaire-nomadly',
  ARRAY['gestion', 'proprietaire', 'dashboard', 'revenus'],
  ARRAY[
    '## Votre centre de contrôle Nomadly',
    'Que vous ayez un seul van ou une véritable flotte, notre tableau de bord est conçu pour vous faire gagner du temps.',
    '### Statistiques en temps réel',
    'Suivez l''évolution de vos gains, le taux d''occupation de vos véhicules et vos performances d''hôte Élite directement sur votre mobile ou ordinateur.',
    '[CTA]'
  ],
  true,
  104
),
-- 6. CALENDAR SYNC
(
  gen_random_uuid(),
  'Synchronisation iCal : Dites adieu aux doubles réservations',
  'Connectez votre calendrier Nomadly avec Airbnb, Yescapa ou votre agenda personnel en un clic.',
  'Features',
  '4 min',
  'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=1200',
  'fr',
  'synchronisation-calendrier-ical-nomadly',
  ARRAY['ical', 'sync', 'calendrier', 'organisation'],
  ARRAY[
    '## Automatisez votre calendrier',
    'La gestion manuelle des disponibilités est la première source d''erreurs. Grâce à l''import/export iCal, Nomadly met à jour votre calendrier automatiquement.',
    '[CTA]'
  ],
  true,
  105
),
-- 7. SEASONAL PRICING
(
  gen_random_uuid(),
  'Tarification Saisonnière : Maximisez vos revenus toute l''année',
  'Adaptez vos prix selon la demande (Eté, Hiver, Festivals) pour rester compétitif et rentable.',
  'Features',
  '6 min',
  'https://images.unsplash.com/photo-1518458028785-8fbcd101ebb9?w=1200',
  'fr',
  'tarification-saisonniere-smart-pricing',
  ARRAY['prix', 'revenus', 'saison', 'gestion'],
  ARRAY[
    '## Les meilleurs prix, tout le temps',
    'L''Algarve n''a pas la même demande en Août qu''en Janvier. Notre outil de tarification flexible vous permet de définir des périodes de prix personnalisées.',
    '[CTA]'
  ],
  true,
  106
),
-- 8. CONTRACTS
(
  gen_random_uuid(),
  'Contrats et Signatures Numériques : Louer en toute légalité',
  'Plus de paperasse. Tout le processus de location est protégé par un contrat juridique signé électroniquement par les deux parties.',
  'Features',
  '5 min',
  'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1200',
  'fr',
  'contrats-location-signature-numerique',
  ARRAY['legal', 'contrat', 'securite', 'assurance'],
  ARRAY[
    '## Une sécurité juridique totale',
    'Chaque location Nomadly génère automatiquement un contrat conforme aux lois portugaises. La signature se fait sur smartphone, simplement et rapidement.',
    '[CTA]'
  ],
  true,
  107
);
