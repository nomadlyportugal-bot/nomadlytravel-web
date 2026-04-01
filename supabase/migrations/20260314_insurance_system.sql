-- ============================================================
-- INSURANCE SYSTEM INTEGRATION
-- Adds columns to track platform insurance opt-in and booking policies
-- ============================================================

-- 1. Track if an owner opted into platform insurance for a campervan
ALTER TABLE public.campervans 
ADD COLUMN IF NOT EXISTS uses_platform_insurance BOOLEAN DEFAULT false;

-- 2. Store specific insurance details per booking
-- Statuses: 'none' (not using platform), 'platform_pending' (waiting for API), 'platform_active' (policy created), 'owner_provided'
ALTER TABLE public.bookings
ADD COLUMN IF NOT EXISTS insurance_status TEXT DEFAULT 'none',
ADD COLUMN IF NOT EXISTS insurance_policy_id TEXT,
ADD COLUMN IF NOT EXISTS insurance_cost NUMERIC DEFAULT 0;

-- (Optional but recommended) Add an index on insurance_status for future filtering or cron jobs
CREATE INDEX IF NOT EXISTS idx_bookings_insurance_status ON public.bookings (insurance_status);

-- Note: Row Level Security (RLS) is already enabled on 'campervans' and 'bookings'.
-- The existing policies will automatically cover these new columns for read/write access
-- based on the current user (owner/renter rules).
