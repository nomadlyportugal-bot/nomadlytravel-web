-- Correction de la politique d'upload pour permettre l'écrasement (upsert) des avatars
-- Bucket: community-photos

DO $$
BEGIN
  -- Ajout de la politique UPDATE pour les utilisateurs connectés sur leurs propres fichiers
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can update their own community photos' AND tablename = 'objects' AND schemaname = 'storage') THEN
    CREATE POLICY "Users can update their own community photos" ON storage.objects 
    FOR UPDATE TO authenticated USING (bucket_id = 'community-photos' AND (storage.foldername(name))[1] = auth.uid()::text);
  END IF;
  
  -- S'assurer que DELETE est aussi bien configuré (au cas où)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can delete their own community photos' AND tablename = 'objects' AND schemaname = 'storage') THEN
    CREATE POLICY "Users can delete their own community photos" ON storage.objects 
    FOR DELETE TO authenticated USING (bucket_id = 'community-photos' AND (storage.foldername(name))[1] = auth.uid()::text);
  END IF;
END $$;
