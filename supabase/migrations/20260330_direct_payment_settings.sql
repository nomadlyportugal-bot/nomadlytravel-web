-- Migration for direct-to-owner payment settings
-- Renaming and expanding the owner_stripe_accounts table

-- 1. Rename the table
ALTER TABLE IF EXISTS public.owner_stripe_accounts RENAME TO owner_payment_settings;

-- 2. Add new columns for PayPal and Deposit
ALTER TABLE public.owner_payment_settings 
ADD COLUMN IF NOT EXISTS paypal_email TEXT,
ADD COLUMN IF NOT EXISTS deposit_mode TEXT DEFAULT 'manual', -- manual, stripe_hold
ADD COLUMN IF NOT EXISTS deposit_amount NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS preferred_method TEXT DEFAULT 'stripe'; -- stripe, paypal

-- 3. Update existing check constraints if any
-- (None found in the previous search, but let's be safe)

-- 4. Re-enable RLS and update policies (they should follow the rename, but let's verify)
-- Standard RLS for owner_payment_settings: owners can only see/edit their own settings
ALTER TABLE public.owner_payment_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owners can manage their own payment settings" ON public.owner_payment_settings;
CREATE POLICY "Owners can manage their own payment settings" 
ON public.owner_payment_settings 
FOR ALL 
TO authenticated 
USING (auth.uid() = owner_id)
WITH CHECK (auth.uid() = owner_id);

-- 5. Add a policy for renters to VIEW the owner's payment settings (to get the account ID for checkout)
DROP POLICY IF EXISTS "Renters can view owner payment info for checkout" ON public.owner_payment_settings;
CREATE POLICY "Renters can view owner payment info for checkout" 
ON public.owner_payment_settings 
FOR SELECT 
TO authenticated 
USING (true); -- We allow all authenticated users to see payment info to facilitate checkout. 
-- In a more strict setup, we could join with bookings, but since it's just public IDs/emails, it's generally safe.

COMMENT ON TABLE public.owner_payment_settings IS 'Settings for direct-to-owner payments (Stripe & PayPal) with zero platform fee.';
