-- FINAL STORAGE FIX: Unblock image visibility (Idempotent Version)
-- Applied on 2026-04-11

-- 1. Ensure bucket is public
UPDATE storage.buckets 
SET public = true 
WHERE id = 'guides';

-- 2. Drop ANY conflicting policies
DO $$ 
BEGIN
    DROP POLICY IF EXISTS "Universal Public Read Access" ON storage.objects;
    DROP POLICY IF EXISTS "Public Read Access" ON storage.objects;
    DROP POLICY IF EXISTS "Public Access" ON storage.objects;
    DROP POLICY IF EXISTS "Allow public select" ON storage.objects;
    DROP POLICY IF EXISTS "Admin Upload Access" ON storage.objects;
END $$;

-- 3. Create the most permissive read policy for the 'guides' bucket
CREATE POLICY "Universal Public Read Access" 
ON storage.objects FOR SELECT 
TO public 
USING (bucket_id = 'guides');

-- 4. Ensure authenticated users can still upload
CREATE POLICY "Admin Upload Access" 
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK (bucket_id = 'guides');
