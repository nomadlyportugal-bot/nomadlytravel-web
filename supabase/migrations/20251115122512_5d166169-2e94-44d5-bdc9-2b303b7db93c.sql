
-- Supprimer tous les rôles admin sauf pour salomon.franck.84@gmail.com
DELETE FROM user_roles 
WHERE role = 'admin' 
AND user_id != '4a41ec47-662e-49f0-bfb1-ce5dadab4ced';

-- Créer une fonction pour vérifier si un utilisateur peut avoir le rôle admin
CREATE OR REPLACE FUNCTION check_admin_role_constraint()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_email TEXT;
BEGIN
  -- Si le rôle n'est pas admin, autoriser
  IF NEW.role != 'admin' THEN
    RETURN NEW;
  END IF;
  
  -- Récupérer l'email de l'utilisateur depuis auth.users
  SELECT email INTO user_email
  FROM auth.users
  WHERE id = NEW.user_id;
  
  -- Vérifier si l'email correspond à l'email autorisé
  IF user_email = 'salomon.franck.84@gmail.com' THEN
    RETURN NEW;
  ELSE
    RAISE EXCEPTION 'Seul l''utilisateur avec l''email salomon.franck.84@gmail.com peut avoir le rôle admin';
  END IF;
END;
$$;

-- Créer un trigger pour appliquer cette contrainte
DROP TRIGGER IF EXISTS enforce_admin_role_constraint ON user_roles;
CREATE TRIGGER enforce_admin_role_constraint
  BEFORE INSERT OR UPDATE ON user_roles
  FOR EACH ROW
  EXECUTE FUNCTION check_admin_role_constraint();

-- S'assurer que l'utilisateur autorisé a bien le rôle admin
INSERT INTO user_roles (user_id, role)
VALUES ('4a41ec47-662e-49f0-bfb1-ce5dadab4ced', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;
