-- Add missing columns for the new owner dashboard settings
-- Run this migration in Supabase SQL Editor

-- Opening hours (JSONB for weekly schedule)
ALTER TABLE public.campervans
ADD COLUMN IF NOT EXISTS opening_hours JSONB DEFAULT NULL;

-- Seasonal pricing (JSONB array of season periods)
ALTER TABLE public.campervans
ADD COLUMN IF NOT EXISTS seasonal_pricing JSONB DEFAULT '[]';

-- Min/Max rental days
ALTER TABLE public.campervans
ADD COLUMN IF NOT EXISTS min_days INTEGER DEFAULT 2,
ADD COLUMN IF NOT EXISTS max_days INTEGER DEFAULT 30;

-- Discount settings
ALTER TABLE public.campervans
ADD COLUMN IF NOT EXISTS discount_settings JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS weekly_discount NUMERIC DEFAULT 5,
ADD COLUMN IF NOT EXISTS monthly_discount NUMERIC DEFAULT 15;

-- Add-on services
ALTER TABLE public.campervans
ADD COLUMN IF NOT EXISTS addon_services JSONB DEFAULT '[]';

-- Comments
COMMENT ON COLUMN public.campervans.opening_hours IS 'Weekly pickup/return schedule as JSON {monday: {open, start, end}, ...}';
COMMENT ON COLUMN public.campervans.seasonal_pricing IS 'Array of season periods [{name, start_date, end_date, price_per_day, type}]';
COMMENT ON COLUMN public.campervans.min_days IS 'Minimum rental duration in days';
COMMENT ON COLUMN public.campervans.max_days IS 'Maximum rental duration in days';
COMMENT ON COLUMN public.campervans.discount_settings IS 'Array of discount rules [{type, label, percent, condition, enabled}]';
COMMENT ON COLUMN public.campervans.weekly_discount IS 'Percentage discount for 7+ day rentals';
COMMENT ON COLUMN public.campervans.monthly_discount IS 'Percentage discount for 28+ day rentals';
COMMENT ON COLUMN public.campervans.addon_services IS 'Array of optional add-on services [{name, price, unit, enabled}]';
