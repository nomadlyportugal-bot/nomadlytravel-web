-- Fix #2: Rendre le trigger handle_new_user robuste avec ON CONFLICT DO NOTHING
-- Corrige le crash d'inscription si un profil existe déjà (retry, OAuth, etc.)

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Créer le profil. Si l'id existe déjà, on ignore silencieusement.
  INSERT INTO public.profiles (id, first_name, last_name, email)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'first_name',
    NEW.raw_user_meta_data->>'last_name',
    NEW.email
  )
  ON CONFLICT (id) DO NOTHING;

  -- Attribuer le rôle "user" par défaut. Ignore si déjà attribué.
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user')
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$;
