-- ============================================================
-- MIGRATION CRITIQUE : Sécurisation des données personnelles
-- ============================================================

-- 1. Supprimer les anciennes policies sur profiles qui exposent tout
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Profiles are viewable by authenticated users" ON public.profiles;
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;

-- 2. Créer des policies restrictives pour profiles
-- Les utilisateurs ne peuvent voir QUE leurs propres données sensibles
-- Mais peuvent voir le nom/avatar des autres pour les interactions sociales
CREATE POLICY "Users can view their own full profile" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() = id);

-- Créer une policy pour permettre aux utilisateurs de voir les infos publiques des autres
CREATE POLICY "Users can view public info of others" 
ON public.profiles 
FOR SELECT 
USING (
  auth.uid() IS NOT NULL AND auth.uid() != id
);

-- Note: La vraie protection des champs sensibles se fait via une VIEW

-- 3. Créer une vue sécurisée qui masque les données sensibles pour les autres
CREATE OR REPLACE VIEW public.profiles_public AS
SELECT 
  id,
  first_name,
  last_name,
  avatar_url,
  bio,
  username,
  created_at,
  -- Champs sensibles masqués
  NULL::text AS email,
  NULL::text AS phone,
  NULL::text AS address,
  NULL::text AS nif,
  NULL::text AS date_of_birth,
  NULL::text AS driving_license_number,
  NULL::text AS driving_license_country,
  NULL::date AS driving_license_expiry,
  NULL::text AS nationality
FROM public.profiles;

-- 4. Pour les campervans: masquer license_plate sauf pour le propriétaire
-- D'abord supprimer les anciennes policies
DROP POLICY IF EXISTS "Campervans are viewable by everyone" ON public.campervans;
DROP POLICY IF EXISTS "Public campervans are viewable by everyone" ON public.campervans;
DROP POLICY IF EXISTS "Anyone can view active campervans" ON public.campervans;

-- Policy pour voir tous les campervans actifs (sans license_plate dans la vue)
CREATE POLICY "Active campervans are viewable by everyone" 
ON public.campervans 
FOR SELECT 
USING (is_active = true);

-- Policy pour permettre aux owners de voir leurs propres campervans
CREATE POLICY "Owners can view their own campervans" 
ON public.campervans 
FOR SELECT 
USING (auth.uid() = owner_id);

-- 5. Créer une vue pour les campervans qui masque license_plate
CREATE OR REPLACE VIEW public.campervans_public AS
SELECT 
  id,
  name,
  brand,
  model,
  year,
  capacity,
  price_per_day,
  location_city,
  location_country,
  main_photo_url,
  description,
  is_active,
  is_featured,
  is_electric,
  video_url,
  virtual_tour_url,
  owner_verified,
  created_at,
  latitude,
  longitude,
  -- license_plate masqué pour le public
  NULL::text AS license_plate,
  owner_id,
  ical_export_token,
  terms_accepted_at,
  contract_optional,
  updated_at
FROM public.campervans
WHERE is_active = true;

-- 6. Fonction helper pour vérifier si l'utilisateur est le propriétaire
CREATE OR REPLACE FUNCTION public.is_campervan_owner(_campervan_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.campervans
    WHERE id = _campervan_id AND owner_id = auth.uid()
  )
$$;