-- Correction de la vue publique pour inclure l'owner_id et les champs de vente
-- Manquant depuis la mise à jour Elite Host

DROP VIEW IF EXISTS public.campervans_public;

CREATE VIEW public.campervans_public WITH (security_invoker = true) AS
  SELECT 
    c.id, 
    c.name, 
    c.brand, 
    c.model, 
    c.year, 
    c.capacity, 
    c.price_per_day, 
    c.location_city, 
    c.location_country,
    c.main_photo_url, 
    c.description, 
    c.is_active, 
    c.is_featured, 
    c.is_electric, 
    c.video_url, 
    c.virtual_tour_url,
    c.owner_verified, 
    c.created_at, 
    c.latitude, 
    c.longitude, 
    c.uses_platform_insurance, 
    c.pass_insurance_cost_to_renter,
    c.owner_id,
    c.is_for_sale,
    c.sale_price,
    c.is_fleet,
    p.is_elite_host
  FROM public.campervans c
  JOIN public.profiles p ON c.owner_id = p.id
  WHERE c.is_active = true 
    AND c.owner_verified = true
    AND (c.subscription_status = 'active' OR c.subscription_status = 'trialing');
