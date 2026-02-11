
-- Éléments de la quête (Vent, Eau, Pierre, Feu, Étoiles)
CREATE TABLE public.kids_elements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  emoji TEXT NOT NULL,
  description TEXT NOT NULL,
  color TEXT NOT NULL,
  display_order INT NOT NULL,
  missions_required_per_level INT NOT NULL DEFAULT 3
);

-- Profils enfants liés aux parents
CREATE TABLE public.kids_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL,
  name TEXT NOT NULL,
  age INT NOT NULL CHECK (age >= 3 AND age <= 15),
  avatar_emoji TEXT NOT NULL DEFAULT '🧒',
  total_xp INT NOT NULL DEFAULT 0,
  current_element_id UUID REFERENCES public.kids_elements(id),
  current_level INT NOT NULL DEFAULT 1, -- 1=Débutant, 2=Confirmé, 3=Expert
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Missions templates
CREATE TABLE public.kids_missions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  element_id UUID NOT NULL REFERENCES public.kids_elements(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  emoji TEXT NOT NULL DEFAULT '🎯',
  xp_reward INT NOT NULL DEFAULT 10,
  difficulty INT NOT NULL DEFAULT 1, -- 1=facile, 2=moyen, 3=difficile
  is_secret BOOLEAN NOT NULL DEFAULT false,
  min_age INT DEFAULT 5,
  max_age INT DEFAULT 10,
  environment TEXT DEFAULT 'all', -- 'nature', 'route', 'camping', 'all'
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Missions accomplies
CREATE TABLE public.kids_completed_missions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kid_id UUID NOT NULL REFERENCES public.kids_profiles(id) ON DELETE CASCADE,
  mission_id UUID NOT NULL REFERENCES public.kids_missions(id) ON DELETE CASCADE,
  validated_by UUID NOT NULL, -- parent who validated
  photo_url TEXT,
  note TEXT,
  xp_earned INT NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(kid_id, mission_id)
);

-- Badges
CREATE TABLE public.kids_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  emoji TEXT NOT NULL,
  element_id UUID REFERENCES public.kids_elements(id),
  required_missions INT NOT NULL DEFAULT 3,
  badge_type TEXT NOT NULL DEFAULT 'element' -- 'element', 'special', 'secret'
);

-- Badges gagnés
CREATE TABLE public.kids_earned_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kid_id UUID NOT NULL REFERENCES public.kids_profiles(id) ON DELETE CASCADE,
  badge_id UUID NOT NULL REFERENCES public.kids_badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(kid_id, badge_id)
);

-- Mission du jour (assignée par parent ou auto)
CREATE TABLE public.kids_daily_missions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kid_id UUID NOT NULL REFERENCES public.kids_profiles(id) ON DELETE CASCADE,
  mission_id UUID NOT NULL REFERENCES public.kids_missions(id) ON DELETE CASCADE,
  assigned_date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMPTZ,
  UNIQUE(kid_id, assigned_date, mission_id)
);

-- RLS
ALTER TABLE public.kids_elements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kids_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kids_missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kids_completed_missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kids_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kids_earned_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kids_daily_missions ENABLE ROW LEVEL SECURITY;

-- Elements: lecture publique
CREATE POLICY "Elements are readable by everyone" ON public.kids_elements FOR SELECT USING (true);

-- Missions: lecture publique
CREATE POLICY "Missions are readable by everyone" ON public.kids_missions FOR SELECT USING (true);

-- Badges: lecture publique
CREATE POLICY "Badges are readable by everyone" ON public.kids_badges FOR SELECT USING (true);

-- Kids profiles: CRUD par le parent
CREATE POLICY "Parents can view their kids" ON public.kids_profiles FOR SELECT USING (auth.uid() = parent_id);
CREATE POLICY "Parents can create kids" ON public.kids_profiles FOR INSERT WITH CHECK (auth.uid() = parent_id);
CREATE POLICY "Parents can update their kids" ON public.kids_profiles FOR UPDATE USING (auth.uid() = parent_id);
CREATE POLICY "Parents can delete their kids" ON public.kids_profiles FOR DELETE USING (auth.uid() = parent_id);

