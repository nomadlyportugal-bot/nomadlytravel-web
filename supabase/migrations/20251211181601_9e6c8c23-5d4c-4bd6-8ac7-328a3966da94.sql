-- Permettre aux utilisateurs authentifiés d'uploader dans leur dossier
CREATE POLICY "Users can upload their own avatar" 
ON storage.objects 
FOR INSERT 
TO authenticated 
WITH CHECK (
  bucket_id = 'community-photos' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Permettre aux utilisateurs de mettre à jour leurs propres fichiers
CREATE POLICY "Users can update their own files" 
ON storage.objects 
FOR UPDATE 
TO authenticated 
USING (
  bucket_id = 'community-photos' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);