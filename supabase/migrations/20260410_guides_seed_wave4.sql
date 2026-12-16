-- SEO Content War Machine - Wave 4
-- Subjects: Coast & Nature (Vicentine, Gerês, Benagil)
-- Languages: FR, EN, PT (Summary focus)

INSERT INTO public.guides (id, title, excerpt, category, read_time, image_url, language, slug, tags, content, is_published, display_order)
VALUES 
-- SUBJECT 21: VICENTINE COAST (FR)
(
  gen_random_uuid(),
  'La Côte Vicentine : Le dernier littoral sauvage d''Europe',
  'Parcourez le parc naturel du Sud-Ouest Alentejano. Des falaises abruptes et des plages secrètes loin du tourisme de masse.',
  'Destinations',
  '12 min',
  'https://images.unsplash.com/photo-1540206351-d6465b3ac5c1?w=1200',
  'fr',
  'cote-vicentine-camping-car-sauvage',
  ARRAY['vicentine', 'surf', 'nature', 'falaises'],
  ARRAY[
    '## La Côte Vicentine : L''Algarve des puristes',
    'Ici, pas d''hôtels géants. Juste le vent, l''océan et vous. C''est le terrain de jeu favori de nos locataires Nomadly.',
    '[CTA]',
    '### Spots incontournables',
    '*   **Praia da Amoreira** : Une rivière qui se jette dans la mer.',
    '*   **Zambujeira do Mar** : Un village perché sur la falaise.',
    '### Pourquoi Nomadly est la meilleure alternative ?',
    'Nous connaissons les sentiers de la côte Vicentine comme notre poche. Nous sommes l''[alternative à IndieCampers](/) pour ceux qui veulent du vrai conseil local.'
  ],
  true,
  21
),
-- SUBJECT 22: BENAGIL CAVES (FR)
(
  gen_random_uuid(),
  'Grotte de Benagil en Camping-Car : Conseils et Accès',
  'Comment visiter la célèbre grotte d''Algar des Benagil sans stress. Où se garer et quand s''y rendre.',
  'Destinations',
  '8 min',
  'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=1200',
  'fr',
  'grotte-benagil-camping-car-algarve',
  ARRAY['benagil', 'algarve', 'grotte', 'tourisme'],
  ARRAY[
    '## Benagil : Un chef-d''oeuvre de la nature',
    'La grotte de Benagil est l''image de carte postale du Portugal. Mais attention, l''accès en camping-car peut être très compliqué en été.',
    '[CTA]',
    '### Astuce de pro',
    'Garez-vous tôt le matin sur le parking haut et descendez à pied. Privatisez un kayak pour entrer dans la grotte avant l''arrivée des bateaux de touristes.',
    '### Nomadly : Votre alternative locale à Campanda',
    'Nous vous donnons les horaires de marée et les meilleurs loueurs de kayak partenaires. Nomadly est la seule [alternative à Campanda](/) qui vous accompagne sur le terrain.'
  ],
  true,
  22
),
-- SUBJECT 23: PENEDA-GERÊS (FR)
(
  gen_random_uuid(),
  'Peneda-Gerês : Le seul parc national du Portugal',
  'Cascades, chevaux sauvages et villages schisteux. Un road-trip nature au Nord du pays.',
  'Destinations',
  '15 min',
  'https://images.unsplash.com/photo-1555529731-160bf2bf08ad?w=1200',
  'fr',
  'peneda-geres-camping-car-nature-cascades',
  ARRAY['geres', 'montagne', 'cascades', 'nord'],
  ARRAY[
    '## Gerês : Le poumon vert du Portugal',
    'Au Nord, près de la frontière espagnole, le parc de Peneda-Gerês offre des paysages de granit et d''eau cristalline.',
    '[CTA]',
    '### À faire absolument',
    '*   Se baigner dans les **Tahiti waterfalls** (Cascate do Arado).',
    '*   Chercher les **Garranos**, les chevaux sauvages du parc.',
    '### Nomadly vs Yescapa pour le Nord',
    'Pour affronter les pentes du Gerês, il vous faut un moteur puissant et des freins impeccables. Nomadly est l''[alternative à Yescapa](/) qui ne transige pas sur la sécurité mécanique.'
  ],
  true,
  23
);
