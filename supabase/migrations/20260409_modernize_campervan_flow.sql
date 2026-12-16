-- Modernization of campervan flow based on Campanda standards
-- Added on 2026-04-09

-- Update profiles table for business/payment info
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS company_name TEXT,
ADD COLUMN IF NOT EXISTS company_tax_id TEXT, -- SIRET / NIF
ADD COLUMN IF NOT EXISTS company_address TEXT,
ADD COLUMN IF NOT EXISTS company_phone TEXT,
ADD COLUMN IF NOT EXISTS iban TEXT,
ADD COLUMN IF NOT EXISTS business_type TEXT DEFAULT 'individual'; -- 'individual' or 'professional'

-- Update campervans table for advanced insurance and terms
ALTER TABLE public.campervans
ADD COLUMN IF NOT EXISTS instant_booking_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS security_deposit_amount NUMERIC DEFAULT 1000,
ADD COLUMN IF NOT EXISTS security_deposit_methods TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS insurance_deductible NUMERIC DEFAULT 1000,
ADD COLUMN IF NOT EXISTS insurance_coverage_limit NUMERIC DEFAULT 100000,
ADD COLUMN IF NOT EXISTS insurance_inclusions TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS min_driver_age INTEGER DEFAULT 23,
ADD COLUMN IF NOT EXISTS max_driver_age INTEGER DEFAULT 75,
ADD COLUMN IF NOT EXISTS min_license_years INTEGER DEFAULT 3,
ADD COLUMN IF NOT EXISTS mileage_policy TEXT DEFAULT 'limited', -- 'unlimited', 'limited', 'unlimited_after_x_days'
ADD COLUMN IF NOT EXISTS mileage_unlimited_after_days INTEGER DEFAULT 7,
ADD COLUMN IF NOT EXISTS mileage_included_daily INTEGER DEFAULT 200,
ADD COLUMN IF NOT EXISTS mileage_extra_cost NUMERIC DEFAULT 0.25,
ADD COLUMN IF NOT EXISTS travel_restrictions TEXT DEFAULT 'Europe autorisée. Pas de zones de guerre.',
ADD COLUMN IF NOT EXISTS cancellation_policy JSONB DEFAULT '[
  {"days": 30, "fees_percent": 30},
  {"days": 15, "fees_percent": 50},
  {"days": 0, "fees_percent": 75}
]',
ADD COLUMN IF NOT EXISTS vehicle_type TEXT DEFAULT 'van',
ADD COLUMN IF NOT EXISTS vehicle_length NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS bed_count INTEGER DEFAULT 2,
ADD COLUMN IF NOT EXISTS bed_details JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS discount_settings JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS weekly_discount NUMERIC DEFAULT 5,
ADD COLUMN IF NOT EXISTS monthly_discount NUMERIC DEFAULT 15;

-- Comments for clarity
COMMENT ON COLUMN public.campervans.instant_booking_enabled IS 'If true, bookings are confirmed instantly without owner manual approval';
COMMENT ON COLUMN public.campervans.security_deposit_methods IS 'Allowed methods for security deposit (Cash, CC, PayPal, etc.)';
COMMENT ON COLUMN public.campervans.cancellation_policy IS 'Tiers of cancellation fees based on how many days before start date';
COMMENT ON COLUMN public.campervans.discount_settings IS 'Custom automated discounts (early bird, etc.)';
COMMENT ON COLUMN public.campervans.bed_details IS 'Detailed configuration of the beds available';
