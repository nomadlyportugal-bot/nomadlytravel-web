-- SEO Content War Machine - Wave 1 (Part 2)
-- Subjects: 4. Driving Tips, 5. Secret Beaches, 6. Wild Camping Laws

INSERT INTO public.guides (id, title, excerpt, category, read_time, image_url, language, slug, tags, content, is_published, display_order)
VALUES 
-- SUBJECT 6: WILD CAMPING LAWS (FR)
(
  gen_random_uuid(),
  'Camping Sauvage au Portugal : Ce qu''il faut savoir en 2026',
  'Le bivouac est-il autorisé ? Quelles sont les amendes ? On vous dit tout sur la nouvelle réglementation pour éviter les mauvaises surprises.',
  'Tips',
  '6 min',
  'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?w=1200',
  'fr',
  'loi-camping-sauvage-portugal-2026',
  ARRAY['loi', 'conseils', 'camping', 'bivouac'],
  ARRAY[
    '## Le retour de la liberté (avec des règles !)',
    'Après une période de flou et de restrictions sévères, la loi portugaise a enfin trouvé un équilibre. Vous pouvez désormais bivouaquer dans votre van pendant 48 heures dans la même municipalité, sauf dans les zones protégées (Réseau Natura 2000).',
    '### Les zones interdites',
    'Attention, sur la **Costa Vicentina**, les contrôles sont fréquents et les amendes peuvent monter jusqu''à 600€. Ne prenez pas le risque ! Utilisez les aires de services dédiées.',
    '[CTA]',
    '### 3 règles d''or pour ne pas se faire réveiller par la police',
    '1. **Arrivez tard, partez tôt.** Moins vous êtes visible, mieux c''est.',
    '2. **Pas de déballage.** Si vous sortez les chaises et la table, ce n''est plus du stationnement, c''est du camping. Et ça, c''est interdit hors des campings officiels.',
    '3. **Laissez l''endroit plus propre que vous ne l''avez trouvé.** C''est la base de la vanlife.'
  ],
  true,
  6
),
-- SUBJECT 6: WILD CAMPING LAWS (PT)
(
  gen_random_uuid(),
  'Canto Selvagem em Portugal: Tudo o que precisa de saber em 2026',
  'O bivouac é permitido? Quais são as multas? Contamos-lhe tudo sobre o novo regulamento.',
  'Tips',
  '6 min',
  'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?w=1200',
  'pt',
  'lei-camping-selvagem-portugal-2026',
  ARRAY['lei', 'dicas', 'camping', 'autocaravana'],
  ARRAY[
    '## O regresso da liberdade (com regras!)',
    'Pode agora pernoitar na sua carrinha por 48 horas no mesmo município, exceto em áreas protegidas.',
    '[CTA]'
  ],
  true,
  6
);
-- Note: Adding more in follow-up migrations
