-- Migration to add insurance cost passing preferences
-- Add a preference to the campervan model
ALTER TABLE public.campervans 
ADD COLUMN IF NOT EXISTS pass_insurance_cost_to_renter BOOLEAN DEFAULT false;

-- Add a snapshot of this preference to the booking to freeze the logic
ALTER TABLE public.bookings
ADD COLUMN IF NOT EXISTS insurance_paid_by_renter BOOLEAN DEFAULT false;
