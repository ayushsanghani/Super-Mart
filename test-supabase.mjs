import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://klnkwfuvovktcgdbleix.supabase.co';
const supabaseKey = 'sb_publishable_vxtTEArIdKYI6HNFfwHDHQ_xQP0HhO8';
const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
  console.log("Checking coupons table...");
  const { data: coupons, error: cErr } = await supabase.from('coupons').select('*').limit(1);
  if (cErr) console.error("Coupons error:", cErr.message);
  else console.log("Coupons data:", coupons);

  console.log("Checking offers table...");
  const { data: offers, error: oErr } = await supabase.from('offers').select('*').limit(1);
  if (oErr) console.error("Offers error:", oErr.message);
  else console.log("Offers data:", offers);
}

test();
