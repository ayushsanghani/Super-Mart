import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function updateSchema() {
  const sql = `
    ALTER TABLE public.orders 
    ADD COLUMN IF NOT EXISTS payment_method text DEFAULT 'COD',
    ADD COLUMN IF NOT EXISTS razorpay_order_id text,
    ADD COLUMN IF NOT EXISTS razorpay_payment_id text,
    ADD COLUMN IF NOT EXISTS razorpay_signature text;
  `;
  
  let { error } = await supabase.rpc('execute_sql', { sql });
  if (error) {
    console.log("execute_sql RPC failed, trying run_sql...", error.message);
    const res = await supabase.rpc('run_sql', { query: sql });
    error = res.error;
  }
  
  if (error) {
    console.error("Failed to execute SQL via RPC:", error.message);
  } else {
    console.log("Successfully added payment columns to orders table.");
  }
}

updateSchema();
