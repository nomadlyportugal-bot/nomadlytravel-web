-- ============================================================
-- PER-VEHICLE SUBSCRIPTION SYSTEM
-- Adds subscription tracking to campervans and updates the public view
-- ============================================================

-- 1. Ensure insurance columns exist (safety for dependency on previous migrations)
ALTER TABLE public.campervans 
ADD COLUMN IF NOT EXISTS uses_platform_insurance BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS pass_insurance_cost_to_renter BOOLEAN DEFAULT false;

-- 2. Add subscription fields specifically to single vehicles
ALTER TABLE public.campervans 
ADD COLUMN IF NOT EXISTS subscription_status TEXT DEFAULT 'inactive',
ADD COLUMN IF NOT EXISTS stripe_subscription_id TEXT,
ADD COLUMN IF NOT EXISTS trial_ends_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS subscription_ends_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS revenuecat_entitlement_id TEXT;

-- 3. Set existing active campervans to 'active' subscription to preserve their visibility
UPDATE public.campervans 
SET subscription_status = 'active' 
WHERE is_active = true AND (subscription_status IS NULL OR subscription_status = 'inactive');

-- 4. Recreate public view to enforce subscription requirements
-- We drop and recreate to handle column changes and ensure security_invoker is set
DROP VIEW IF EXISTS public.campervans_public;
CREATE VIEW public.campervans_public WITH (security_invoker = true) AS
  SELECT id, name, brand, model, year, capacity, price_per_day, location_city, location_country,
         main_photo_url, description, is_active, is_featured, is_electric, video_url, virtual_tour_url,
         owner_verified, created_at, latitude, longitude, uses_platform_insurance, pass_insurance_cost_to_renter
  FROM public.campervans
  WHERE is_active = true 
    AND owner_verified = true
    AND (subscription_status = 'active' OR subscription_status = 'trialing');

-- Optional: Index for filtering by subscription status
CREATE INDEX IF NOT EXISTS idx_campervans_subscription_status ON public.campervans (subscription_status);
