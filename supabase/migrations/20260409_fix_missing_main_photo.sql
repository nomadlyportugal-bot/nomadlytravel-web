-- 📸 Nomadly - Sync Photo Script
-- Fix missing main_photo_url for existing campervans by using their first gallery photo.

UPDATE public.campervans c
SET main_photo_url = (
    SELECT photo_url 
    FROM public.campervan_photos cp 
    WHERE cp.campervan_id = c.id 
    ORDER BY cp.display_order ASC 
    LIMIT 1
)
WHERE (c.main_photo_url IS NULL OR c.main_photo_url = '')
AND EXISTS (
    SELECT 1 
    FROM public.campervan_photos cp 
    WHERE cp.campervan_id = c.id
);
