-- Migration: Synchronisation Automatique du Calendrier Nomadly
-- Objectif : Marquer les dates comme indisponibles dès qu'une réservation est confirmée.

-- 1. Fonction de synchronisation
CREATE OR REPLACE FUNCTION public.sync_booking_to_availability()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Si la réservation passe à 'confirmed'
    IF (TG_OP = 'UPDATE' AND NEW.status = 'confirmed' AND OLD.status != 'confirmed') 
       OR (TG_OP = 'INSERT' AND NEW.status = 'confirmed') THEN
        
        -- Insérer dans la table d'indisponibilité
        INSERT INTO public.campervan_availability (campervan_id, start_date, end_date, is_available)
        VALUES (NEW.campervan_id, NEW.start_date, NEW.end_date, false);
        
        -- Optionnel : Loguer l'action
        RAISE NOTICE 'Disponibilité mise à jour pour le van % du % au %', NEW.campervan_id, NEW.start_date, NEW.end_date;
    
    -- Si la réservation est annulée, on pourrait techniquement supprimer l'entrée, 
    -- mais attention aux blocages manuels du propriétaire.
    ELSIF (TG_OP = 'UPDATE' AND NEW.status = 'cancelled' AND OLD.status = 'confirmed') THEN
        DELETE FROM public.campervan_availability
        WHERE campervan_id = NEW.campervan_id 
          AND start_date = NEW.start_date 
          AND end_date = NEW.end_date
          AND is_available = false;
    END IF;

    RETURN NEW;
END;
$$;

-- 2. Trigger sur la table bookings
DROP TRIGGER IF EXISTS tr_sync_booking_availability ON public.bookings;
CREATE TRIGGER tr_sync_booking_availability
AFTER INSERT OR UPDATE ON public.bookings
FOR EACH ROW
EXECUTE FUNCTION public.sync_booking_to_availability();
