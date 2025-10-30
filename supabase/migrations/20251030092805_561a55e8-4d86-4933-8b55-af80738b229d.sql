-- Create platform statistics table
CREATE TABLE IF NOT EXISTS public.platform_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL UNIQUE,
  total_campervans INTEGER DEFAULT 0,
  total_bookings INTEGER DEFAULT 0,
  total_revenue_paid NUMERIC DEFAULT 0,
  average_price_per_day NUMERIC DEFAULT 0,
  average_occupancy_rate NUMERIC DEFAULT 0,
  average_owner_rating NUMERIC DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.platform_stats ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone can read stats
CREATE POLICY "Stats viewable by everyone"
ON public.platform_stats FOR SELECT
TO authenticated, anon
USING (true);

-- Insert initial data for testing
INSERT INTO public.platform_stats (
  date,
  total_campervans,
  total_bookings,
  total_revenue_paid,
  average_price_per_day,
  average_occupancy_rate,
  average_owner_rating
) VALUES (
  CURRENT_DATE,
  523,
  4287,
  8500000,
  95,
  68,
  4.8
) ON CONFLICT (date) DO NOTHING;

-- Function to update platform stats (can be called daily via cron)
CREATE OR REPLACE FUNCTION public.update_platform_stats()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.platform_stats (
    date,
    total_campervans,
    total_bookings,
    total_revenue_paid,
    average_price_per_day,
    average_occupancy_rate,
    average_owner_rating
  )
  SELECT
    CURRENT_DATE,
    (SELECT COUNT(*) FROM campervans WHERE is_active = true),
    (SELECT COUNT(*) FROM bookings WHERE status = 'completed'),
    (SELECT COALESCE(SUM(total_price), 0) FROM bookings WHERE status = 'completed'),
    (SELECT COALESCE(AVG(price_per_day), 0) FROM campervans WHERE is_active = true),
    65.0, -- Placeholder for occupancy calculation
    (SELECT COALESCE(AVG(rating), 0) FROM reviews)
  ON CONFLICT (date) DO UPDATE SET
    total_campervans = EXCLUDED.total_campervans,
    total_bookings = EXCLUDED.total_bookings,
    total_revenue_paid = EXCLUDED.total_revenue_paid,
    average_price_per_day = EXCLUDED.average_price_per_day,
    average_occupancy_rate = EXCLUDED.average_occupancy_rate,
    average_owner_rating = EXCLUDED.average_owner_rating;
END;
$$;