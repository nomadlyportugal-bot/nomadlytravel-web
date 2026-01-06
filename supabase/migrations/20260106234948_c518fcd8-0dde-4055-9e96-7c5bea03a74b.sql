-- 1. Fix external_blocked_dates RLS - restrict to campervan owners
DROP POLICY IF EXISTS "System can manage external blocked dates" ON public.external_blocked_dates;
CREATE POLICY "Owners can manage external blocked dates"
ON public.external_blocked_dates
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.campervans c 
    WHERE c.id = external_blocked_dates.campervan_id 
    AND c.owner_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.campervans c 
    WHERE c.id = external_blocked_dates.campervan_id 
    AND c.owner_id = auth.uid()
  )
);

-- 2. Fix contact_messages RLS - require authenticated users
DROP POLICY IF EXISTS "Anyone can submit contact messages" ON public.contact_messages;
CREATE POLICY "Authenticated users can submit contact messages"
ON public.contact_messages
FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- Add read policy for admins
DROP POLICY IF EXISTS "Admins can view contact messages" ON public.contact_messages;
CREATE POLICY "Admins can view contact messages"
ON public.contact_messages
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- 3. Fix booking_reminders - make it service role only (edge functions)
DROP POLICY IF EXISTS "Service role can manage reminders" ON public.booking_reminders;
-- No RLS policy needed - managed by service role in edge functions only

-- Enable RLS if not enabled
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.external_blocked_dates ENABLE ROW LEVEL SECURITY;

-- Recreate views with SECURITY INVOKER explicitly (PostgreSQL 15+)
DROP VIEW IF EXISTS public.profiles_public;
CREATE VIEW public.profiles_public 
WITH (security_invoker = true) AS
SELECT 
  id,
  username,
  first_name,
  last_name,
  avatar_url,
  bio,
  created_at
FROM public.profiles
WHERE username IS NOT NULL AND deleted_at IS NULL AND is_suspended = false;

DROP VIEW IF EXISTS public.campervans_public;
CREATE VIEW public.campervans_public 
WITH (security_invoker = true) AS
SELECT 
  id,
  name,
  brand,
  model,
  year,
  price_per_day,
  location_city,
  location_country,
  ROUND(latitude::numeric, 2) as latitude,
  ROUND(longitude::numeric, 2) as longitude,
  capacity,
  main_photo_url,
  is_active,
  created_at,
  is_featured,
  is_electric
FROM public.campervans
WHERE is_active = true AND owner_verified = true;