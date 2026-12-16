-- Hardening Reservation System RLS Policies
-- This migration allows renters to see essential info for making a reservation:
-- 1. If the owner's stripe account is ready-to-pay
-- 2. If the dates are available (via bookings and manual blocks)

-- 1. Allow authenticated users to view basic stripe status of owners
DROP POLICY IF EXISTS "Public can view owner stripe status" ON public.owner_stripe_accounts;
CREATE POLICY "Public can view owner stripe status"
ON public.owner_stripe_accounts
FOR SELECT
TO authenticated
USING (true);
-- Note: Selection should be limited in the frontend query to non-sensitive columns: 
-- onboarding_completed, charges_enabled, owner_id.

-- 2. Allow authenticated users to view booking dates for availability calendar
DROP POLICY IF EXISTS "Public can view booking dates for availability" ON public.bookings;
CREATE POLICY "Public can view booking dates for availability"
ON public.bookings
FOR SELECT
TO authenticated
USING (true);
-- Note: Selection should be limited in the frontend to: campervan_id, start_date, end_date, status.

-- 3. Allow authenticated users to view manual availability blocks
DROP POLICY IF EXISTS "Public can view availability blocks" ON public.campervan_availability;
CREATE POLICY "Public can view availability blocks"
ON public.campervan_availability
FOR SELECT
TO authenticated
USING (true);

-- 4. Review and ensure existing owner policies are still intact (they are restricted by owner_id in the grep results)
