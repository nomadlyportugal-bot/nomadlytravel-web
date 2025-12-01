-- Trigger pour notifier automatiquement les admins lors de la création d'un nouveau camping-car
CREATE OR REPLACE FUNCTION notify_admin_on_campervan_creation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  admin_user_id UUID;
  owner_name TEXT;
BEGIN
  -- Récupérer le nom du propriétaire
  SELECT COALESCE(first_name || ' ' || last_name, 'Utilisateur') INTO owner_name
  FROM profiles
  WHERE id = NEW.owner_id;

  -- Créer une notification pour chaque admin
  FOR admin_user_id IN
    SELECT user_id FROM user_roles WHERE role = 'admin'
  LOOP
    INSERT INTO notifications (user_id, type, title, content, link)
    VALUES (
      admin_user_id,
      'campervan_pending_review',
      'Nouveau camping-car à valider',
      'Le camping-car "' || NEW.name || '" a été soumis par ' || owner_name || ' et est en attente de validation',
      '/super-admin?tab=campervans'
    );
  END LOOP;

  RETURN NEW;
END;
$$;

-- Créer le trigger
DROP TRIGGER IF EXISTS on_campervan_creation_notify_admins ON campervans;
CREATE TRIGGER on_campervan_creation_notify_admins
  AFTER INSERT ON campervans
  FOR EACH ROW
  EXECUTE FUNCTION notify_admin_on_campervan_creation();

-- Trigger optionnel pour notifier le propriétaire quand son camping-car est validé
CREATE OR REPLACE FUNCTION notify_owner_on_campervan_validation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Si le statut owner_verified passe de false à true
  IF (OLD.owner_verified = false AND NEW.owner_verified = true) THEN
    INSERT INTO notifications (user_id, type, title, content, link)
    VALUES (
      NEW.owner_id,
      'campervan_validated',
      'Camping-car validé !',
      'Félicitations ! Votre camping-car "' || NEW.name || '" a été validé et est maintenant visible sur la plateforme',
      '/dashboard'
    );
  END IF;

  RETURN NEW;
END;
$$;

-- Créer le trigger de validation
DROP TRIGGER IF EXISTS on_campervan_validation_notify_owner ON campervans;
CREATE TRIGGER on_campervan_validation_notify_owner
  AFTER UPDATE ON campervans
  FOR EACH ROW
  WHEN (OLD.owner_verified IS DISTINCT FROM NEW.owner_verified)
  EXECUTE FUNCTION notify_owner_on_campervan_validation();