-- Completed missions: parent du kid
CREATE POLICY "Parents can view completed missions" ON public.kids_completed_missions 
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.kids_profiles WHERE id = kid_id AND parent_id = auth.uid()));
CREATE POLICY "Parents can validate missions" ON public.kids_completed_missions 
  FOR INSERT WITH CHECK (
    auth.uid() = validated_by AND 
    EXISTS (SELECT 1 FROM public.kids_profiles WHERE id = kid_id AND parent_id = auth.uid())
  );
CREATE POLICY "Parents can update completed missions" ON public.kids_completed_missions 
  FOR UPDATE USING (EXISTS (SELECT 1 FROM public.kids_profiles WHERE id = kid_id AND parent_id = auth.uid()));

-- Earned badges
CREATE POLICY "Parents can view earned badges" ON public.kids_earned_badges 
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.kids_profiles WHERE id = kid_id AND parent_id = auth.uid()));
CREATE POLICY "System can award badges" ON public.kids_earned_badges 
  FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.kids_profiles WHERE id = kid_id AND parent_id = auth.uid()));

-- Daily missions
CREATE POLICY "Parents can view daily missions" ON public.kids_daily_missions 
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.kids_profiles WHERE id = kid_id AND parent_id = auth.uid()));
CREATE POLICY "Parents can assign daily missions" ON public.kids_daily_missions 
  FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.kids_profiles WHERE id = kid_id AND parent_id = auth.uid()));
CREATE POLICY "Parents can update daily missions" ON public.kids_daily_missions 
  FOR UPDATE USING (EXISTS (SELECT 1 FROM public.kids_profiles WHERE id = kid_id AND parent_id = auth.uid()));

-- Trigger updated_at
CREATE TRIGGER update_kids_profiles_updated_at
  BEFORE UPDATE ON public.kids_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed elements
INSERT INTO public.kids_elements (name, emoji, description, color, display_order, missions_required_per_level) VALUES
  ('Vent', '🌬️', 'Curiosité et observation. Ouvre tes yeux et tes oreilles sur le monde qui t''entoure.', '#87CEEB', 1, 3),
  ('Eau', '🌊', 'Coopération et souplesse. Apprends à t''adapter et à aider les autres.', '#4682B4', 2, 3),
  ('Pierre', '🪨', 'Fiabilité et responsabilité. Deviens un pilier solide de l''équipe.', '#8B7355', 3, 4),
  ('Feu', '🔥', 'Audace et initiative. Ose découvrir et proposer de nouvelles choses.', '#FF6347', 4, 4),
  ('Étoiles', '⭐', 'Sagesse et mentorat. Partage ton expérience et inspire les autres.', '#FFD700', 5, 5);

-- Seed missions Vent
INSERT INTO public.kids_missions (element_id, title, description, emoji, xp_reward, difficulty, environment) VALUES
  ((SELECT id FROM public.kids_elements WHERE name = 'Vent'), 'L''Observateur', 'Observe et dessine 3 éléments naturels autour de toi', '👀', 10, 1, 'nature'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Vent'), 'L''Écoute du Vent', 'Ferme les yeux 1 minute et liste 5 sons que tu entends', '👂', 10, 1, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Vent'), 'Le Collectionneur', 'Ramasse 5 trésors naturels (feuilles, cailloux, coquillages)', '🍂', 15, 1, 'nature'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Vent'), 'Le Nuagologue', 'Trouve 3 formes dans les nuages et donne-leur un nom', '☁️', 10, 1, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Vent'), 'L''Artiste Nature', 'Crée une œuvre d''art avec des éléments trouvés dans la nature', '🎨', 20, 2, 'nature'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Vent'), 'Le Compteur d''Étoiles', 'Compte le plus d''étoiles possible dans le ciel ce soir', '🌟', 15, 1, 'camping'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Vent'), 'Le Reporter', 'Décris ta journée en 3 dessins comme un journal', '📝', 15, 1, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Vent'), 'Le Photographe Nature', 'Prends 5 photos de choses qui te surprennent', '📸', 10, 1, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Vent'), 'Le Détective', 'Trouve et identifie 3 insectes ou animaux différents', '🔍', 20, 2, 'nature'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Vent'), 'Le Poète du Vent', 'Invente une petite histoire sur le vent', '📖', 15, 2, 'all');

