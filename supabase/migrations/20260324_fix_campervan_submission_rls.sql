-- Fix RLS policies for the main campervans table
-- This allows authenticated owners to create and manage their own listings

-- Ensure RLS is enabled
ALTER TABLE public.campervans ENABLE ROW LEVEL SECURITY;

-- 1. INSERT: Allow authenticated users to create their own listings
-- The WITH CHECK ensures they must set themselves as the owner
DROP POLICY IF EXISTS "Owners can insert own campervans" ON public.campervans;
CREATE POLICY "Owners can insert own campervans" 
ON public.campervans 
FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = owner_id);

-- 2. UPDATE: Allow owners to modify their own listings
DROP POLICY IF EXISTS "Owners can update own campervans" ON public.campervans;
CREATE POLICY "Owners can update own campervans" 
ON public.campervans 
FOR UPDATE 
TO authenticated 
USING (auth.uid() = owner_id)
WITH CHECK (auth.uid() = owner_id);

-- 3. DELETE: Allow owners to remove their own listings
DROP POLICY IF EXISTS "Owners can delete own campervans" ON public.campervans;
CREATE POLICY "Owners can delete own campervans" 
ON public.campervans 
FOR DELETE 
TO authenticated 
USING (auth.uid() = owner_id);

-- 4. SELECT: (Already exists as public, but let's ensure it's robust)
DROP POLICY IF EXISTS "Public can view campervans" ON public.campervans;
CREATE POLICY "Public can view campervans" 
ON public.campervans 
FOR SELECT 
USING (true);
