-- Add 'is_for_sale' and 'sale_price' columns to 'campervans' table

ALTER TABLE public.campervans
ADD COLUMN IF NOT EXISTS is_for_sale BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS sale_price NUMERIC;

-- Comment on columns for clarity
COMMENT ON COLUMN public.campervans.is_for_sale IS 'Indicates if the campervan is also for sale';
COMMENT ON COLUMN public.campervans.sale_price IS 'The sale price of the campervan if is_for_sale is true';
