import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
  // Let's use REST API or raw SQL to see publications
  const { data, error } = await supabase.from('site_settings').select('*');
  // To check publication, we might not have direct SQL access through supabase-js unless we have an RPC.
  console.log(data);
}
test();
