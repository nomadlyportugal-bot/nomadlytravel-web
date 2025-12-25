-- Create invoices table for automatic invoice generation
CREATE TABLE public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number TEXT UNIQUE NOT NULL,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  user_id UUID NOT NULL,
  invoice_type TEXT NOT NULL DEFAULT 'rental',
  
  -- Customer information
  customer_name TEXT NOT NULL,
  customer_email TEXT,
  customer_address TEXT,
  customer_nif TEXT,
  
  -- Financial details
  subtotal NUMERIC NOT NULL,
  tax_rate NUMERIC NOT NULL DEFAULT 23,
  tax_amount NUMERIC NOT NULL,
  total NUMERIC NOT NULL,
  currency TEXT NOT NULL DEFAULT 'EUR',
  
  -- Invoice items as JSONB array
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  
  -- Metadata
  issued_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  pdf_url TEXT,
  status TEXT NOT NULL DEFAULT 'issued',
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index for faster lookups
CREATE INDEX idx_invoices_user_id ON public.invoices(user_id);
CREATE INDEX idx_invoices_booking_id ON public.invoices(booking_id);
CREATE INDEX idx_invoices_invoice_number ON public.invoices(invoice_number);

-- Enable RLS
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own invoices"
ON public.invoices
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all invoices"
ON public.invoices
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Owners can view invoices for their campervan bookings"
ON public.invoices
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM bookings b
    JOIN campervans c ON c.id = b.campervan_id
    WHERE b.id = invoices.booking_id
    AND c.owner_id = auth.uid()
  )
);

-- Trigger for updated_at
CREATE TRIGGER update_invoices_updated_at
BEFORE UPDATE ON public.invoices
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Function to generate sequential invoice number
CREATE OR REPLACE FUNCTION public.generate_invoice_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_year TEXT;
  next_number INTEGER;
  invoice_number TEXT;
BEGIN
  current_year := TO_CHAR(NOW(), 'YYYY');
  
  -- Get the next sequential number for this year
  SELECT COALESCE(MAX(
    CAST(SPLIT_PART(invoice_number, '-', 3) AS INTEGER)
  ), 0) + 1
  INTO next_number
  FROM invoices
  WHERE invoice_number LIKE 'NOMADLY-' || current_year || '-%';
  
  -- Format: NOMADLY-2025-00001
  invoice_number := 'NOMADLY-' || current_year || '-' || LPAD(next_number::TEXT, 5, '0');
  
  RETURN invoice_number;
END;
$$;