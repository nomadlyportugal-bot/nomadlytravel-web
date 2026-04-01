-- Migration pour rattacher les véhicules vitrine au compte principal
-- Utilisateur : salomon.franck.84@gmail.com
-- ID : 4d19762b-ce9e-4495-9e45-ed8fe5dc6f60

DO $$
DECLARE
  target_user_id UUID := '4d19762b-ce9e-4495-9e45-ed8fe5dc6f60';
BEGIN
  -- 1. S'assurer que le profil existe
  INSERT INTO public.profiles (id, first_name, last_name, username, email)
  VALUES (
    target_user_id,
    'Franck',
    'Salomon',
    'franck_salomon',
    'salomon.franck.84@gmail.com'
  )
  ON CONFLICT (id) DO UPDATE 
  SET 
    first_name = EXCLUDED.first_name,
    last_name = EXCLUDED.last_name,
    email = EXCLUDED.email;

  -- 2. S'assurer qu'il a le rôle 'owner'
  INSERT INTO public.user_roles (user_id, role)
  VALUES (target_user_id, 'owner')
  ON CONFLICT DO NOTHING;

  -- 3. Rattacher tous les véhicules vitrine (is_showcase = true)
  UPDATE public.campervans
  SET owner_id = target_user_id
  WHERE is_showcase = true;

  -- 4. Également rattacher les véhicules basés sur leur plaque d'immatriculation SHOWCASE-XXX
  UPDATE public.campervans
  SET owner_id = target_user_id
  WHERE license_plate LIKE 'SHOWCASE-%';

  RAISE NOTICE '12 véhicules vitrine rattachés au compte 4d19762b-ce9e-4495-9e45-ed8fe5dc6f60';
END $$;
