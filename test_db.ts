import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || '';
const SUPABASE_KEY = process.env.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function main() {
   const { data, error } = await supabase.from('campervans').select('id, name, is_public, instant_booking');
   console.log("Vans:", JSON.stringify(data, null, 2));
   console.log("Error:", error);
}

main();
