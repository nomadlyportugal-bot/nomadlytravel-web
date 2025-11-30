-- Create rental-documents storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('rental-documents', 'rental-documents', true)
ON CONFLICT (id) DO NOTHING;

-- Policy: Public can view rental documents
CREATE POLICY "Public can view rental documents"
ON storage.objects FOR SELECT
USING (bucket_id = 'rental-documents');

-- Policy: Authenticated users can upload rental documents
CREATE POLICY "Authenticated users can upload rental documents"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'rental-documents' 
  AND auth.role() = 'authenticated'
);

-- Policy: Users can delete their own rental documents
CREATE POLICY "Users can delete own rental documents"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'rental-documents' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy: Owners can create contracts for their bookings
CREATE POLICY "Owners can create contracts for their bookings"
ON public.rental_contracts FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.bookings b
    JOIN public.campervans c ON c.id = b.campervan_id
    WHERE b.id = booking_id 
    AND c.owner_id = auth.uid()
  )
);