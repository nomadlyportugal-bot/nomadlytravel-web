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
    console.log('Starting calendar sync job...');

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get all active syncs
    const { data: syncs, error: syncsError } = await supabase
      .from('campervan_calendar_syncs')
      .select('id, name, campervan_id, ical_url')
      .eq('is_active', true);

    if (syncsError) {
      console.error('Error fetching syncs:', syncsError);
      return new Response(JSON.stringify({ error: 'Failed to fetch syncs' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!syncs || syncs.length === 0) {
      console.log('No active syncs found');
      return new Response(JSON.stringify({ 
        success: true, 
        message: 'No active syncs found',
        syncs_processed: 0 
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log(`Found ${syncs.length} active syncs to process`);

    const results: Array<{ sync_id: string; name: string; status: string; error?: string }> = [];

    // Process each sync
    for (const sync of syncs) {
      console.log(`Processing sync: ${sync.name} (${sync.id})`);
      
      try {
        const importUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/calendar-import`;
        
        const response = await fetch(importUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
          },
          body: JSON.stringify({ sync_id: sync.id }),
        });

        const result = await response.json();
        
        if (response.ok) {
          results.push({
            sync_id: sync.id,
            name: sync.name,
            status: 'success',
          });
          console.log(`Sync ${sync.name} completed successfully`);
        } else {
          results.push({
            sync_id: sync.id,
            name: sync.name,
            status: 'error',
            error: result.error || 'Unknown error',
          });
          console.error(`Sync ${sync.name} failed:`, result.error);
        }
      } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        results.push({
          sync_id: sync.id,
          name: sync.name,
          status: 'error',
          error: errorMessage,
        });
        console.error(`Error processing sync ${sync.name}:`, error);
      }
    }

    const successCount = results.filter(r => r.status === 'success').length;
    const errorCount = results.filter(r => r.status === 'error').length;

    console.log(`Sync job completed: ${successCount} success, ${errorCount} errors`);

    return new Response(JSON.stringify({ 
      success: true,
      syncs_processed: syncs.length,
      success_count: successCount,
      error_count: errorCount,
      results,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: unknown) {
    console.error('Error in calendar-sync job:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
