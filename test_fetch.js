import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
  const url = 'https://klnkwfuvovktcgdbleix.supabase.co/storage/v1/object/public/public_assets/products/bcbd0745-59bc-482b-8faf-553de477ada9.png';
  const res = await fetch(url);
  console.log('Status:', res.status);
  console.log('Body:', await res.text());
}
test();
