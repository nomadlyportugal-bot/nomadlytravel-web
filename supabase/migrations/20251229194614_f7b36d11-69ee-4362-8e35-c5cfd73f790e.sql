-- Fix critical data exposure issues by tightening RLS and providing safe, scoped accessors

-- =============================================
-- PROFILES (PII) - restrict direct table reads to self/admin
-- =============================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE p record;
BEGIN
  FOR p IN (
    SELECT policyname
    FROM pg_policies
    WHERE schemaname='public' AND tablename='profiles'
  ) LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.profiles', p.policyname);
  END LOOP;
END $$;

CREATE POLICY "Profiles: self or admin can read"
ON public.profiles
FOR SELECT
USING (
  auth.uid() = id OR has_role(auth.uid(), 'admin'::app_role)
);

CREATE POLICY "Profiles: self or admin can update"
ON public.profiles
FOR UPDATE
USING (
  auth.uid() = id OR has_role(auth.uid(), 'admin'::app_role)
)
WITH CHECK (
  auth.uid() = id OR has_role(auth.uid(), 'admin'::app_role)
);

CREATE POLICY "Profiles: user can insert own profile"
ON public.profiles
FOR INSERT
WITH CHECK (auth.uid() = id);

-- Public, non-PII view for community/search UI (no email/phone/address/nif/license)
-- Using SECURITY DEFINER to avoid being blocked by the stricter profiles RLS.
CREATE OR REPLACE VIEW public.profiles_public
WITH (security_invoker = false)
AS
SELECT
  id,
  username,
  first_name,
  last_name,
  avatar_url,
  bio,
  created_at,
  updated_at
FROM public.profiles
WHERE deleted_at IS NULL;

GRANT SELECT ON public.profiles_public TO anon, authenticated;


-- =============================================
-- CAMPERVANS (license_plate) - hide from public
-- =============================================
ALTER TABLE public.campervans ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE p record;
BEGIN
  FOR p IN (
    SELECT policyname
    FROM pg_policies
    WHERE schemaname='public' AND tablename='campervans'
  ) LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.campervans', p.policyname);
  END LOOP;
END $$;

CREATE POLICY "Campervans: owners/admins can read"
ON public.campervans
FOR SELECT
USING (
  auth.uid() = owner_id OR has_role(auth.uid(), 'admin'::app_role)
);

CREATE POLICY "Campervans: owners can insert"
ON public.campervans
FOR INSERT
WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Campervans: owners/admins can update"
ON public.campervans
FOR UPDATE
USING (
  auth.uid() = owner_id OR has_role(auth.uid(), 'admin'::app_role)
)
WITH CHECK (
  auth.uid() = owner_id OR has_role(auth.uid(), 'admin'::app_role)
);

CREATE POLICY "Campervans: owners/admins can delete"
ON public.campervans
FOR DELETE
USING (
  auth.uid() = owner_id OR has_role(auth.uid(), 'admin'::app_role)
);

-- Public view WITHOUT license_plate (and without ical_export_token) for listings/details
CREATE OR REPLACE VIEW public.campervans_public
WITH (security_invoker = false)
AS
SELECT
  id,
  owner_id,
  year,
  capacity,
  price_per_day,
  latitude,
  longitude,
  is_active,
  created_at,
  updated_at,
  owner_verified,
  terms_accepted_at,
  contract_optional,
  is_featured,
  is_electric,
  video_url,
  virtual_tour_url,
  name,
  brand,
  model,
  description,
  location_city,
  location_country,
  main_photo_url
FROM public.campervans
WHERE
  is_active = true
  AND owner_verified = true
  AND terms_accepted_at IS NOT NULL;

GRANT SELECT ON public.campervans_public TO anon, authenticated;


-- =============================================
-- INVOICES - owners should not see customer address/NIF
-- =============================================
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE p record;
BEGIN
  FOR p IN (
    SELECT policyname
    FROM pg_policies
    WHERE schemaname='public' AND tablename='invoices'
  ) LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.invoices', p.policyname);
  END LOOP;
END $$;

CREATE POLICY "Invoices: admins can read"
ON public.invoices
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Invoices: user can read own"
ON public.invoices
FOR SELECT
USING (auth.uid() = user_id);

-- Safe, scoped accessor for owners (no email/address/nif)
CREATE OR REPLACE FUNCTION public.get_owner_invoices()
RETURNS TABLE (
  id uuid,
  booking_id uuid,
  issued_at timestamptz,
  invoice_number text,
  invoice_type text,
  currency text,
  subtotal numeric,
  tax_rate numeric,
  tax_amount numeric,
  total numeric,
  status text,
  pdf_url text,
  customer_name text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    i.id,
    i.booking_id,
    i.issued_at,
    i.invoice_number,
    i.invoice_type,
    i.currency,
    i.subtotal,
    i.tax_rate,
    i.tax_amount,
    i.total,
    i.status,
    i.pdf_url,
    i.customer_name
  FROM public.invoices i
  JOIN public.bookings b ON b.id = i.booking_id
  JOIN public.campervans c ON c.id = b.campervan_id
  WHERE c.owner_id = auth.uid();
$$;

GRANT EXECUTE ON FUNCTION public.get_owner_invoices() TO authenticated;


-- =============================================
-- BOOKING_PAYMENTS - owners should not see Stripe IDs
-- =============================================
ALTER TABLE public.booking_payments ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE p record;
BEGIN
  FOR p IN (
    SELECT policyname
    FROM pg_policies
    WHERE schemaname='public' AND tablename='booking_payments'
  ) LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.booking_payments', p.policyname);
  END LOOP;
END $$;

CREATE POLICY "Booking payments: admins can read"
ON public.booking_payments
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Booking payments: user can read own"
ON public.booking_payments
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM public.bookings b
    WHERE b.id = booking_payments.booking_id
      AND b.user_id = auth.uid()
  )
);

-- Safe, scoped accessor for owners (NO stripe_payment_intent_id / stripe_charge_id)
CREATE OR REPLACE FUNCTION public.get_owner_booking_payments()
RETURNS TABLE (
  id uuid,
  booking_id uuid,
  amount integer,
  platform_fee integer,
  owner_amount integer,
  currency text,
  status text,
  created_at timestamptz,
  updated_at timestamptz,
  captured_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    bp.id,
    bp.booking_id,
    bp.amount,
    bp.platform_fee,
    bp.owner_amount,
    bp.currency,
    bp.status,
    bp.created_at,
    bp.updated_at,
    bp.captured_at
  FROM public.booking_payments bp
  JOIN public.bookings b ON b.id = bp.booking_id
  JOIN public.campervans c ON c.id = b.campervan_id
  WHERE c.owner_id = auth.uid();
$$;

GRANT EXECUTE ON FUNCTION public.get_owner_booking_payments() TO authenticated;


-- =============================================
-- USER_ANALYTICS - tighten policy against NULL user_id edge cases
-- =============================================
ALTER TABLE public.user_analytics ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE p record;
BEGIN
  FOR p IN (
    SELECT policyname
    FROM pg_policies
    WHERE schemaname='public' AND tablename='user_analytics'
  ) LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.user_analytics', p.policyname);
  END LOOP;
END $$;

CREATE POLICY "Analytics: admins can read"
ON public.user_analytics
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Analytics: user can read own"
ON public.user_analytics
FOR SELECT
USING (user_id IS NOT NULL AND user_id = auth.uid());

CREATE POLICY "Analytics: user can insert own"
ON public.user_analytics
FOR INSERT
WITH CHECK (user_id IS NOT NULL AND user_id = auth.uid());
