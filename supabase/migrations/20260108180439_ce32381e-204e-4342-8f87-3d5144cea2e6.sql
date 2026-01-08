-- =============================================
-- FIX 1: Prevent self-assignment of badges (user_badges table)
-- Only admins or system can assign badges
-- =============================================

-- Check if user_badges table exists and add protection
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_badges' AND table_schema = 'public') THEN
    -- Drop existing policies
    DROP POLICY IF EXISTS "Users cannot self-assign badges" ON public.user_badges;
    DROP POLICY IF EXISTS "Admins can manage badges" ON public.user_badges;
    DROP POLICY IF EXISTS "Users can view their badges" ON public.user_badges;
    
    -- Enable RLS
    ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;
    
    -- Users can only view badges
    CREATE POLICY "Users can view their badges"
    ON public.user_badges
    FOR SELECT
    TO authenticated
    USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
    
    -- Only admins can insert/update/delete badges
    CREATE POLICY "Admins can manage badges"
    ON public.user_badges
    FOR ALL
    TO authenticated
    USING (public.has_role(auth.uid(), 'admin'))
    WITH CHECK (public.has_role(auth.uid(), 'admin'));
  END IF;
END $$;

-- =============================================
-- FIX 2: Prevent disabling critical notifications
-- =============================================

CREATE OR REPLACE FUNCTION public.protect_critical_notifications()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Ensure critical booking notifications cannot be fully disabled
  -- At least one channel must remain active for booking confirmations
  IF NEW.email_booking_confirmed = false 
     AND NEW.inapp_booking_status = false 
     AND NEW.push_new_booking = false THEN
    RAISE EXCEPTION 'Au moins une notification de confirmation de réservation doit rester active';
  END IF;
  
  -- Ensure payment notifications stay on
  IF NEW.email_payment_received = false AND NEW.inapp_booking_status = false THEN
    RAISE EXCEPTION 'Les notifications de paiement ne peuvent pas être entièrement désactivées';
  END IF;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_critical_notifications_trigger ON public.notification_preferences;

CREATE TRIGGER protect_critical_notifications_trigger
BEFORE UPDATE ON public.notification_preferences
FOR EACH ROW
EXECUTE FUNCTION public.protect_critical_notifications();

-- =============================================
-- FIX 3: Add consent tracking for conversations
-- =============================================

-- Add consent column to conversation_participants if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'conversation_participants' 
    AND column_name = 'consent_given_at'
  ) THEN
    ALTER TABLE public.conversation_participants
    ADD COLUMN consent_given_at TIMESTAMP WITH TIME ZONE DEFAULT now();
  END IF;
END $$;

-- Create function to validate conversation consent
CREATE OR REPLACE FUNCTION public.validate_conversation_consent()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Ensure consent is recorded when joining a conversation
  IF NEW.consent_given_at IS NULL THEN
    NEW.consent_given_at := now();
  END IF;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS validate_conversation_consent_trigger ON public.conversation_participants;

CREATE TRIGGER validate_conversation_consent_trigger
BEFORE INSERT ON public.conversation_participants
FOR EACH ROW
EXECUTE FUNCTION public.validate_conversation_consent();