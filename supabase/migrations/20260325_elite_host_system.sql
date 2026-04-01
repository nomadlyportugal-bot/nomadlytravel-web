-- ============================================================
-- ELITE HOST BADGE SYSTEM & EVALUATIONS
-- Adds granular ratings, host stats, and automatic status logic
-- ============================================================

-- 1. Extend Profiles with Elite Status
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS is_elite_host BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS is_verified_host BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS host_stats JSONB DEFAULT '{
  "average_rating": 0,
  "response_rate": 100,
  "cancellation_rate": 0,
  "completed_bookings": 0
}'::jsonb;

-- 2. Create Host Evaluations Table (The Questionnaire)
CREATE TABLE IF NOT EXISTS public.host_evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE UNIQUE,
  campervan_id UUID NOT NULL REFERENCES public.campervans(id) ON DELETE CASCADE,
  renter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  host_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Star Ratings (1-5)
  cleanliness_rating INTEGER NOT NULL CHECK (cleanliness_rating BETWEEN 1 AND 5),
  communication_rating INTEGER NOT NULL CHECK (communication_rating BETWEEN 1 AND 5),
  accuracy_rating INTEGER NOT NULL CHECK (accuracy_rating BETWEEN 1 AND 5),
  location_rating INTEGER NOT NULL CHECK (location_rating BETWEEN 1 AND 5),
  check_in_rating INTEGER NOT NULL CHECK (check_in_rating BETWEEN 1 AND 5),
  value_rating INTEGER NOT NULL CHECK (value_rating BETWEEN 1 AND 5),
  
  public_comment TEXT,
  private_note TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_host_evaluations_host_id ON public.host_evaluations(host_id);
CREATE INDEX IF NOT EXISTS idx_host_evaluations_campervan_id ON public.host_evaluations(campervan_id);

-- 3. Enable RLS on host_evaluations
ALTER TABLE public.host_evaluations ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies
DROP POLICY IF EXISTS "Everyone can select host_evaluations" ON public.host_evaluations;
CREATE POLICY "Everyone can select host_evaluations"
ON public.host_evaluations FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Renters can insert own evaluations" ON public.host_evaluations;
CREATE POLICY "Renters can insert own evaluations"
ON public.host_evaluations FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = renter_id);

-- 5. Automatic Recalculation Function
CREATE OR REPLACE FUNCTION public.recalculate_host_stats(target_host_id UUID)
RETURNS VOID AS $$
DECLARE
  v_avg_rating DECIMAL;
  v_comp_bookings INTEGER;
  v_is_verified BOOLEAN;
BEGIN
  -- Get average cleanliness/comm/accuracy/etc combined with base reviews if possible
  -- For now, simplify to host_evaluations average
  SELECT COALESCE(AVG((cleanliness_rating + communication_rating + accuracy_rating + location_rating + check_in_rating + value_rating) / 6.0), 0)
  INTO v_avg_rating
  FROM public.host_evaluations
  WHERE host_id = target_host_id;

  -- Count completed bookings
  SELECT COUNT(*)
  INTO v_comp_bookings
  FROM public.bookings b
  JOIN public.campervans c ON b.campervan_id = c.id
  WHERE c.owner_id = target_host_id AND b.status = 'completed';

  -- Check verification status
  SELECT is_verified_host INTO v_is_verified FROM public.profiles WHERE id = target_host_id;

  -- Update host profile with stats and status
  UPDATE public.profiles
  SET 
    is_elite_host = (v_avg_rating >= 4.8 AND v_comp_bookings >= 5 AND v_is_verified = true),
    host_stats = jsonb_build_object(
      'average_rating', ROUND(v_avg_rating, 2),
      'completed_bookings', v_comp_bookings,
      'is_verified', v_is_verified,
      'updated_at', now()
    )
  WHERE id = target_host_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 6. Trigger to update stats after a new evaluation
CREATE OR REPLACE FUNCTION public.after_host_evaluation_insert()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM public.recalculate_host_stats(NEW.host_id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS trigger_update_host_stats_on_eval ON public.host_evaluations;
CREATE TRIGGER trigger_update_host_stats_on_eval
AFTER INSERT OR UPDATE ON public.host_evaluations
FOR EACH ROW EXECUTE FUNCTION public.after_host_evaluation_insert();

-- 7. Redefine Public View to include is_elite_host
DROP VIEW IF EXISTS public.campervans_public;
CREATE VIEW public.campervans_public WITH (security_invoker = true) AS
  SELECT 
    c.id, c.name, c.brand, c.model, c.year, c.capacity, c.price_per_day, c.location_city, c.location_country,
    c.main_photo_url, c.description, c.is_active, c.is_featured, c.is_electric, c.video_url, c.virtual_tour_url,
    c.owner_verified, c.created_at, c.latitude, c.longitude, c.uses_platform_insurance, c.pass_insurance_cost_to_renter,
    p.is_elite_host
  FROM public.campervans c
  JOIN public.profiles p ON c.owner_id = p.id
  WHERE c.is_active = true 
    AND c.owner_verified = true
    AND (c.subscription_status = 'active' OR c.subscription_status = 'trialing');

-- Enable RLS and Realtime (Security check)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND schemaname = 'public' 
    AND tablename = 'host_evaluations'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.host_evaluations;
  END IF;
END $$;
