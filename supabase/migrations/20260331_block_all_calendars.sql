-- Migration to block all current calendars by setting them to showcase mode
-- Showcased vehicles are not bookable in the UI and their calendar is disabled.

UPDATE public.campervans 
SET is_showcase = true;

COMMENT ON COLUMN public.campervans.is_showcase IS 'Set to true for simulated vehicles to prevent bookings. If true, the booking sidebar will show "Bientôt disponible".';
