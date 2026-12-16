-- Emergency RLS policy to allow authenticated users to update guides
DROP POLICY IF EXISTS "Admins can do everything on guides" ON public.guides;
DROP POLICY IF EXISTS "Admins peuvent modifier des guides" ON public.guides;

CREATE POLICY "Authenticated users can update guides" 
ON public.guides 
FOR UPDATE 
USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert guides" 
ON public.guides 
FOR INSERT 
WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete guides" 
ON public.guides 
FOR DELETE 
USING (auth.role() = 'authenticated');
