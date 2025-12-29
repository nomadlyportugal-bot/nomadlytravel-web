-- Create a secure function for owners to get renter details for their bookings only
-- This allows owners to see renter info needed for contracts while maintaining RLS

CREATE OR REPLACE FUNCTION public.get_booking_renter_details(booking_id_param uuid)
RETURNS TABLE (
  id uuid,
  first_name text,
  last_name text,
  email text,
  phone text,
  address text,
  nif text,
  date_of_birth date,
  nationality text,
  driving_license_number text,
  driving_license_expiry date,
  driving_license_country text,
  avatar_url text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verify the caller owns the campervan for this booking
  IF NOT EXISTS (
    SELECT 1 
    FROM public.bookings b
    JOIN public.campervans c ON c.id = b.campervan_id
    WHERE b.id = booking_id_param
      AND c.owner_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Unauthorized: You can only view renter details for your own campervan bookings';
  END IF;

  RETURN QUERY
  SELECT 
    p.id,
    p.first_name,
    p.last_name,
    p.email,
    p.phone,
    p.address,
    p.nif,
    p.date_of_birth,
    p.nationality,
    p.driving_license_number,
    p.driving_license_expiry,
    p.driving_license_country,
    p.avatar_url
  FROM public.profiles p
  JOIN public.bookings b ON b.user_id = p.id
  WHERE b.id = booking_id_param;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_booking_renter_details(uuid) TO authenticated;