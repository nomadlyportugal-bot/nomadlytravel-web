-- Fix missing RLS policies for campervan related tables
-- These policies allow owners of a campervan to manage its related data

-- 1. campervan_photos
ALTER TABLE public.campervan_photos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Owners can manage own campervan photos" ON public.campervan_photos;
CREATE POLICY "Owners can manage own campervan photos" ON public.campervan_photos
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.campervans 
    WHERE id = campervan_photos.campervan_id 
    AND owner_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.campervans 
    WHERE id = campervan_photos.campervan_id 
    AND owner_id = auth.uid()
  )
);

-- 2. campervan_features
ALTER TABLE public.campervan_features ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Owners can manage own campervan features" ON public.campervan_features;
CREATE POLICY "Owners can manage own campervan features" ON public.campervan_features
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.campervans 
    WHERE id = campervan_features.campervan_id 
    AND owner_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.campervans 
    WHERE id = campervan_features.campervan_id 
    AND owner_id = auth.uid()
  )
);

-- 3. campervan_pricing_periods
ALTER TABLE public.campervan_pricing_periods ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Owners can manage own campervan pricing" ON public.campervan_pricing_periods;
CREATE POLICY "Owners can manage own campervan pricing" ON public.campervan_pricing_periods
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.campervans 
    WHERE id = campervan_pricing_periods.campervan_id 
    AND owner_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.campervans 
    WHERE id = campervan_pricing_periods.campervan_id 
    AND owner_id = auth.uid()
  )
);

-- 4. campervan_translations
ALTER TABLE public.campervan_translations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Owners can manage own campervan translations" ON public.campervan_translations;
CREATE POLICY "Owners can manage own campervan translations" ON public.campervan_translations
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.campervans 
    WHERE id = campervan_translations.campervan_id 
    AND owner_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.campervans 
    WHERE id = campervan_translations.campervan_id 
    AND owner_id = auth.uid()
  )
);

-- 5. campervan_availability
ALTER TABLE public.campervan_availability ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Owners can manage own campervan availability" ON public.campervan_availability;
CREATE POLICY "Owners can manage own campervan availability" ON public.campervan_availability
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.campervans 
    WHERE id = campervan_availability.campervan_id 
    AND owner_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.campervans 
    WHERE id = campervan_availability.campervan_id 
    AND owner_id = auth.uid()
  )
);
