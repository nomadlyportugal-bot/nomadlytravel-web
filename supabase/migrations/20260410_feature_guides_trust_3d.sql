-- Feature Guides - Piece 3 & 4: Elite Host & 3D Tours
-- Languages: FR, EN, PT

INSERT INTO public.guides (id, title, excerpt, category, read_time, image_url, language, slug, tags, content, is_published, display_order)
VALUES 
-- ELITE HOST (FR)
(
  gen_random_uuid(),
  'Hôte Élite Nomadly : Le label de confiance pour votre location',
  'Comment nous sélectionnons les meilleurs loueurs du Portugal pour vous garantir une expérience sans stress et sans surprises.',
  'Features',
  '4 min',
  'https://images.unsplash.com/photo-1521791136364-79b17ad11226?w=1200',
  'fr',
  'elite-host-label-confiance-nomadly',
  ARRAY['confiance', 'elite', 'securite', 'qualité'],
  ARRAY[
    '## Voyager l''esprit tranquille',
    'La confiance est le pilier de Nomadly. Avec le badge **Hôte Élite**, nous mettons en avant les propriétaires qui ont prouvé leur sérieux par des années de pratique et des centaines d''avis positifs.',
    '### Quels sont les critères de sélection ?',
    '*   **Réactivité** : Réponse aux demandes en moins d''une heure.',
    '*   **Propreté Royale** : Note moyenne de propreté supérieure à 4.8/5.',
    '*   **Fiabilité** : Moins de 1% d''annulations injustifiées.',
    '[CTA]',
    '### Pourquoi choisir un Hôte Élite ?',
    'En choisissant un van avec ce badge, vous avez la certitude de louer un véhicule entretenu mécaniquement par des professionnels et de bénéficier d''un accueil chaleureux et détaillé lors de la remise des clés.'
  ],
  true,
  102
),
-- 3D VIRTUAL TOURS (FR)
(
  gen_random_uuid(),
  'Visite Virtuelle 3D : Visitez votre prochain camping-car depuis votre canapé',
  'Grâce à notre technologie de scan 3D, inspectez chaque recoin du van avant même de le réserver. Pas de mauvaises surprises à l''arrivée.',
  'Features',
  '3 min',
  'https://images.unsplash.com/photo-1626014303757-6bc9035fd77b?w=1200',
  'fr',
  'visite-virtuelle-3d-camping-car-portugal',
  ARRAY['3d', 'technologie', 'immersion', 'visite'],
  ARRAY[
    '## L''immersion totale avec Nomadly',
    'Une photo peut parfois être trompeuse. Une visite virtuelle 3D ne l''est jamais. Nomadly est la seule plateforme au Portugal à proposer des scans complets des intérieurs de ses meilleurs vans.',
    '### Comment ça marche ?',
    'Utilisez votre souris ou votre smartphone pour vous déplacer à l''intérieur du véhicule. Vérifiez la hauteur sous plafond, la taille du lit ou l''espace en cuisine comme si vous y étiez.',
    '[CTA]',
    '### Les avantages de la 3D',
    '1. **Transparence totale** : Ce que vous voyez est exactement ce que vous louez.',
    '2. **Gain de temps** : Validez l''aménagement du van sans avoir à demander des dizaines de photos supplémentaires.',
    '3. **Planification facilitée** : Visualisez où vous rangerez vos bagages et vos provisions.'
  ],
  true,
  103
);
