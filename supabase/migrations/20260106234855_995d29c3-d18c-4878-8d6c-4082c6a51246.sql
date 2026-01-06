-- 1. Recreate profiles_public view WITHOUT SECURITY DEFINER
DROP VIEW IF EXISTS public.profiles_public;
CREATE VIEW public.profiles_public AS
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

-- 2. Recreate campervans_public view WITHOUT SECURITY DEFINER  
DROP VIEW IF EXISTS public.campervans_public;
CREATE VIEW public.campervans_public AS
SELECT 
  id,
  name,
  brand,
  model,
  year,
  price_per_day,
  location_city,
  location_country,
  -- Obfuscate exact coordinates (round to ~1km precision)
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

-- 3. Restrict owner_stripe_accounts - only owners can see their own
DROP POLICY IF EXISTS "Owners can view own stripe accounts" ON public.owner_stripe_accounts;
CREATE POLICY "Owners can view own stripe accounts"
ON public.owner_stripe_accounts
FOR SELECT
USING (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Owners can manage own stripe accounts" ON public.owner_stripe_accounts;
CREATE POLICY "Owners can manage own stripe accounts"
ON public.owner_stripe_accounts
FOR ALL
USING (auth.uid() = owner_id)
WITH CHECK (auth.uid() = owner_id);

-- 4. Restrict rental_contracts to involved parties via booking
DROP POLICY IF EXISTS "Contract parties can view contracts" ON public.rental_contracts;
CREATE POLICY "Contract parties can view contracts"
ON public.rental_contracts
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.bookings b
    WHERE b.id = rental_contracts.booking_id
    AND (b.user_id = auth.uid() OR EXISTS (
      SELECT 1 FROM public.campervans c WHERE c.id = b.campervan_id AND c.owner_id = auth.uid()
    ))
  )
);

DROP POLICY IF EXISTS "Contract parties can manage contracts" ON public.rental_contracts;
CREATE POLICY "Contract parties can manage contracts"
ON public.rental_contracts
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.bookings b
    WHERE b.id = rental_contracts.booking_id
    AND (b.user_id = auth.uid() OR EXISTS (
      SELECT 1 FROM public.campervans c WHERE c.id = b.campervan_id AND c.owner_id = auth.uid()
    ))
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.bookings b
    WHERE b.id = rental_contracts.booking_id
    AND (b.user_id = auth.uid() OR EXISTS (
      SELECT 1 FROM public.campervans c WHERE c.id = b.campervan_id AND c.owner_id = auth.uid()
    ))
  )
);

-- 5. Restrict booking_payments to booking owner/renter
DROP POLICY IF EXISTS "Payment parties can view payments" ON public.booking_payments;
CREATE POLICY "Payment parties can view payments"
ON public.booking_payments
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.bookings b 
    WHERE b.id = booking_payments.booking_id 
    AND (b.user_id = auth.uid() OR EXISTS (
      SELECT 1 FROM public.campervans c 
      WHERE c.id = b.campervan_id AND c.owner_id = auth.uid()
    ))
  )
);

-- 6. Restrict owner_documents to document owner only
DROP POLICY IF EXISTS "Owners can view own documents" ON public.owner_documents;
CREATE POLICY "Owners can view own documents"
ON public.owner_documents
FOR SELECT
USING (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Owners can manage own documents" ON public.owner_documents;
CREATE POLICY "Owners can manage own documents"
ON public.owner_documents
FOR ALL
USING (auth.uid() = owner_id)
WITH CHECK (auth.uid() = owner_id);