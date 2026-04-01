-- =============================================
-- Migration: Véhicules vitrine (showcase) - Focus Portugal / Algarve
-- Ajoute is_showcase, recrée la vue, insère 12 véhicules
-- =============================================

-- 1. Ajouter la colonne is_showcase
ALTER TABLE public.campervans 
ADD COLUMN IF NOT EXISTS is_showcase boolean DEFAULT false;

-- 2. Recréer la vue campervans_public avec is_showcase et is_for_sale/sale_price
DROP VIEW IF EXISTS public.campervans_public;

CREATE VIEW public.campervans_public AS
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
  is_showcase,
  is_for_sale,
  sale_price,
  video_url,
  virtual_tour_url,
  owner_verified,
  created_at,
  owner_id,
  ROUND(latitude::numeric, 2) as latitude,
  ROUND(longitude::numeric, 2) as longitude
FROM public.campervans
WHERE is_active = true AND owner_verified = true;

GRANT SELECT ON public.campervans_public TO authenticated, anon;

-- 3. Utiliser un propriétaire existant pour les véhicules vitrine
DO $$
DECLARE
  showcase_owner_id UUID;
BEGIN
  -- Trouver un utilisateur existant avec le rôle owner ou admin
  SELECT user_id INTO showcase_owner_id 
  FROM public.user_roles 
  WHERE role IN ('owner', 'admin') 
  LIMIT 1;

  -- Si aucun owner trouvé, prendre le premier profil existant
  IF showcase_owner_id IS NULL THEN
    SELECT id INTO showcase_owner_id FROM public.profiles LIMIT 1;
  END IF;

  -- Sécurité : si vraiment aucun utilisateur, on arrête
  IF showcase_owner_id IS NULL THEN
    RAISE EXCEPTION 'Aucun utilisateur trouvé pour rattacher les véhicules vitrine';
  END IF;

  RAISE NOTICE 'Véhicules vitrine rattachés à l''utilisateur: %', showcase_owner_id;

  -- 4. Insérer les 12 véhicules vitrine
  -- ==========================================
  -- 🇵🇹 ALGARVE (7 véhicules — cœur SEO)
  -- ==========================================

  INSERT INTO public.campervans (
    name, brand, model, year, capacity, price_per_day, 
    location_city, location_country, description, 
    license_plate, owner_id, is_active, owner_verified, 
    is_showcase, is_featured, is_electric,
    latitude, longitude
  ) VALUES
  (
    'Algarve Explorer',
    'Volkswagen', 'California T6.1 Ocean', 2023, 4, 95,
    'Faro', 'Portugal',
    'Le mythique VW California dans sa version Ocean, parfait pour explorer l''Algarve. Toit relevable, cuisine intégrée avec réchaud et évier, frigo tiroir, couchage confortable pour 4 personnes. Chauffage Webasto, douche extérieure. Partez à la découverte des plages dorées de Faro, Tavira et l''île de Culatra. Location à partir de Faro, à 5 min de l''aéroport.',
    'SHOWCASE-001', showcase_owner_id, true, true,
    true, true, false,
    37.0194, -7.9304
  ),
  (
    'Sunset Algarve',
    'Mercedes', 'Marco Polo 300d', 2022, 4, 119,
    'Lagos', 'Portugal',
    'Le Mercedes Marco Polo redéfinit le luxe en van aménagé pour vos vacances en Algarve. Finitions haut de gamme, toit EASY-UP électrique, cuisine équipée. Idéalement basé à Lagos, explorez la Ponta da Piedade, les grottes de Benagil et les plages secrètes de la côte ouest. Le road-trip parfait entre Lagos et Sagres.',
    'SHOWCASE-002', showcase_owner_id, true, true,
    true, true, false,
    37.1028, -8.6732
  ),
  (
    'Costa Vicentina Spirit',
    'Ford', 'Transit Custom Nugget', 2023, 2, 79,
    'Aljezur', 'Portugal',
    'Compact et parfaitement équipé pour la côte sauvage ! Ce Ford Nugget vous emmène sur les plages préservées de la Costa Vicentina : Arrifana, Monte Clérigo, Amoreira. Toit relevable Westfalia, cuisine intégrée, frigo à compression. Idéal pour les surfeurs et les amoureux de nature. Départ d''Aljezur, au cœur du parc naturel.',
    'SHOWCASE-003', showcase_owner_id, true, true,
    true, false, false,
    37.3176, -8.8018
  ),
  (
    'Benagil Dream',
    'Fiat', 'Ducato Roadcar 640', 2021, 3, 85,
    'Albufeira', 'Portugal',
    'Un fourgon aménagé spacieux, parfait pour les familles en Algarve. Lit permanent à l''arrière, salle d''eau séparée avec douche, cuisine 3 feux. Grand réservoir d''eau (120L), panneau solaire 200W. Basé à Albufeira, à proximité de la célèbre grotte de Benagil, des falaises de Marinha et des parcs aquatiques. Aventure et confort garantis.',
    'SHOWCASE-004', showcase_owner_id, true, true,
    true, false, false,
    37.0890, -8.2500
  ),
  (
    'Ria Formosa Van',
    'Citroën', 'SpaceTourer Campster', 2023, 4, 75,
    'Olhão', 'Portugal',
    'Compact et agile, ce van est idéal pour explorer la Ria Formosa depuis Olhão. Toit relevable, kitchenette amovible, couchage 4 places. Visitez les îles désertes de Culatra et Armona, dégustez les fruits de mer d''Olhão et profitez des sentiers du parc naturel. Gabarit compact pour les ruelles pittoresques de l''Algarve orientale.',
    'SHOWCASE-005', showcase_owner_id, true, true,
    true, false, false,
    37.0277, -7.8412
  ),
  (
    'Sagres Aventura',
    'Renault', 'Trafic SpaceNomad', 2024, 3, 89,
    'Sagres', 'Portugal',
    'Au bout du monde, là où l''Europe se termine ! Ce Renault SpaceNomad flambant neuf vous attend à Sagres pour un road-trip inoubliable. Toit relevable, kitchenette intégrée, auvent latéral. Explorez le cap Saint-Vincent, surfez à Tonel et Beliche, et admirez les couchers de soleil les plus spectaculaires du Portugal.',
    'SHOWCASE-006', showcase_owner_id, true, true,
    true, true, false,
    37.0079, -8.9392
  ),
  (
    'Algarve Family XL',
    'Volkswagen', 'Grand California 600', 2023, 4, 135,
    'Portimão', 'Portugal',
    'Le Grand California : un vrai camping-car dans un format van ! Salle de bain complète avec douche et WC, cuisine équipée, lit pavillon électrique. Parfait pour les familles en Algarve. Basé à Portimão, explorez la Praia da Rocha, le circuit international et les marchés locaux. Conduisez jusqu''à Monchique pour les thermes en montagne.',
    'SHOWCASE-007', showcase_owner_id, true, true,
    true, true, false,
    37.1386, -8.5370
  ),

  -- ==========================================
  -- 🇵🇹 LISBONNE & CENTRE (3 véhicules)
  -- ==========================================

  (
    'Lisboa Surf Van',
    'Volkswagen', 'California T6.1 Beach', 2023, 4, 99,
    'Lisbonne', 'Portugal',
    'Partez de Lisbonne et descendez vers l''Algarve ! Ce California Beach est votre compagnon idéal. Toit relevable, banquette convertible, camping-box incluse. Visitez Sintra, surfez à Ericeira, longez la côte jusqu''à l''Alentejo et terminez sur les plages de l''Algarve. Le road-trip portugais ultime, de la capitale aux falaises dorées du sud.',
    'SHOWCASE-008', showcase_owner_id, true, true,
    true, false, false,
    38.7223, -9.1393
  ),
  (
    'Alentejo Baroudeur',
    'Fiat', 'Ducato Font Vendôme Bel Horizon', 2022, 2, 89,
    'Évora', 'Portugal',
    'Un magnifique fourgon Font Vendôme pour découvrir l''Alentejo, la région la plus authentique du Portugal. Lit transversal électrique, salle d''eau, cuisine avec four. Depuis Évora (UNESCO), explorez les plaines dorées, les villages blancs, les plages désertes de la côte alentejane. Puis continuez vers l''Algarve, à seulement 2h de route.',
    'SHOWCASE-009', showcase_owner_id, true, true,
    true, false, false,
    38.5711, -7.9093
  ),
  (
    'Sintra Explorer',
    'Fiat', 'Ducato Hymercar Ayers Rock', 2023, 2, 95,
    'Cascais', 'Portugal',
    'Basé à Cascais, ce Hymercar compact est parfait pour explorer la côte de Lisbonne et au-delà. Palais de Sintra, Cabo da Roca (le point le plus occidental d''Europe), plages de Guincho. Puis descendez la côte atlantique vers l''Algarve via l''Alentejo. Équipement complet, panneau solaire, douche extérieure.',
    'SHOWCASE-010', showcase_owner_id, true, true,
    true, false, false,
    38.6979, -9.4215
  ),

  -- ==========================================
  -- 🇵🇹 PORTO & NORD (2 véhicules)
  -- ==========================================

  (
    'Porto Douro Van',
    'Ford', 'Transit Custom Nugget Plus', 2022, 4, 89,
    'Porto', 'Portugal',
    'Depuis Porto, explorez la vallée du Douro en van ! Ce Ford Nugget Plus vous offre le confort avec toit relevable, cuisine intégrée et couchage 4 places. Dégustez le Porto à Vila Nova de Gaia, remontez le Douro jusqu''à Pinhão, puis descendez toute la côte portugaise jusqu''en Algarve. Un road-trip Portugal complet !',
    'SHOWCASE-011', showcase_owner_id, true, true,
    true, false, false,
    41.1579, -8.6291
  ),
  (
    'Gerês Nature Van',
    'Citroën', 'Berlingo Campster', 2024, 2, 65,
    'Braga', 'Portugal',
    'Le van le plus compact de notre flotte ! Parfait pour les couples aventuriers avec un petit budget. Explorez le parc national de Peneda-Gerês, la seule forêt tropicale d''Europe, les cascades et villages en pierre. Puis descendez vers le sud : Aveiro, Coimbra, et l''Algarve. Le Portugal authentique à votre rythme.',
    'SHOWCASE-012', showcase_owner_id, true, true,
    true, false, true,
    41.5518, -8.4229
  );

END $$;
