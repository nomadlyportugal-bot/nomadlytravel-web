-- Update the language check constraint for campervan translations
-- Supported languages: English (en), Portuguese (pt), Spanish (es), French (fr), German (de), Dutch (nl), Italian (it)

-- First, drop the old constraint if we can find its name, 
-- or use a DO block to find and replace it
DO $$ 
DECLARE 
    constraint_name TEXT;
BEGIN
    SELECT conname INTO constraint_name
    FROM pg_constraint 
    WHERE conrelid = 'public.campervan_translations'::regclass 
    AND contype = 'c' 
    AND pg_get_constraintdef(oid) LIKE '%language%';

    IF constraint_name IS NOT NULL THEN
        EXECUTE format('ALTER TABLE public.campervan_translations DROP CONSTRAINT %I', constraint_name);
    END IF;
END $$;

-- Add the new updated constraint
ALTER TABLE public.campervan_translations 
ADD CONSTRAINT campervan_translations_language_check 
CHECK (language IN ('en', 'pt', 'es', 'fr', 'de', 'nl', 'it'));
