-- Create campervan photos storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('campervan-photos', 'campervan-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Policy: Anyone can view campervan photos (public bucket)
CREATE POLICY "Campervan photos are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'campervan-photos');

-- Policy: Authenticated users can upload photos to their campervans
CREATE POLICY "Users can upload campervan photos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'campervan-photos' 
  AND auth.role() = 'authenticated'
);

-- Policy: Users can update photos for campervans they own
CREATE POLICY "Users can update own campervan photos"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'campervan-photos'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy: Users can delete photos for campervans they own
CREATE POLICY "Users can delete own campervan photos"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'campervan-photos'
  AND auth.uid()::text = (storage.foldername(name))[1]
);