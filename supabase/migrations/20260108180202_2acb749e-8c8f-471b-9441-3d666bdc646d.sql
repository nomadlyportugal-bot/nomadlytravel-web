-- =============================================
-- FIX 1: Recreate campervans_public view WITHOUT SECURITY DEFINER
-- This ensures RLS policies are respected
-- =============================================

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
  video_url,
  virtual_tour_url,
  owner_verified,
  created_at,
  latitude,
  longitude
  -- license_plate intentionally excluded for privacy
FROM public.campervans
WHERE is_active = true AND owner_verified = true;

-- Grant access to authenticated and anon users
GRANT SELECT ON public.campervans_public TO authenticated, anon;

-- =============================================
-- FIX 2: Restrict platform_stats to admins only
-- =============================================

-- Revoke public access
REVOKE ALL ON public.platform_stats FROM anon, authenticated;

-- Enable RLS
ALTER TABLE public.platform_stats ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Admins can view platform stats" ON public.platform_stats;
DROP POLICY IF EXISTS "System can insert stats" ON public.platform_stats;

-- Only admins can view platform stats
CREATE POLICY "Admins can view platform stats"
ON public.platform_stats
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Allow system to insert/update stats (via service role)
CREATE POLICY "System can manage stats"
ON public.platform_stats
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- =============================================
-- FIX 3: Protect contract signatures from modification after signing
-- =============================================

-- Create a trigger function to prevent signature modification
CREATE OR REPLACE FUNCTION public.protect_contract_signatures()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- If owner signature was already set, prevent modification
  IF OLD.owner_signature IS NOT NULL AND NEW.owner_signature IS DISTINCT FROM OLD.owner_signature THEN
    RAISE EXCEPTION 'La signature du propriétaire ne peut pas être modifiée une fois apposée';
  END IF;
  
  -- If renter signature was already set, prevent modification
  IF OLD.renter_signature IS NOT NULL AND NEW.renter_signature IS DISTINCT FROM OLD.renter_signature THEN
    RAISE EXCEPTION 'La signature du locataire ne peut pas être modifiée une fois apposée';
  END IF;
  
  -- Prevent changing signed_at dates once set
  IF OLD.owner_signed_at IS NOT NULL AND NEW.owner_signed_at IS DISTINCT FROM OLD.owner_signed_at THEN
    RAISE EXCEPTION 'La date de signature du propriétaire ne peut pas être modifiée';
  END IF;
  
  IF OLD.renter_signed_at IS NOT NULL AND NEW.renter_signed_at IS DISTINCT FROM OLD.renter_signed_at THEN
    RAISE EXCEPTION 'La date de signature du locataire ne peut pas être modifiée';
  END IF;
  
  RETURN NEW;
END;
$$;

-- Drop trigger if exists and create new one
DROP TRIGGER IF EXISTS protect_signatures_trigger ON public.rental_contracts;

CREATE TRIGGER protect_signatures_trigger
BEFORE UPDATE ON public.rental_contracts
FOR EACH ROW
EXECUTE FUNCTION public.protect_contract_signatures();