-- Migration: Hardening Nomadly Partnership Flow
-- Description: Adds necessary columns for digital signature tracking and owner profile automation
-- Date: 2026-04-13

DO $$ 
BEGIN
    -- 1. Add Legal Signature Tracking
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='profiles' AND column_name='partnership_signed_at') THEN
        ALTER TABLE public.profiles ADD COLUMN partnership_signed_at TIMESTAMPTZ;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='profiles' AND column_name='partnership_signed_ip') THEN
        ALTER TABLE public.profiles ADD COLUMN partnership_signed_ip TEXT;
    END IF;

    -- 2. Add Missing Onboarding Information
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='profiles' AND column_name='full_name') THEN
        ALTER TABLE public.profiles ADD COLUMN full_name TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='profiles' AND column_name='company_name') THEN
        ALTER TABLE public.profiles ADD COLUMN company_name TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='profiles' AND column_name='business_type') THEN
        ALTER TABLE public.profiles ADD COLUMN business_type TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='profiles' AND column_name='iban') THEN
        ALTER TABLE public.profiles ADD COLUMN iban TEXT;
    END IF;

END $$;

-- Add descriptive comments for documentation
COMMENT ON COLUMN public.profiles.partnership_signed_at IS 'Timestamp of the partnership agreement signature';
COMMENT ON COLUMN public.profiles.partnership_signed_ip IS 'User IP address during the signature for legal audit trail';
COMMENT ON COLUMN public.profiles.full_name IS 'Owner full name as used in legal contracts';
COMMENT ON COLUMN public.profiles.company_name IS 'Owner legal entity or company name';
COMMENT ON COLUMN public.profiles.business_type IS 'Type of entity: individual or professional';
COMMENT ON COLUMN public.profiles.iban IS 'Bank account for rental payouts (PT or European format)';
