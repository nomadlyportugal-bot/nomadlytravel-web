-- Create storage bucket for guide images
INSERT INTO storage.buckets (id, name, public)
VALUES ('guides', 'guides', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public read access
CREATE POLICY "Guide images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'guides');

-- Allow authenticated users to upload guide images (admins)
CREATE POLICY "Authenticated users can upload guide images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'guides' AND auth.role() = 'authenticated');

-- Allow authenticated users to update guide images
CREATE POLICY "Authenticated users can update guide images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'guides' AND auth.role() = 'authenticated');

-- Allow authenticated users to delete guide images
CREATE POLICY "Authenticated users can delete guide images"
ON storage.objects FOR DELETE
USING (bucket_id = 'guides' AND auth.role() = 'authenticated');