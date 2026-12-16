-- Function to check campervan availability across bookings and manual blocks
CREATE OR REPLACE FUNCTION public.check_campervan_availability(
  p_campervan_id UUID,
  p_start_date DATE,
  p_end_date DATE
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_conflict_exists BOOLEAN;
BEGIN
  -- 1. Check for overlapping CONFIRMED or PENDING (less than 30m old) bookings
  SELECT EXISTS (
    SELECT 1 FROM public.bookings
    WHERE campervan_id = p_campervan_id
      AND status IN ('confirmed', 'pending') -- We consider pending as 'blocked'
      AND (
        (start_date, end_date) OVERLAPS (p_start_date, p_end_date)
      )
      -- Optional: Handle the 30m expiration logic if pending
      AND (
        status != 'pending' 
        OR created_at > (NOW() - INTERVAL '30 minutes')
      )
  ) INTO v_conflict_exists;

  IF v_conflict_exists THEN
    RETURN FALSE;
  END IF;

  -- 2. Check for manual availability blocks (is_available = false)
  SELECT EXISTS (
    SELECT 1 FROM public.campervan_availability
    WHERE campervan_id = p_campervan_id
      AND is_available = FALSE
      AND (
        (start_date, end_date) OVERLAPS (p_start_date, p_end_date)
      )
  ) INTO v_conflict_exists;

  IF v_conflict_exists THEN
    RETURN FALSE;
  END IF;

  -- No conflicts found
  RETURN TRUE;
END;
$$;

-- Grant access to authenticated users
GRANT EXECUTE ON FUNCTION public.check_campervan_availability(UUID, DATE, DATE) TO authenticated;
GRANT EXECUTE ON FUNCTION public.check_campervan_availability(UUID, DATE, DATE) TO anon;
