-- Migration pour corriger et garantir les politiques RLS sur la table profiles
-- Cette migration s'assure que les utilisateurs peuvent mettre à jour leur propre profil.

-- 1. S'assurer que RLS est activé
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 2. Supprimer les politiques existantes pour éviter les conflits
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own full profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can view public info of others" ON public.profiles;
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Profiles are viewable by authenticated users" ON public.profiles;

-- 3. Recréer les politiques de manière propre
-- SELECT : Voir son propre profil complet
CREATE POLICY "Users can view their own full profile" 
ON public.profiles 
FOR SELECT 
TO authenticated
USING (auth.uid() = id);

-- SELECT : Voir les infos publiques des autres
CREATE POLICY "Users can view public info of others" 
ON public.profiles 
FOR SELECT 
TO authenticated
USING (auth.uid() != id);

-- UPDATE : Mettre à jour son propre profil
CREATE POLICY "Users can update own profile"
ON public.profiles 
FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- INSERT : Permettre la création du profil à l'inscription (si nécessaire)
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
ON public.profiles 
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

-- 4. Fin du script


