import { createClient } from '@supabase/supabase-js';
const supabase = createClient(process.env.VITE_SUPABASE_URL || '', process.env.VITE_SUPABASE_ANON_KEY || '');
async function main() {
  const { data, error } = await supabase.from('community_posts').select('*').limit(1);
  if (error) console.error("Error:", error);
  else console.log("Columns:", Object.keys(data[0] || {}).join(', '));
}
main();
