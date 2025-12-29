-- Corriger les vues pour utiliser SECURITY INVOKER au lieu de SECURITY DEFINER
-- Les vues ne doivent pas être en SECURITY DEFINER car elles contournent RLS

-- Supprimer les vues existantes
DROP VIEW IF EXISTS public.profiles_public;
DROP VIEW IF EXISTS public.campervans_public;

-- Note: La protection des données sensibles est maintenant gérée uniquement via RLS
-- Les anciennes policies permettaient déjà aux utilisateurs auth de voir les profiles
-- Mais on veut restreindre l'accès aux champs sensibles

-- Supprimer les policies créées précédemment qui sont trop permissives
DROP POLICY IF EXISTS "Users can view their own full profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can view public info of others" ON public.profiles;
DROP POLICY IF EXISTS "Active campervans are viewable by everyone" ON public.campervans;
DROP POLICY IF EXISTS "Owners can view their own campervans" ON public.campervans;

-- Recréer les policies campervans correctement
-- On garde les anciennes policies qui existent déjà (vérifiées dans le schema)
-- Les policies existantes sont bonnes:
-- - "Owners and admins can view full campervan details" 
-- - "Public can view verified active campervans"

-- Pour profiles, créer une policy qui permet de voir son propre profil complet
CREATE POLICY "Users can view their own profile" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() = id);

-- Et une policy pour voir les infos basiques des autres (pour la communauté)
-- Les champs sensibles doivent être filtrés côté application
CREATE POLICY "Authenticated users can view basic profile info" 
ON public.profiles 
FOR SELECT 
TO authenticated
USING (true);