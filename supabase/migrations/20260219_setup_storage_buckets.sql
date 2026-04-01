-- Migration pour créer les buckets de stockage et configurer les politiques RLS
-- Indispensable pour l'upload des photos, documents et tours virtuels

-- 1. Création des buckets (si inexistants)
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('campervan-photos', 'campervan-photos', true),
  ('community-photos', 'community-photos', true),
  ('rental-documents', 'rental-documents', false),
  ('virtual-tours', 'virtual-tours', true)
ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public;

-- 2. Politiques pour 'campervan-photos'
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Access' AND tablename = 'objects' AND schemaname = 'storage') THEN
    CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'campervan-photos');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Authenticated users can upload' AND tablename = 'objects' AND schemaname = 'storage') THEN
    CREATE POLICY "Authenticated users can upload" ON storage.objects 
    FOR INSERT TO authenticated WITH CHECK (bucket_id = 'campervan-photos');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Owners can delete their own photos' AND tablename = 'objects' AND schemaname = 'storage') THEN
    CREATE POLICY "Owners can delete their own photos" ON storage.objects 
    FOR DELETE TO authenticated USING (bucket_id = 'campervan-photos' AND (storage.foldername(name))[1] = auth.uid()::text);
  END IF;

  -- 3. 'community-photos'
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Access Community' AND tablename = 'objects' AND schemaname = 'storage') THEN
    CREATE POLICY "Public Access Community" ON storage.objects FOR SELECT USING (bucket_id = 'community-photos');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can upload community photos' AND tablename = 'objects' AND schemaname = 'storage') THEN
    CREATE POLICY "Users can upload community photos" ON storage.objects 
    FOR INSERT TO authenticated WITH CHECK (bucket_id = 'community-photos');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can delete their own community photos' AND tablename = 'objects' AND schemaname = 'storage') THEN
    CREATE POLICY "Users can delete their own community photos" ON storage.objects 
    FOR DELETE TO authenticated USING (bucket_id = 'community-photos' AND (storage.foldername(name))[1] = auth.uid()::text);
  END IF;

  -- 4. 'rental-documents'
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Access limited to authorized users' AND tablename = 'objects' AND schemaname = 'storage') THEN
    CREATE POLICY "Access limited to authorized users" ON storage.objects 
    FOR SELECT TO authenticated USING (bucket_id = 'rental-documents');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Authenticated can upload docs' AND tablename = 'objects' AND schemaname = 'storage') THEN
    CREATE POLICY "Authenticated can upload docs" ON storage.objects 
    FOR INSERT TO authenticated WITH CHECK (bucket_id = 'rental-documents');
  END IF;

  -- 5. 'virtual-tours'
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Access virtual tours' AND tablename = 'objects' AND schemaname = 'storage') THEN
    CREATE POLICY "Public Access virtual tours" ON storage.objects FOR SELECT USING (bucket_id = 'virtual-tours');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Authenticated can upload tours' AND tablename = 'objects' AND schemaname = 'storage') THEN
    CREATE POLICY "Authenticated can upload tours" ON storage.objects 
    FOR INSERT TO authenticated WITH CHECK (bucket_id = 'virtual-tours');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Owners can delete their tours' AND tablename = 'objects' AND schemaname = 'storage') THEN
    CREATE POLICY "Owners can delete their tours" ON storage.objects 
    FOR DELETE TO authenticated USING (bucket_id = 'virtual-tours' AND (storage.foldername(name))[1] = auth.uid()::text);
  END IF;
END $$;
