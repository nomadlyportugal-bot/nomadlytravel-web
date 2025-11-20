-- Phase 1: Ajouter la colonne email dans profiles
ALTER TABLE public.profiles ADD COLUMN email text;

-- Créer un index sur l'email pour les recherches
CREATE INDEX idx_profiles_email ON public.profiles(email);

-- Phase 1: Modifier le trigger handle_new_user pour sauvegarder l'email
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, first_name, last_name, email)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'first_name',
    NEW.raw_user_meta_data->>'last_name',
    NEW.email
  );
  -- Attribuer le rôle "user" par défaut
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user');
  RETURN NEW;
END;
$$;

-- Phase 2: Créer le trigger pour attribution automatique du rôle "owner"
CREATE OR REPLACE FUNCTION public.auto_assign_owner_role()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Vérifier si l'utilisateur n'a pas déjà le rôle owner
  IF NOT EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_id = NEW.owner_id AND role = 'owner'
  ) THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.owner_id, 'owner')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

-- Créer le trigger sur la table campervans
DROP TRIGGER IF EXISTS assign_owner_role_on_campervan ON public.campervans;
CREATE TRIGGER assign_owner_role_on_campervan
AFTER INSERT ON public.campervans
FOR EACH ROW
EXECUTE FUNCTION public.auto_assign_owner_role();

-- Phase 4: Mettre à jour les emails existants dans profiles depuis auth.users
UPDATE public.profiles p
SET email = u.email
FROM auth.users u
WHERE p.id = u.id AND p.email IS NULL;