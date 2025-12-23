-- Table pour stocker les comptes Stripe Connect des propriétaires
CREATE TABLE public.owner_stripe_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  stripe_account_id TEXT NOT NULL UNIQUE,
  account_status TEXT NOT NULL DEFAULT 'pending', -- pending, active, restricted, disabled
  charges_enabled BOOLEAN DEFAULT FALSE,
  payouts_enabled BOOLEAN DEFAULT FALSE,
  onboarding_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(owner_id)
);

-- Table pour les paiements de réservation
CREATE TABLE public.booking_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  stripe_payment_intent_id TEXT NOT NULL UNIQUE,
  stripe_charge_id TEXT,
  amount INTEGER NOT NULL, -- en centimes
  currency TEXT NOT NULL DEFAULT 'eur',
  platform_fee INTEGER NOT NULL, -- commission plateforme en centimes
  owner_amount INTEGER NOT NULL, -- montant propriétaire en centimes
  status TEXT NOT NULL DEFAULT 'pending', -- pending, succeeded, failed, refunded
  captured_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table pour les transferts vers les propriétaires
CREATE TABLE public.owner_transfers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_payment_id UUID NOT NULL REFERENCES booking_payments(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL,
  stripe_transfer_id TEXT UNIQUE,
  amount INTEGER NOT NULL, -- en centimes
  currency TEXT NOT NULL DEFAULT 'eur',
  status TEXT NOT NULL DEFAULT 'pending', -- pending, processing, completed, failed
  scheduled_for TIMESTAMP WITH TIME ZONE, -- date prévue du transfert (après check-in)
  transferred_at TIMESTAMP WITH TIME ZONE,
  failure_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.owner_stripe_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.owner_transfers ENABLE ROW LEVEL SECURITY;

-- Policies pour owner_stripe_accounts
CREATE POLICY "Owners can view their own stripe account"
ON public.owner_stripe_accounts FOR SELECT
USING (auth.uid() = owner_id);

CREATE POLICY "Owners can insert their own stripe account"
ON public.owner_stripe_accounts FOR INSERT
WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners can update their own stripe account"
ON public.owner_stripe_accounts FOR UPDATE
USING (auth.uid() = owner_id);

CREATE POLICY "Admins can view all stripe accounts"
ON public.owner_stripe_accounts FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Policies pour booking_payments
CREATE POLICY "Users can view payments for their bookings"
ON public.booking_payments FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM bookings b 
    WHERE b.id = booking_id AND b.user_id = auth.uid()
  )
);

CREATE POLICY "Owners can view payments for their campervans"
ON public.booking_payments FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM bookings b 
    JOIN campervans c ON c.id = b.campervan_id
    WHERE b.id = booking_id AND c.owner_id = auth.uid()
  )
);

CREATE POLICY "Admins can view all payments"
ON public.booking_payments FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Policies pour owner_transfers
CREATE POLICY "Owners can view their own transfers"
ON public.owner_transfers FOR SELECT
USING (owner_id = auth.uid());

CREATE POLICY "Admins can view all transfers"
ON public.owner_transfers FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Function to update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Triggers for updated_at
CREATE TRIGGER update_owner_stripe_accounts_updated_at
  BEFORE UPDATE ON public.owner_stripe_accounts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_booking_payments_updated_at
  BEFORE UPDATE ON public.booking_payments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_owner_transfers_updated_at
  BEFORE UPDATE ON public.owner_transfers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();