-- Seed missions Eau
INSERT INTO public.kids_missions (element_id, title, description, emoji, xp_reward, difficulty, environment) VALUES
  ((SELECT id FROM public.kids_elements WHERE name = 'Eau'), 'L''Aide-Camp', 'Aide à installer ou ranger le campement', '⛺', 15, 1, 'camping'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Eau'), 'Le Partage', 'Partage ton goûter ou un jeu avec un autre enfant', '🤝', 10, 1, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Eau'), 'Le Cuistot', 'Aide à préparer un repas en camping-car', '👨‍🍳', 20, 2, 'camping'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Eau'), 'Le Navigateur', 'Aide à lire la carte ou donner les directions', '🗺️', 15, 2, 'route'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Eau'), 'Le Jeu d''Équipe', 'Organise un jeu avec ta famille', '🎲', 15, 1, 'camping'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Eau'), 'L''Économe', 'Aide à économiser l''eau pendant une journée', '💧', 20, 2, 'camping'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Eau'), 'Le Musicien', 'Crée un instrument avec des objets trouvés', '🎵', 20, 2, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Eau'), 'Le Conteur', 'Raconte une histoire inventée à ta famille le soir', '📚', 15, 1, 'camping'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Eau'), 'Le Traducteur', 'Apprends 5 mots dans la langue locale', '🗣️', 15, 2, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Eau'), 'Le Sourire', 'Dis bonjour à 3 personnes différentes aujourd''hui', '😊', 10, 1, 'all');

-- Seed missions Pierre
INSERT INTO public.kids_missions (element_id, title, description, emoji, xp_reward, difficulty, environment) VALUES
  ((SELECT id FROM public.kids_elements WHERE name = 'Pierre'), 'Le Gardien', 'Vérifie que tout est bien rangé dans le camping-car', '🏠', 20, 2, 'camping'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Pierre'), 'Le Guide', 'Aide un plus jeune à accomplir une mission', '🧭', 25, 2, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Pierre'), 'Le Responsable', 'Prends soin du matériel pendant toute une journée', '🛡️', 25, 2, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Pierre'), 'Le Constructeur', 'Construis quelque chose avec des éléments naturels', '🏗️', 20, 2, 'nature'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Pierre'), 'Le Cartographe', 'Dessine la carte de l''endroit où tu es', '📍', 25, 3, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Pierre'), 'Le Recycleur', 'Trie les déchets et explique pourquoi c''est important', '♻️', 20, 2, 'camping'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Pierre'), 'Le Veilleur', 'Assure-toi que tout le monde est prêt avant le départ', '⏰', 15, 2, 'camping'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Pierre'), 'L''Organisateur', 'Planifie l''activité de l''après-midi pour la famille', '📋', 25, 3, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Pierre'), 'Le Géologue', 'Trouve et identifie 5 types de roches différentes', '🪨', 20, 2, 'nature'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Pierre'), 'Le Bâtisseur', 'Aide à installer les équipements extérieurs', '🔧', 20, 2, 'camping');

-- Seed missions Feu
INSERT INTO public.kids_missions (element_id, title, description, emoji, xp_reward, difficulty, environment) VALUES
  ((SELECT id FROM public.kids_elements WHERE name = 'Feu'), 'L''Explorateur', 'Essaie une activité que tu n''as jamais faite', '🏔️', 25, 2, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Feu'), 'Le Goûteur', 'Goûte un plat ou aliment local que tu ne connais pas', '🍽️', 20, 2, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Feu'), 'Le Défi', 'Propose un mini-défi amusant à ta famille', '🎯', 20, 2, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Feu'), 'Le Brave', 'Fais quelque chose qui te fait un peu peur (avec un adulte)', '💪', 30, 3, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Feu'), 'L''Inventeur', 'Invente un nouveau jeu et apprends-le aux autres', '💡', 25, 3, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Feu'), 'Le Danseur', 'Apprends une danse traditionnelle locale', '💃', 20, 2, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Feu'), 'Le Sportif', 'Fais 30 minutes d''activité physique en plein air', '🏃', 20, 2, 'nature'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Feu'), 'Le Créatif', 'Fabrique un cadeau fait main pour quelqu''un', '🎁', 25, 2, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Feu'), 'Le Coucher de Soleil', 'Regarde un coucher de soleil en entier sans bouger', '🌅', 15, 1, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Feu'), 'Le Chef d''Expédition', 'Choisis la destination ou l''activité du lendemain', '🧑‍✈️', 25, 3, 'all');

