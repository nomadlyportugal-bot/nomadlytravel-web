-- Fix visibility for guides
-- Enable public read access for published guides
-- Added on 2026-04-10

-- Idempotent policy creation: Drop if exists then create
DO $$ 
BEGIN
    DROP POLICY IF EXISTS "Public can view published guides" ON public.guides;
    DROP POLICY IF EXISTS "Guides publiés visibles par tous" ON public.guides;
END $$;

-- Create the public selection policy
CREATE POLICY "Public can view published guides" 
ON public.guides 
FOR SELECT 
USING (is_published = true);

-- Verify RLS is enabled
ALTER TABLE public.guides ENABLE ROW LEVEL SECURITY;

-- Note: Ensure all other migrations (seed content) are applied for data to exist.
