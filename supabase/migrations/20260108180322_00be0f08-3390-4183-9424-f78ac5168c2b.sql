-- =============================================
-- FIX 1: Restrict profiles_public view to essential public info only
-- =============================================

DROP VIEW IF EXISTS public.profiles_public;

CREATE VIEW public.profiles_public AS
SELECT 
  id,
  username,
  avatar_url,
  bio
  -- Removed: first_name, last_name, email, phone, address, etc.
FROM public.profiles
WHERE deleted_at IS NULL AND is_suspended = false;

GRANT SELECT ON public.profiles_public TO authenticated, anon;

-- =============================================
-- FIX 2: Prevent double-booking with a constraint and trigger
-- =============================================

-- Create function to check for overlapping bookings
CREATE OR REPLACE FUNCTION public.check_booking_overlap()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Check for overlapping confirmed/pending bookings
  IF EXISTS (
    SELECT 1 FROM public.bookings
    WHERE campervan_id = NEW.campervan_id
      AND id != COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
      AND status IN ('pending', 'confirmed', 'in_progress')
      AND daterange(start_date, end_date, '[]') && daterange(NEW.start_date, NEW.end_date, '[]')
  ) THEN
    RAISE EXCEPTION 'Ces dates chevauchent une réservation existante';
  END IF;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS prevent_booking_overlap ON public.bookings;

CREATE TRIGGER prevent_booking_overlap
BEFORE INSERT OR UPDATE ON public.bookings
FOR EACH ROW
WHEN (NEW.status IN ('pending', 'confirmed', 'in_progress'))
EXECUTE FUNCTION public.check_booking_overlap();

-- =============================================
-- FIX 3: Validate reviews are only for completed bookings by the renter
-- =============================================

CREATE OR REPLACE FUNCTION public.validate_review()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_booking RECORD;
BEGIN
  -- Get the booking details
  SELECT * INTO v_booking
  FROM public.bookings
  WHERE id = NEW.booking_id;
  
  -- Check booking exists
  IF v_booking IS NULL THEN
    RAISE EXCEPTION 'Réservation introuvable';
  END IF;
  
  -- Check the reviewer is the renter
  IF v_booking.user_id != NEW.reviewer_id THEN
    RAISE EXCEPTION 'Seul le locataire peut laisser un avis';
  END IF;
  
  -- Check booking is completed
  IF v_booking.status != 'completed' THEN
    RAISE EXCEPTION 'La réservation doit être terminée pour laisser un avis';
  END IF;
  
  -- Ensure campervan_id matches
  NEW.campervan_id := v_booking.campervan_id;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS validate_review_trigger ON public.reviews;

CREATE TRIGGER validate_review_trigger
BEFORE INSERT ON public.reviews
FOR EACH ROW
EXECUTE FUNCTION public.validate_review();

-- =============================================
-- FIX 4: Protect check-in/out dates after creation
-- =============================================

CREATE OR REPLACE FUNCTION public.protect_checkin_dates()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Prevent changing check_in_date once set
  IF OLD.check_in_date IS NOT NULL AND NEW.check_in_date IS DISTINCT FROM OLD.check_in_date THEN
    RAISE EXCEPTION 'La date de check-in ne peut pas être modifiée';
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.protect_checkout_dates()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Prevent changing check_out_date once set
  IF OLD.check_out_date IS NOT NULL AND NEW.check_out_date IS DISTINCT FROM OLD.check_out_date THEN
    RAISE EXCEPTION 'La date de check-out ne peut pas être modifiée';
  END IF;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_checkin_dates_trigger ON public.check_ins;
DROP TRIGGER IF EXISTS protect_checkout_dates_trigger ON public.check_outs;

CREATE TRIGGER protect_checkin_dates_trigger
BEFORE UPDATE ON public.check_ins
FOR EACH ROW
EXECUTE FUNCTION public.protect_checkin_dates();

CREATE TRIGGER protect_checkout_dates_trigger
BEFORE UPDATE ON public.check_outs
FOR EACH ROW
EXECUTE FUNCTION public.protect_checkout_dates();

-- =============================================
-- FIX 5: Ensure only one Stripe account per owner
-- =============================================

-- Add unique constraint if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'owner_stripe_accounts_owner_id_key'
  ) THEN
    ALTER TABLE public.owner_stripe_accounts
    ADD CONSTRAINT owner_stripe_accounts_owner_id_key UNIQUE (owner_id);
  END IF;
END $$;

-- =============================================
-- FIX 6: Move extensions to dedicated schema (if possible)
-- Note: This requires superuser privileges, so we document it
-- =============================================

-- Create extensions schema if not exists
CREATE SCHEMA IF NOT EXISTS extensions;

-- Note: Moving existing extensions requires superuser and may break things
-- This is documented for manual review

-- =============================================
-- FIX 7: Password protection - this needs to be done via Supabase dashboard
-- We document it here for awareness
-- =============================================

-- Password protection must be enabled in Supabase Auth settings:
-- Dashboard > Authentication > Providers > Email > Enable "Leaked Password Protection"

-- =============================================
-- FIX 8: Obfuscate precise GPS coordinates for public view
-- Round to ~1km precision for privacy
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
  -- Round coordinates to ~1km precision (2 decimal places)
  ROUND(latitude::numeric, 2) as latitude,
  ROUND(longitude::numeric, 2) as longitude
FROM public.campervans
WHERE is_active = true AND owner_verified = true;

GRANT SELECT ON public.campervans_public TO authenticated, anon;