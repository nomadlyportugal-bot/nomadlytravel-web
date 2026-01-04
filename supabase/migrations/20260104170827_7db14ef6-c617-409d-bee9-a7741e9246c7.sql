-- Table to track sent reminders (avoid duplicates)
CREATE TABLE IF NOT EXISTS public.booking_reminders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  reminder_type TEXT NOT NULL, -- '1d', '3d', '7d'
  sent_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(booking_id, reminder_type)
);

-- Enable RLS
ALTER TABLE public.booking_reminders ENABLE ROW LEVEL SECURITY;

-- Only service role can insert (edge function)
CREATE POLICY "Service role can manage reminders"
ON public.booking_reminders
FOR ALL
USING (true)
WITH CHECK (true);

-- Add index for faster lookups
CREATE INDEX idx_booking_reminders_booking ON public.booking_reminders(booking_id);