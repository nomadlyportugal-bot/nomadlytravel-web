-- Create pricing periods table for seasonal/special pricing
CREATE TABLE IF NOT EXISTS public.campervan_pricing_periods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campervan_id UUID NOT NULL REFERENCES public.campervans(id) ON DELETE CASCADE,
  period_name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  price_per_day NUMERIC NOT NULL CHECK (price_per_day > 0),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT valid_date_range CHECK (end_date >= start_date)
);

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_pricing_campervan ON public.campervan_pricing_periods(campervan_id);
CREATE INDEX IF NOT EXISTS idx_pricing_dates ON public.campervan_pricing_periods(start_date, end_date);

-- Enable RLS
ALTER TABLE public.campervan_pricing_periods ENABLE ROW LEVEL SECURITY;

-- Owners can manage their campervan pricing
CREATE POLICY "Owners can manage pricing"
ON public.campervan_pricing_periods
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.campervans
    WHERE campervans.id = campervan_pricing_periods.campervan_id
    AND campervans.owner_id = auth.uid()
  )
);

-- Everyone can view pricing for active campervans
CREATE POLICY "Public can view pricing"
ON public.campervan_pricing_periods
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.campervans
    WHERE campervans.id = campervan_pricing_periods.campervan_id
    AND campervans.is_active = true
  )
);

-- Function to get price for a specific date
CREATE OR REPLACE FUNCTION public.get_campervan_price(
  p_campervan_id UUID,
  p_date DATE
) RETURNS NUMERIC AS $$
DECLARE
  v_period_price NUMERIC;
  v_base_price NUMERIC;
BEGIN
  -- Check if there's a special period for this date
  SELECT price_per_day INTO v_period_price
  FROM public.campervan_pricing_periods
  WHERE campervan_id = p_campervan_id
    AND p_date BETWEEN start_date AND end_date
  LIMIT 1;
  
  -- If found, return period price
  IF v_period_price IS NOT NULL THEN
    RETURN v_period_price;
  END IF;
  
  -- Otherwise, return base price
  SELECT price_per_day INTO v_base_price
  FROM public.campervans
  WHERE id = p_campervan_id;
  
  RETURN v_base_price;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public;

-- Extend campervan_features table for paid/free options
ALTER TABLE public.campervan_features 
ADD COLUMN IF NOT EXISTS is_paid BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS price_per_day NUMERIC DEFAULT 0 CHECK (price_per_day >= 0),
ADD COLUMN IF NOT EXISTS icon TEXT;