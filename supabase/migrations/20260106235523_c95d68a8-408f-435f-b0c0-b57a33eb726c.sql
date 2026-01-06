-- Drop and recreate campervans_public view WITHOUT security_invoker
-- This is safe because the view itself filters only public data
DROP VIEW IF EXISTS campervans_public;

CREATE VIEW campervans_public AS
SELECT 
  id,
  name,
  brand,
  model,
  year,
  price_per_day,
  location_city,
  location_country,
  ROUND(latitude::numeric, 2) AS latitude,
  ROUND(longitude::numeric, 2) AS longitude,
  capacity,
  main_photo_url,
  is_active,
  created_at,
  is_featured,
  is_electric
FROM campervans
WHERE is_active = true AND owner_verified = true;

-- Grant SELECT on the view to anon and authenticated users
GRANT SELECT ON campervans_public TO anon, authenticated;