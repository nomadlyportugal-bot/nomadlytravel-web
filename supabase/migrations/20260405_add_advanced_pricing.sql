-- Migration to add advanced pricing and logistics to campervans
-- Goal: Add min_days and insurance_price columns

ALTER TABLE public.campervans 
ADD COLUMN IF NOT EXISTS min_days INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS insurance_price NUMERIC DEFAULT 0;

-- Ensure RLS policies for pricing periods are robust
ALTER TABLE public.campervan_pricing_periods ENABLE ROW LEVEL SECURITY;

DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'campervan_pricing_periods' AND policyname = 'Owners can manage their pricing'
    ) THEN
        CREATE POLICY "Owners can manage their pricing" 
        ON public.campervan_pricing_periods 
        FOR ALL 
        USING (
            EXISTS (
                SELECT 1 FROM public.campervans 
                WHERE id = campervan_id 
                AND owner_id = auth.uid()
            )
        );
    END IF;
END $$;
