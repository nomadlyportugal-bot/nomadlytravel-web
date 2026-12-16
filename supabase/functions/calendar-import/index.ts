import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ICalEvent {
  uid: string;
  summary: string;
  startDate: string;
  endDate: string;
}

function parseICalDate(dateStr: string): string | undefined {
  if (!dateStr) return undefined;
  
  // Clean string and find first sequence that looks like a date
  // Handle YYYYMMDD
  const basicMatch = dateStr.match(/(\d{4})(\d{2})(\d{2})/);
  if (basicMatch && !dateStr.includes('-')) {
    return `${basicMatch[1]}-${basicMatch[2]}-${basicMatch[3]}`;
  }
  
  // Handle YYYY-MM-DD
  const dashMatch = dateStr.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (dashMatch) {
    return `${dashMatch[1]}-${dashMatch[2]}-${dashMatch[3]}`;
  }
  
  return undefined;
}

function parseICalContent(icalContent: string): ICalEvent[] {
  const events: ICalEvent[] = [];
  const lines = icalContent.split(/\r?\n/);
  
  let currentEvent: Partial<ICalEvent> | null = null;
  
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    
    // Handle line folding (lines starting with space or tab are continuations)
    while (i + 1 < lines.length && (lines[i + 1].startsWith(' ') || lines[i + 1].startsWith('\t'))) {
      i++;
      line += lines[i].substring(1);
    }
    
    if (line === 'BEGIN:VEVENT') {
      currentEvent = {};
    } else if (line === 'END:VEVENT' && currentEvent) {
      if (currentEvent.startDate && currentEvent.endDate) {
        events.push({
          uid: currentEvent.uid || `auto-${Date.now()}-${events.length}`,
          summary: currentEvent.summary || 'Blocked',
          startDate: currentEvent.startDate,
          endDate: currentEvent.endDate,
        });
      }
      currentEvent = null;
    } else if (currentEvent) {
      const colonIndex = line.indexOf(':');
      if (colonIndex > 0) {
        const keyPart = line.substring(0, colonIndex);
        const value = line.substring(colonIndex + 1);
        const key = keyPart.split(';')[0]; // Remove parameters like VALUE=DATE
        
        switch (key) {
          case 'UID':
            currentEvent.uid = value;
            break;
          case 'SUMMARY':
            currentEvent.summary = value;
            break;
          case 'DTSTART':
            currentEvent.startDate = parseICalDate(value);
            break;
          case 'DTEND':
            const endDate = parseICalDate(value);
            if (endDate) {
              // iCal DTEND is exclusive, so we subtract one day for our inclusive end date
              const date = new Date(endDate);
              date.setDate(date.getDate() - 1);
              currentEvent.endDate = date.toISOString().split('T')[0];
            }
            break;
        }
      }
    }
  }
  
  return events;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { sync_id } = await req.json();

    if (!sync_id) {
      return new Response(JSON.stringify({ error: 'Missing sync_id' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get sync configuration
    const { data: syncConfig, error: syncError } = await supabase
      .from('campervan_calendar_syncs')
      .select('*')
      .eq('id', sync_id)
      .single();

    if (syncError || !syncConfig) {
      console.error('Sync config not found:', syncError);
      return new Response(JSON.stringify({ error: 'Sync config not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log(`Importing calendar for sync ${sync_id}: ${syncConfig.name}`);

    // Fetch iCal content
    let icalContent: string;
    try {
      const response = await fetch(syncConfig.ical_url, {
        headers: {
          'User-Agent': 'Nomadly Calendar Sync/1.0',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      icalContent = await response.text();
    } catch (fetchError: unknown) {
      console.error('Error fetching iCal:', fetchError);
      const errorMessage = fetchError instanceof Error ? fetchError.message : 'Unknown error';
      
      await supabase
        .from('campervan_calendar_syncs')
        .update({
          sync_status: 'error',
          error_message: `Erreur de récupération: ${errorMessage}`,
          updated_at: new Date().toISOString(),
        })
        .eq('id', sync_id);

      return new Response(JSON.stringify({ 
        error: 'Failed to fetch iCal',
        details: errorMessage 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Parse iCal content
    let events: ICalEvent[];
    try {
      events = parseICalContent(icalContent);
      console.log(`Parsed ${events.length} events from iCal`);
    } catch (parseError: unknown) {
      console.error('Error parsing iCal:', parseError);
      const errorMessage = parseError instanceof Error ? parseError.message : 'Unknown parsing error';
      
      await supabase
        .from('campervan_calendar_syncs')
        .update({
          sync_status: 'error',
          error_message: `Erreur de traitement iCal: ${errorMessage}`,
          updated_at: new Date().toISOString(),
        })
        .eq('id', sync_id);

      return new Response(JSON.stringify({ 
        error: 'Failed to parse iCal',
        details: errorMessage 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Delete existing external blocked dates for this sync
    const { error: deleteError } = await supabase
      .from('external_blocked_dates')
      .delete()
      .eq('calendar_sync_id', sync_id);

    if (deleteError) {
      console.error('Error deleting old dates:', deleteError);
    }

    // Filter events to only future dates and insert
    const today = new Date().toISOString().split('T')[0];
    const futureEvents = events.filter(e => e.endDate >= today);
    
    if (futureEvents.length > 0) {
      const blockedDates = futureEvents.map(event => ({
        campervan_id: syncConfig.campervan_id,
        calendar_sync_id: sync_id,
        start_date: event.startDate,
        end_date: event.endDate,
        event_uid: event.uid,
        event_summary: event.summary.substring(0, 255),
      }));

      const { error: insertError } = await supabase
        .from('external_blocked_dates')
        .insert(blockedDates);

      if (insertError) {
        console.error('Error inserting blocked dates:', insertError);
        
        await supabase
          .from('campervan_calendar_syncs')
          .update({
            sync_status: 'error',
            error_message: `Erreur d'insertion: ${insertError.message}`,
            updated_at: new Date().toISOString(),
          })
          .eq('id', sync_id);

        return new Response(JSON.stringify({ 
          error: 'Failed to insert blocked dates',
          details: insertError.message 
        }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    // Update sync status
    await supabase
      .from('campervan_calendar_syncs')
      .update({
        sync_status: 'success',
        last_synced_at: new Date().toISOString(),
        error_message: null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', sync_id);

    console.log(`Successfully imported ${futureEvents.length} events for sync ${sync_id}`);

    return new Response(JSON.stringify({ 
      success: true,
      events_imported: futureEvents.length,
      total_parsed: events.length,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: unknown) {
    console.error('Error in calendar-import:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
