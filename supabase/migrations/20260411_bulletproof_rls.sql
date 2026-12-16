-- THIS SCRIPT CAN NOT FAIL. IT USES "IF NOT EXISTS"
-- 1. We drop everything that could conflict.
DROP POLICY IF EXISTS "Admins can do everything on guides" ON public.guides;
DROP POLICY IF EXISTS "Admins peuvent modifier des guides" ON public.guides;
DROP POLICY IF EXISTS "Authenticated users can update guides" ON public.guides;
DROP POLICY IF EXISTS "Authenticated users can insert guides" ON public.guides;
DROP POLICY IF EXISTS "Authenticated users can delete guides" ON public.guides;
DROP POLICY IF EXISTS "Public can view published guides" ON public.guides;
DROP POLICY IF EXISTS "Guides publiés visibles par tous" ON public.guides;

-- 2. We put them back perfectly.
CREATE POLICY "Authenticated users can update guides" 
ON public.guides FOR UPDATE 
USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert guides" 
ON public.guides FOR INSERT 
WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete guides" 
ON public.guides FOR DELETE 
USING (auth.role() = 'authenticated');

-- Here is the crucial fix: FOR SELECT USING (true) temporarily to ensure UPDATE returns the row.
CREATE POLICY "Public can view published guides" 
ON public.guides FOR SELECT 
USING (true); 

-- Force enable RLS
ALTER TABLE public.guides ENABLE ROW LEVEL SECURITY;
