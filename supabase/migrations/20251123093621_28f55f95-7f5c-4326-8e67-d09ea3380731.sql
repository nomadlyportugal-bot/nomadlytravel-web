-- Créer l'enum pour les catégories de badges
CREATE TYPE badge_category AS ENUM ('rental', 'community', 'special');

-- Modifier la table user_badges pour ajouter les nouvelles colonnes
ALTER TABLE public.user_badges 
ADD COLUMN badge_name TEXT NOT NULL DEFAULT '',
ADD COLUMN badge_description TEXT,
ADD COLUMN badge_icon TEXT,
ADD COLUMN badge_category badge_category DEFAULT 'special',
ADD COLUMN criteria JSONB;

-- Créer des index pour optimiser les requêtes
CREATE INDEX idx_user_badges_category ON public.user_badges(badge_category);
CREATE INDEX idx_user_badges_type ON public.user_badges(badge_type);

-- Ajouter le champ is_electric aux camping-cars
ALTER TABLE public.campervans 
ADD COLUMN is_electric BOOLEAN DEFAULT FALSE;

-- Créer un index sur is_electric
CREATE INDEX idx_campervans_is_electric ON public.campervans(is_electric);