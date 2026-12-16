-- SEO Content War Machine - Wave 1 (Part 1)
-- Subjects: 1. Algarve Guide, 2. Costa Vicentina, 3. Surf & Van Life
-- Languages: FR, EN, PT

INSERT INTO public.guides (id, title, excerpt, category, read_time, image_url, language, slug, tags, content, is_published, display_order)
VALUES 
-- SUBJECT 1: ALGARVE GUIDE (FR)
(
  gen_random_uuid(),
  'Le Guide Ultime de la Location de Camping-Car en Algarve',
  'Découvrez comment explorer le sud du Portugal en toute liberté. Des falaises de Lagos aux secrets de Tavira, tout notre savoir local pour votre road trip.',
  'Destinations',
  '8 min',
  'https://images.unsplash.com/photo-1518115514061-07771765961d?w=1200',
  'fr',
  'guide-ultime-location-camping-car-algarve',
  ARRAY['algarve', 'conseils', 'faro', 'plage'],
  ARRAY[
    '## Pourquoi choisir l''Algarve pour votre premier road trip ?',
    'L''Algarve n''est pas seulement une destination de plage ; c''est une terre de contrastes. En louant un camping-car ici, vous ne louez pas seulement un véhicule, vous achetez la clé d''un paradis caché. Imaginez-vous vous réveiller face aux falaises dorées de Ponta da Piedade sans la foule des hôtels.',
    '[CTA]',
    '### Les étapes incontournables',
    '1. **Faro** : Votre point de départ. Ne fuyez pas l''aéroport tout de suite ! La vieille ville (Vila Adentro) mérite une promenade avant de prendre la route.',
    '2. **Lagos** : Le coeur battant. C''est ici que vous trouverez les formations rocheuses les plus iconiques.',
    '3. **Sagres** : Le bout du monde. L''ambiance y est sauvage, le vent souffle, et les couchers de soleil au phare de São Vicente sont tout simplement mystiques.',
    '### Nos conseils de locaux',
    'Évitez de rester uniquement sur la côte Sud. Poussez votre van vers l''arrière-pays, la **Serra de Monchique**, pour trouver de la fraîcheur et des sources d''eau thermale.'
  ],
  true,
  1
),
-- SUBJECT 1: ALGARVE GUIDE (EN)
(
  gen_random_uuid(),
  'The Ultimate Guide to Campervan Rental in the Algarve',
  'Learn how to explore Southern Portugal with total freedom. From Lagos cliffs to Tavira secrets, our local expertise for your road trip.',
  'Destinations',
  '8 min',
  'https://images.unsplash.com/photo-1518115514061-07771765961d?w=1200',
  'en',
  'ultimate-guide-campervan-rental-algarve',
  ARRAY['algarve', 'tips', 'faro', 'beach'],
  ARRAY[
    '## Why choose the Algarve for your first road trip?',
    'The Algarve is not just a beach destination; it''s a land of contrasts. By renting a campervan here, you''re not just renting a vehicle, you''re buying the key to a hidden paradise. Imagine waking up facing the golden cliffs of Ponta da Piedade without the hotel crowds.',
    '[CTA]',
    '### Must-see stops',
    '1. **Faro**: Your starting point. Don''t rush away from the airport! The old town (Vila Adentro) is worth a stroll before hitting the road.',
    '2. **Lagos**: The beating heart. This is where you''ll find the most iconic rock formations.',
    '3. **Sagres**: The end of the world. The atmosphere is wild, the wind blows, and the sunsets at the São Vicente lighthouse are simply mystical.'
  ],
  true,
  1
),
-- SUBJECT 1: ALGARVE GUIDE (PT)
(
  gen_random_uuid(),
  'O Guia Definitivo para Aluguer de Autocaravanas no Algarve',
  'Saiba como explorar o sul de Portugal com total liberdade. Das falésias de Lagos aos segredos de Tavira, toda a nossa experiência local.',
  'Destinations',
  '8 min',
  'https://images.unsplash.com/photo-1518115514061-07771765961d?w=1200',
  'pt',
  'guia-definitivo-aluguer-autocaravana-algarve',
  ARRAY['algarve', 'dicas', 'faro', 'praia'],
  ARRAY[
    '## Porquê escolher o Algarve para a sua primeira road trip?',
    'O Algarve não é apenas um destino de praia; é uma terra de contrastes. Ao alugar uma autocaravana aqui, não está apenas a alugar um veículo, está a comprar a chave para um paraíso escondido.',
    '[CTA]'
  ],
  true,
  1
),
-- SUBJECT 2: COSTA VICENTINA (FR)
(
  gen_random_uuid(),
  '7 Jours de Road Trip sur la Costa Vicentina : Le Portugal Sauvage',
  'Un itinéraire de rêve pour ceux qui cherchent la nature brute, le surf et les villages authentiques loin du tourisme de masse.',
  'Itineraries',
  '10 min',
  'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=1200',
  'fr',
  '7-jours-road-trip-costa-vicentina',
  ARRAY['vicentina', 'surf', 'nature', 'itineraire'],
  ARRAY[
    '## La Costa Vicentina : La dernière côte sauvage d''Europe',
    'Si vous cherchez des bars à cocktails et des complexes hôteliers, passez votre chemin. La Costa Vicentina est faite pour les amoureux de la liberté, les vans poussiéreux et les feux de camp (dans les zones autorisées bien sûr !).',
    '### Votre itinéraire jour par jour',
    '*   **Jour 1-2 : Aljezur et Arrifana.** Posez votre campement près d''Aljezur. La plage d''Arrifana est un amphithéâtre naturel époustouflant, parfait pour une première session de surf.',
    '[CTA]',
    '*   **Jour 3-4 : Odeceixe.** À la frontière entre l''Alentejo et l''Algarve, cette ville possède l''une des plages les plus uniques au monde, nichée dans le méandre d''une rivière.',
    '*   **Jour 5-7 : Zambujeira do Mar.** Descendez vers le sud pour découvrir des criques où vous serez seul au monde.'
  ],
  true,
  2
);

-- Note: Continuing with more inserts in next waves to ensure quality and avoid truncation.
