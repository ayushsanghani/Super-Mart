import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function createAdmin() {
  const email = 'admin@supermart.com';
  const password = 'SuperMartAdminSecure#2026';
  
  console.log(`Attempting to create admin account: ${email}`);
  
  const { data, error } = await supabase.auth.signUp({
    email: email,
    password: password,
    options: {
      data: {
        full_name: 'Super Mart Admin',
      }
    }
  });

  if (error) {
    console.error('Failed to create admin:', error.message);
  } else {
    console.log('Admin account successfully created in Supabase!');
    console.log('Email:', email);
    console.log('Password:', password);
  }
}

createAdmin();
