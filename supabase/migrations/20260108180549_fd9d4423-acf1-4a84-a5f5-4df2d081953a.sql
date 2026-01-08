-- Update profiles_public view to include first_name and last_name
-- These are needed for displaying user names in posts, messages, reviews, etc.

DROP VIEW IF EXISTS public.profiles_public;

CREATE VIEW public.profiles_public AS
SELECT 
  id,
  username,
  first_name,
  last_name,
  avatar_url,
  bio
  -- Still excluded: email, phone, address, nif, date_of_birth, etc.
FROM public.profiles
WHERE deleted_at IS NULL AND is_suspended = false;

GRANT SELECT ON public.profiles_public TO authenticated, anon;