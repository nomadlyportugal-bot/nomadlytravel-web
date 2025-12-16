-- Add ical_export_token to campervans
ALTER TABLE public.campervans 
ADD COLUMN IF NOT EXISTS ical_export_token TEXT DEFAULT encode(gen_random_bytes(32), 'hex');

-- Create campervan_calendar_syncs table
CREATE TABLE public.campervan_calendar_syncs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campervan_id UUID NOT NULL REFERENCES public.campervans(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  ical_url TEXT NOT NULL,
  last_synced_at TIMESTAMPTZ,
  sync_status TEXT DEFAULT 'pending',
  error_message TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create external_blocked_dates table
CREATE TABLE public.external_blocked_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campervan_id UUID NOT NULL REFERENCES public.campervans(id) ON DELETE CASCADE,
  calendar_sync_id UUID REFERENCES public.campervan_calendar_syncs(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  event_uid TEXT,
  event_summary TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.campervan_calendar_syncs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.external_blocked_dates ENABLE ROW LEVEL SECURITY;

-- RLS policies for campervan_calendar_syncs
CREATE POLICY "Owners can manage their calendar syncs"
ON public.campervan_calendar_syncs FOR ALL
USING (EXISTS (
  SELECT 1 FROM public.campervans c
  WHERE c.id = campervan_calendar_syncs.campervan_id
  AND c.owner_id = auth.uid()
));

CREATE POLICY "Admins can view all calendar syncs"
ON public.campervan_calendar_syncs FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS policies for external_blocked_dates
CREATE POLICY "Owners can view their external blocked dates"
ON public.external_blocked_dates FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.campervans c
  WHERE c.id = external_blocked_dates.campervan_id
  AND c.owner_id = auth.uid()
));

CREATE POLICY "System can manage external blocked dates"
ON public.external_blocked_dates FOR ALL
USING (true);

-- Create index for performance
CREATE INDEX idx_calendar_syncs_campervan ON public.campervan_calendar_syncs(campervan_id);
CREATE INDEX idx_external_blocked_dates_campervan ON public.external_blocked_dates(campervan_id);
CREATE INDEX idx_external_blocked_dates_dates ON public.external_blocked_dates(start_date, end_date);