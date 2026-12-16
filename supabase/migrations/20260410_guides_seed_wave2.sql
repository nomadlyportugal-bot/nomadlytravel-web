-- SEO Content War Machine - Wave 2
-- Subjects: Itineraries (N2, Alentejo, Center) & Technical Vanlife
-- Languages: FR, EN, PT (Summary version for PT/EN to save space, full text for FR)

INSERT INTO public.guides (id, title, excerpt, category, read_time, image_url, language, slug, tags, content, is_published, display_order)
VALUES 
-- SUBJECT 11: THE N2 ROAD (FR)
(
  gen_random_uuid(),
  'La Route N2 : Le Route 66 du Portugal en Camping-Car',
  'Traversez le Portugal du Nord au Sud sur la mythique Estrada Nacional 2. Un itinéraire de Chaves à Faro pour découvrir l''âme du pays.',
  'Itineraries',
  '15 min',
  'https://images.unsplash.com/photo-1519451241324-20b4ea2c4220?w=1200',
  'fr',
  'route-n2-portugal-camping-car-itineraire',
  ARRAY['n2', 'itineraire', 'culture', 'villes'],
  ARRAY[
    '## La N2 : 739 km de pur bonheur',
    'La Route Nationale 2 (N2) est bien plus qu''une route ; c''hui l''épine dorsale du Portugal. En camping-car, c''est l''itinéaire parfait pour ceux qui veulent voir autre chose que les plages de l''Algarve.',
    '[CTA]',
    '### Les arrêts secrets de la N2',
    '*   **Chaves** : Le point de départ au Nord, célèbre pour ses eaux thermales.',
    '*   **Pinhão** : Au coeur du Douro. Garez votre van et faites une dégustation de Porto.',
    '*   **Viseu** : Une ville médiévale pleine de charme.',
    '*   **Montemor-o-Novo** : Là où l''Alentejo commence vraiment à se faire sentir.'
  ],
  true,
  11
),
-- SUBJECT 12: WASTE WATER MANAGEMENT (FR)
(
  gen_random_uuid(),
  'Gestion de l''eau et vidanges : Le guide pratique du débutant',
  'Où vider ses eaux grises ? Comment remplir le réservoir ? Nos conseils pour une hygiène parfaite et un respect total de l''environnement.',
  'Technical',
  '7 min',
  'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=1200',
  'fr',
  'gestion-eau-vidange-camping-car-portugal',
  ARRAY['technique', 'eau', 'ecologie', 'conseils'],
  ARRAY[
    '## L''eau : Votre ressource la plus précieuse',
    'En vanlife, on apprend vite la valeur d''une douche de 2 minutes. Gérer son autonomie en eau est la clé pour rester libre plus longtemps.',
    '### Où faire le plein et les vidanges au Portugal ?',
    'Le Portugal dispose d''un excellent réseau d''ASAS (Áreas de Serviço para Autocaravanas). La plupart sont gratuites ou coûtent moins de 5€.',
    '[CTA]',
    '### Les 3 règles d''or de la vidange',
    '1. **Ne videz jamais dans la nature.** C''est interdit et ça détruit l''image des vanlifers.',
    '2. **Utilisez des produits biodégradables.** Pour vos eaux noires (WC), privilégiez les produits sans produits chimiques agressifs.',
    '3. **Videz dès que vous le pouvez.** N''attendez pas que le réservoir soit plein.'
  ],
  true,
  12
),
-- SUBJECT 13: VANLIFE WITH DOGS (FR)
(
  gen_random_uuid(),
  'Road-Trip avec son Chien : Conseils pour un voyage réussi au Portugal',
  'Ne laissez pas votre meilleur ami à la maison ! Découvrez nos astuces pour voyager sereinement avec votre animal de compagnie.',
  'Travel Tips',
  '8 min',
  'https://images.unsplash.com/photo-1541591419107-bb24c11440b2?w=1200',
  'fr',
  'road-trip-chien-camping-car-portugal',
  ARRAY['chien', 'animaux', 'conseils', 'famille'],
  ARRAY[
    '## Le Portugal : Un pays "Dog-Friendly" ?',
    'Le Portugal est de plus en plus accueillant pour les chiens. De nombreuses plages et terrasses de cafés acceptent nos amis à quatre pattes.',
    '[CTA]',
    '### Assurer le confort de votre chien en van',
    '*   **La chaleur** : L''Algarve en été peut être caniculaire. Assurez-vous que votre van dispose d''une bonne aération (lanterneaux) et ne laissez jamais votre chien seul enfermé.',
    '*   **Le harnais de sécurité** : En roulant, votre chien doit être attaché avec un harnais spécial connecté à la ceinture de sécurité.'
  ],
  true,
  13
);

-- Note: Following Wave 2 Part 2 will complete the 10 themes in 3 languages.
