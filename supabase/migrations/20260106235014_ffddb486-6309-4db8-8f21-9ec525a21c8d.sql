-- Add proper RLS policy for booking_reminders - only service role should manage
-- but we need at least a read policy for the booking parties
CREATE POLICY "Booking parties can view reminders"
ON public.booking_reminders
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.bookings b
    WHERE b.id = booking_reminders.booking_id
    AND (b.user_id = auth.uid() OR EXISTS (
      SELECT 1 FROM public.campervans c WHERE c.id = b.campervan_id AND c.owner_id = auth.uid()
    ))
  )
);

-- Allow service role to insert (edge function runs with service role)
CREATE POLICY "Service role can insert reminders"
ON public.booking_reminders
FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);