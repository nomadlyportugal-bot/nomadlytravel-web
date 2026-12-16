-- INSERT Wave 2 (Part 2)
INSERT INTO public.guides (id, title, excerpt, category, read_time, image_url, language, slug, tags, content, is_published, display_order)
VALUES 
-- SUBJECT 14: ELECTRICAL & SOLAR (FR)
(
  gen_random_uuid(),
  'Électricité et Solaire : Comment être 100% autonome',
  'Comprendre le fonctionnement des batteries et des panneaux solaires pour ne jamais manquer d''énergie au milieu de nulle part.',
  'Technical',
  '12 min',
  'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=1200',
  'fr',
  'electricite-solaire-autonomie-van-portugal',
  ARRAY['technique', 'solaire', 'batterie', 'autonomie'],
  ARRAY[
    '## Le nerf de la guerre : La Batterie auxiliaire',
    'Pour avoir du café le matin et charger son ordinateur le soir, il faut savoir gérer sa batterie. Nos vans sont équipés de systèmes solaires performants.',
    '[CTA]',
    '### Consommez intelligemment',
    '*   **Le soleil est votre ami** : Orientez le van vers le sud pour maximiser la charge.',
    '*   **LED uniquement** : Tous nos éclairages sont basse consommation.',
    '*   **Prises 220V** : N''utilisez le convertisseur que lorsque c''est nécessaire, car il consomme même à vide.'
  ],
  true,
  14
),
-- SUBJECT 15: WILD ALENTEJO (FR)
(
  gen_random_uuid(),
  'Le Bas-Alentejo : L''évasion hors du temps',
  'Oubliez la foule. Plongez dans les étendues sauvages de l''Alentejo, entre chênes-lièges et plages désertes.',
  'Destinations',
  '10 min',
  'https://images.unsplash.com/photo-1544085311-11a028465b03?w=1200',
  'fr',
  'alentejo-sauvage-camping-car-portugal',
  ARRAY['alentejo', 'nature', 'calme', 'itineraire'],
  ARRAY[
    '## Alentejo : La terre du calme',
    'Si l''Algarve est une fête, l''Alentejo est une sieste sous un olivier. C''est la région idéale pour ceux qui cherchent la solitude et l''authenticité.',
    '[CTA]',
    '### À ne pas manquer',
    '*   **Vila Nova de Milfontes** : Le village où la rivière rencontre l''océan.',
    '*   **Mértola** : Une cité musée accrochée à une colline.',
    '*   **Les ciels étoilés** : L''Alentejo possède l''un des ciels les plus purs d''Europe (Alqueva Dark Sky).'
  ],
  true,
  15
);
-- Note: Continuing to reach 50 themes...
