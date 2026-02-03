-- Fix: Qualify gen_random_bytes with extensions schema
-- The pgcrypto extension is installed in 'extensions' schema, not 'public'

CREATE OR REPLACE FUNCTION public.generate_referral_code()
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_code text;
BEGIN
  LOOP
    -- Use extensions.gen_random_bytes instead of gen_random_bytes
    v_code := upper(substring(encode(extensions.gen_random_bytes(6), 'hex') from 1 for 8));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.referral_codes WHERE code = v_code);
  END LOOP;
  RETURN v_code;
END;
$function$;