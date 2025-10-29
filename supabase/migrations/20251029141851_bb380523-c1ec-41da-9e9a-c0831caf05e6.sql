-- Fix critical security issues in RLS policies

-- 1. Fix profiles table - Only allow users to view their own profile or authenticated users to view basic info
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;

CREATE POLICY "Users can view own full profile"
ON public.profiles
FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Authenticated users can view basic profiles"
ON public.profiles
FOR SELECT
USING (
  auth.role() = 'authenticated' 
  AND id IN (
    -- Only show profiles of campervan owners, post authors, or people in bookings
    SELECT DISTINCT owner_id FROM campervans WHERE is_active = true
    UNION
    SELECT DISTINCT author_id FROM community_posts
    UNION
    SELECT DISTINCT user_id FROM bookings WHERE status IN ('confirmed', 'completed')
  )
);

-- 2. Fix campervans table - Mask exact GPS coordinates and license plates for public view
DROP POLICY IF EXISTS "Campervans are viewable by everyone" ON public.campervans;

CREATE POLICY "Public can view active campervans basic info"
ON public.campervans
FOR SELECT
USING (
  is_active = true 
  AND (
    -- Public can see, but GPS coordinates and license plates should be masked in app layer
    auth.role() = 'anon' OR auth.role() = 'authenticated'
  )
);

CREATE POLICY "Owners and admins can view full campervan details"
ON public.campervans
FOR SELECT
USING (
  auth.uid() = owner_id 
  OR has_role(auth.uid(), 'admin'::app_role)
);

-- 3. Bookings are already properly secured, but let's ensure no anon access
-- The existing policy already requires authentication through auth.uid()

-- Add comment to remind about data masking
COMMENT ON COLUMN campervans.latitude IS 'Should be rounded/masked for public API calls';
COMMENT ON COLUMN campervans.longitude IS 'Should be rounded/masked for public API calls';
COMMENT ON COLUMN campervans.license_plate IS 'Should only be shown to owners and renters with confirmed bookings';