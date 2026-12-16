-- 🚀 Nomadly - Fix TOTAL Stockage & Accès Photos
-- Ce script débloque l'écriture (Upload) et la lecture des photos pour les propriétaires.

-- 1. Forcer le bucket en mode PUBLIC (Pour que les images soient visibles via URL)
UPDATE storage.buckets SET public = true WHERE id = 'campervan-photos';

-- 2. Politique de Visualisation (SELECT)
-- Désormais, le propriétaire peut voir ses propres fiches même si elles sont "Inactives".
DROP POLICY IF EXISTS "Public can view active campervans" ON public.campervans;
CREATE POLICY "Public can view active campervans" ON public.campervans
FOR SELECT USING (is_active = true OR owner_id = auth.uid());

-- 3. Politique de Mise à Jour (UPDATE)
-- Permet au propriétaire d'enregistrer le lien 'main_photo_url'.
DROP POLICY IF EXISTS "Owners can update their own campervans" ON public.campervans;
CREATE POLICY "Owners can update their own campervans" ON public.campervans
FOR UPDATE USING (owner_id = auth.uid())
WITH CHECK (owner_id = auth.uid());

--------------------------------------------------------------------------------
-- 📸 POLITIQUES DE STOCKAGE (STORAGE.OBJECTS) - CRITIQUE POUR L'UPLOAD
--------------------------------------------------------------------------------

-- A. LECTURE : Tout le monde peut voir les photos (Nécessaire pour le site)
DROP POLICY IF EXISTS "Public access to campervan photos" ON storage.objects;
CREATE POLICY "Public access to campervan photos" ON storage.objects
FOR SELECT USING (bucket_id = 'campervan-photos');

-- B. INSERTION (UPLOAD) : Les propriétaires authentifiés peuvent uploader dans LEUR dossier
-- Structure attendue : /campervan-photos/{owner_id}/{campervan_id}/filename
DROP POLICY IF EXISTS "Owners can upload campervan photos" ON storage.objects;
CREATE POLICY "Owners can upload campervan photos" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'campervan-photos' AND 
  (storage.foldername(name))[1] = auth.uid()::text
);

-- C. SUPPRESSION / MODIFICATION : Les propriétaires peuvent gérer leurs propres fichiers
DROP POLICY IF EXISTS "Owners can manage own campervan photos storage" ON storage.objects;
CREATE POLICY "Owners can manage own campervan photos storage" ON storage.objects
FOR ALL TO authenticated
USING (
  bucket_id = 'campervan-photos' AND 
  (storage.foldername(name))[1] = auth.uid()::text
);
