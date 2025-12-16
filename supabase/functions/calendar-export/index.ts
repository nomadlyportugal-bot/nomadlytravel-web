import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const campervanId = url.searchParams.get('campervan_id');
    const token = url.searchParams.get('token');

    if (!campervanId || !token) {
      return new Response('Missing campervan_id or token', { status: 400 });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Verify token
    const { data: campervan, error: campervanError } = await supabase
      .from('campervans')
      .select('id, name, ical_export_token')
      .eq('id', campervanId)
      .single();

    if (campervanError || !campervan) {
      console.error('Campervan not found:', campervanError);
      return new Response('Campervan not found', { status: 404 });
    }

    if (campervan.ical_export_token !== token) {
      return new Response('Invalid token', { status: 403 });
    }

    // Fetch bookings
    const { data: bookings, error: bookingsError } = await supabase
      .from('bookings')
      .select('id, start_date, end_date, status')
      .eq('campervan_id', campervanId)
      .in('status', ['confirmed', 'in_progress', 'pending']);

    if (bookingsError) {
      console.error('Error fetching bookings:', bookingsError);
    }

    // Fetch manual availability blocks
    const { data: availability, error: availabilityError } = await supabase
      .from('campervan_availability')
      .select('id, start_date, end_date, is_available')
      .eq('campervan_id', campervanId)
      .eq('is_available', false);

    if (availabilityError) {
      console.error('Error fetching availability:', availabilityError);
    }

    // Fetch external blocked dates
    const { data: externalDates, error: externalError } = await supabase
      .from('external_blocked_dates')
      .select('id, start_date, end_date, event_summary')
      .eq('campervan_id', campervanId);

    if (externalError) {
      console.error('Error fetching external dates:', externalError);
    }

    // Generate iCal
    const events: string[] = [];
    const now = new Date();
    const formatDate = (dateStr: string) => dateStr.replace(/-/g, '');
    const uid = (prefix: string, id: string) => `${prefix}-${id}@nomadly.com`;

    // Add bookings
    (bookings || []).forEach((booking) => {
      const endDate = new Date(booking.end_date);
      endDate.setDate(endDate.getDate() + 1);
      const endDateStr = endDate.toISOString().split('T')[0];
      
      events.push(`BEGIN:VEVENT
DTSTART;VALUE=DATE:${formatDate(booking.start_date)}
DTEND;VALUE=DATE:${formatDate(endDateStr)}
SUMMARY:Réservé - Nomadly (${booking.status})
UID:${uid('booking', booking.id)}
DTSTAMP:${now.toISOString().replace(/[-:]/g, '').split('.')[0]}Z
STATUS:CONFIRMED
END:VEVENT`);
    });

    // Add manual blocks
    (availability || []).forEach((block) => {
      const endDate = new Date(block.end_date);
      endDate.setDate(endDate.getDate() + 1);
      const endDateStr = endDate.toISOString().split('T')[0];
      
      events.push(`BEGIN:VEVENT
DTSTART;VALUE=DATE:${formatDate(block.start_date)}
DTEND;VALUE=DATE:${formatDate(endDateStr)}
SUMMARY:Bloqué manuellement - Nomadly
UID:${uid('block', block.id)}
DTSTAMP:${now.toISOString().replace(/[-:]/g, '').split('.')[0]}Z
STATUS:CONFIRMED
END:VEVENT`);
    });

    // Add external blocked dates
    (externalDates || []).forEach((ext) => {
      const endDate = new Date(ext.end_date);
      endDate.setDate(endDate.getDate() + 1);
      const endDateStr = endDate.toISOString().split('T')[0];
      
      events.push(`BEGIN:VEVENT
DTSTART;VALUE=DATE:${formatDate(ext.start_date)}
DTEND;VALUE=DATE:${formatDate(endDateStr)}
SUMMARY:${ext.event_summary || 'Bloqué (externe)'}
UID:${uid('external', ext.id)}
DTSTAMP:${now.toISOString().replace(/[-:]/g, '').split('.')[0]}Z
STATUS:CONFIRMED
END:VEVENT`);
    });

    const icalContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Nomadly//Calendar//FR
CALSCALE:GREGORIAN
METHOD:PUBLISH
X-WR-CALNAME:${campervan.name} - Nomadly
X-WR-TIMEZONE:Europe/Paris
${events.join('\n')}
END:VCALENDAR`;

    console.log(`Generated iCal for campervan ${campervanId}: ${events.length} events`);

    return new Response(icalContent, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': `attachment; filename="${campervan.name}-calendar.ics"`,
      },
    });
  } catch (error: unknown) {
    console.error('Error generating iCal:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
