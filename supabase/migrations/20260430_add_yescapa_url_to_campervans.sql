-- Migration to add external_booking_url to campervans and update public view
-- This allows a temporary redirection to Yescapa for insurance/payment

ALTER TABLE public.campervans ADD COLUMN IF NOT EXISTS external_booking_url TEXT;

-- Update the public view to include the new column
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
    c.external_booking_url,
    p.is_elite_host,
    c.slug,
    c.subscription_status
  FROM public.campervans c
  JOIN public.profiles p ON c.owner_id = p.id
  WHERE c.is_active = true 
    AND c.owner_verified = true
    AND (c.subscription_status = 'active' OR c.subscription_status = 'trialing');

GRANT SELECT ON public.campervans_public TO authenticated, anon;
