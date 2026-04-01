-- ============================================================
-- ADVANCED SECURITY FIXES
-- 1. Fix "Function Search Path Mutable" warnings
-- 2. Add explicit policies to tables missing them to clear "RLS Enabled No Policy" warnings
-- ============================================================

-- ============================================================
-- 1. SET search_path = '' for flagged functions
-- ============================================================

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER 
SET search_path = ''
AS $$
BEGIN
  -- We use current_setting to dynamically get schema if needed, but for simple assignments it's safe
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION public.generate_invoice_number()
RETURNS TEXT 
SET search_path = ''
AS $$
DECLARE
  current_year TEXT;
  next_number INTEGER;
  invoice_number TEXT;
BEGIN
  current_year := TO_CHAR(NOW(), 'YYYY');
  SELECT COALESCE(MAX(
    CAST(SPLIT_PART(public.invoices.invoice_number, '-', 3) AS INTEGER)
  ), 0) + 1
  INTO next_number
  FROM public.invoices
  WHERE public.invoices.invoice_number LIKE 'NOMADLY-' || current_year || '-%';
  invoice_number := 'NOMADLY-' || current_year || '-' || LPAD(next_number::TEXT, 5, '0');
  RETURN invoice_number;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION public.get_campervan_price(p_campervan_id UUID, p_date DATE)
RETURNS NUMERIC 
SET search_path = ''
AS $$
DECLARE
  v_period_price NUMERIC;
  v_base_price NUMERIC;
BEGIN
  SELECT public.campervan_pricing_periods.price_per_day INTO v_period_price
  FROM public.campervan_pricing_periods
  WHERE public.campervan_pricing_periods.campervan_id = p_campervan_id
    AND p_date BETWEEN public.campervan_pricing_periods.start_date AND public.campervan_pricing_periods.end_date
  LIMIT 1;
  IF v_period_price IS NOT NULL THEN
    RETURN v_period_price;
  END IF;
  SELECT public.campervans.price_per_day INTO v_base_price
  FROM public.campervans
  WHERE public.campervans.id = p_campervan_id;
  RETURN v_base_price;
END;
$$ LANGUAGE plpgsql STABLE;

CREATE OR REPLACE FUNCTION public.check_booking_overlap()
RETURNS TRIGGER 
SET search_path = ''
AS $$
BEGIN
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
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION public.update_conversation_timestamp()
RETURNS TRIGGER 
SET search_path = ''
AS $$
BEGIN
  UPDATE public.conversations
  SET last_message_at = NEW.created_at,
      updated_at = NEW.created_at
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION public.limit_featured_campervans()
RETURNS TRIGGER 
SET search_path = ''
AS $$
BEGIN
  IF NEW.is_featured = TRUE THEN
    IF (SELECT COUNT(*) FROM public.campervans WHERE is_featured = TRUE AND id != NEW.id) >= 6 THEN
      RAISE EXCEPTION 'Maximum 6 camping-cars peuvent être mis en avant simultanément';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION public.ensure_single_default_template()
RETURNS TRIGGER 
SET search_path = ''
AS $$
BEGIN
  IF NEW.is_default = true THEN
    UPDATE public.owner_contract_templates
    SET is_default = false
    WHERE owner_id = NEW.owner_id AND id != NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION public.update_platform_stats()
RETURNS VOID 
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.platform_stats (
    date, total_campervans, total_bookings, total_revenue_paid,
    average_price_per_day, average_occupancy_rate, average_owner_rating
  )
  SELECT
    CURRENT_DATE,
    (SELECT COUNT(*) FROM public.campervans WHERE is_active = true),
    (SELECT COUNT(*) FROM public.bookings WHERE status = 'completed'),
    (SELECT COALESCE(SUM(total_price), 0) FROM public.bookings WHERE status = 'completed'),
    (SELECT COALESCE(AVG(price_per_day), 0) FROM public.campervans WHERE is_active = true),
    65.0,
    (SELECT COALESCE(AVG(rating), 0) FROM public.reviews)
  ON CONFLICT (date) DO UPDATE SET
    total_campervans = EXCLUDED.total_campervans,
    total_bookings = EXCLUDED.total_bookings,
    total_revenue_paid = EXCLUDED.total_revenue_paid,
    average_price_per_day = EXCLUDED.average_price_per_day,
    average_occupancy_rate = EXCLUDED.average_occupancy_rate,
    average_owner_rating = EXCLUDED.average_owner_rating;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- 2. ADD MISSING POLICIES TO CLEAR WARNINGS
-- ============================================================

-- Add a baseline "Admin Only" fallback policy to any table that has RLS enabled but NO policies defined.
-- This safely clears the warning while maintaining strict deny-by-default behavior for normal users.
DO $$ 
DECLARE 
    tbl TEXT;
    policy_name TEXT;
BEGIN
    FOR tbl IN (
        SELECT t.tablename
        FROM pg_tables t
        WHERE t.schemaname = 'public'
          AND t.rowsecurity = true
          AND NOT EXISTS (
              SELECT 1 
              FROM pg_policies p 
              WHERE p.schemaname = 'public' 
                AND p.tablename = t.tablename
          )
    ) 
    LOOP
        policy_name := 'Admin fallback policy for ' || tbl;
        
        -- Creating an explicit policy that relies on an admin check (or false if user_roles doesn't exist)
        EXECUTE format('
            CREATE POLICY %I ON public.%I 
            FOR ALL TO authenticated 
            USING (
                EXISTS (
                    SELECT 1 
                    FROM public.user_roles 
                    WHERE user_id = auth.uid() 
                      AND role = ''admin''
                )
            );', policy_name, tbl);
    END LOOP;
END $$;