-- Seed missions Étoiles
INSERT INTO public.kids_missions (element_id, title, description, emoji, xp_reward, difficulty, environment) VALUES
  ((SELECT id FROM public.kids_elements WHERE name = 'Étoiles'), 'Le Mentor', 'Aide un débutant à compléter 3 missions', '🌟', 30, 3, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Étoiles'), 'Le Créateur de Quête', 'Invente une mission pour un autre P''tit Nomade', '✨', 35, 3, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Étoiles'), 'Le Journal de Bord', 'Écris ou dessine ton plus beau souvenir de voyage', '📔', 25, 2, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Étoiles'), 'Le Sage', 'Donne 3 conseils à un voyageur débutant', '🦉', 30, 3, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Étoiles'), 'Le Maître des Éléments', 'Complète au moins 2 missions de chaque élément', '🏆', 50, 3, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Étoiles'), 'Le Photographe Pro', 'Crée un album photo de tes 10 meilleurs moments', '📷', 30, 2, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Étoiles'), 'L''Ambassadeur', 'Présente ta aventure à d''autres enfants', '🎤', 35, 3, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Étoiles'), 'Le Gardien de la Nature', 'Fais une action éco-responsable et explique pourquoi', '🌍', 30, 2, 'nature'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Étoiles'), 'Le Rêveur', 'Écris une lettre à toi-même pour dans 1 an', '✉️', 25, 2, 'all'),
  ((SELECT id FROM public.kids_elements WHERE name = 'Étoiles'), 'Le Diplômé', 'Crée un diplôme de P''tit Nomade pour un ami', '🎓', 35, 3, 'all');

-- Seed badges
INSERT INTO public.kids_badges (name, description, emoji, element_id, required_missions, badge_type) VALUES
  ('Apprenti du Vent', 'Tu as complété tes premières missions d''observation', '🌬️', (SELECT id FROM public.kids_elements WHERE name = 'Vent'), 3, 'element'),
  ('Maître du Vent', 'Tu maîtrises l''art de l''observation', '🌪️', (SELECT id FROM public.kids_elements WHERE name = 'Vent'), 7, 'element'),
  ('Apprenti de l''Eau', 'Tu sais coopérer et aider les autres', '💧', (SELECT id FROM public.kids_elements WHERE name = 'Eau'), 3, 'element'),
  ('Maître de l''Eau', 'Tu es un vrai coéquipier', '🌊', (SELECT id FROM public.kids_elements WHERE name = 'Eau'), 7, 'element'),
  ('Apprenti de Pierre', 'Tu es devenu fiable et responsable', '🪨', (SELECT id FROM public.kids_elements WHERE name = 'Pierre'), 3, 'element'),
  ('Maître de Pierre', 'On peut toujours compter sur toi', '⛰️', (SELECT id FROM public.kids_elements WHERE name = 'Pierre'), 7, 'element'),
  ('Apprenti du Feu', 'Tu oses découvrir de nouvelles choses', '🔥', (SELECT id FROM public.kids_elements WHERE name = 'Feu'), 3, 'element'),
  ('Maître du Feu', 'Tu es un vrai aventurier courageux', '🌋', (SELECT id FROM public.kids_elements WHERE name = 'Feu'), 7, 'element'),
  ('Apprenti des Étoiles', 'Tu partages ta sagesse', '⭐', (SELECT id FROM public.kids_elements WHERE name = 'Étoiles'), 3, 'element'),
  ('Maître des Étoiles', 'Tu es un P''tit Nomade Légendaire', '🌌', (SELECT id FROM public.kids_elements WHERE name = 'Étoiles'), 7, 'element'),
  ('Premier Pas', 'Tu as complété ta première mission !', '👣', NULL, 1, 'special'),
  ('Explorateur 10', 'Tu as complété 10 missions au total', '🗺️', NULL, 10, 'special'),
  ('Super Nomade', 'Tu as complété 25 missions au total', '🦸', NULL, 25, 'special'),
  ('Mission Secrète', 'Tu as découvert une mission cachée', '🔮', NULL, 1, 'secret');
