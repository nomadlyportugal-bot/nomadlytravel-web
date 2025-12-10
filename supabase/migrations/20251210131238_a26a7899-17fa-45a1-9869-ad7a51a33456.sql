-- Fonction qui notifie le propriétaire lors d'une nouvelle réservation
CREATE OR REPLACE FUNCTION public.notify_owner_on_new_booking()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_owner_id UUID;
  v_renter_name TEXT;
  v_campervan_name TEXT;
BEGIN
  -- Récupérer le propriétaire du camping-car et son nom
  SELECT c.owner_id, c.name INTO v_owner_id, v_campervan_name
  FROM campervans c WHERE c.id = NEW.campervan_id;

  -- Récupérer le nom du locataire
  SELECT COALESCE(p.first_name || ' ' || p.last_name, 'Un voyageur')
  INTO v_renter_name FROM profiles p WHERE p.id = NEW.user_id;

  -- Créer la notification pour le propriétaire
  INSERT INTO notifications (user_id, type, title, content, link)
  VALUES (
    v_owner_id,
    'new_booking',
    'Nouvelle demande de réservation !',
    v_renter_name || ' souhaite réserver "' || v_campervan_name || '" du ' || TO_CHAR(NEW.start_date, 'DD/MM/YYYY') || ' au ' || TO_CHAR(NEW.end_date, 'DD/MM/YYYY'),
    '/dashboard'
  );

  RETURN NEW;
END;
$$;

-- Créer le trigger sur les nouvelles réservations
DROP TRIGGER IF EXISTS on_new_booking_notify_owner ON bookings;
CREATE TRIGGER on_new_booking_notify_owner
  AFTER INSERT ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION notify_owner_on_new_booking();