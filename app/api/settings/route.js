import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

const defaultSettings = {
  minOrder: 99,
  deliveryCharge: 30,
  freeDeliveryThreshold: 499,
  whatsappNumber: "9265838104",
  bannerImage: null
};

export async function GET() {
  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        cookies: {
          getAll() { return cookieStore.getAll() },
          setAll() {}
        }
      }
    );

    const { data, error } = await supabase.from('site_settings').select('*').limit(1).single();
    
    if (error || !data) {
      return NextResponse.json(defaultSettings);
    }

    return NextResponse.json({
      minOrder: Number(data.min_order),
      deliveryCharge: Number(data.delivery_charge),
      freeDeliveryThreshold: Number(data.free_delivery_threshold),
      whatsappNumber: data.whatsapp_number
    });
  } catch (error) {
    console.error('Settings fetch error:', error);
    return NextResponse.json(defaultSettings); // Fail safely to defaults
  }
}

export async function PUT(request) {
  try {
    const data = await request.json();
    
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        cookies: {
          getAll() { return cookieStore.getAll() },
          setAll() {}
        }
      }
    );

    // Fetch the single row ID first
    const { data: existingData } = await supabase.from('site_settings').select('id').limit(1).single();
    
    let result;
    if (existingData && existingData.id) {
      result = await supabase.from('site_settings').update({
        min_order: data.minOrder,
        delivery_charge: data.deliveryCharge,
        free_delivery_threshold: data.freeDeliveryThreshold,
        whatsapp_number: data.whatsappNumber,
        updated_at: new Date().toISOString()
      }).eq('id', existingData.id);
    } else {
      result = await supabase.from('site_settings').insert({
        min_order: data.minOrder,
        delivery_charge: data.deliveryCharge,
        free_delivery_threshold: data.freeDeliveryThreshold,
        whatsapp_number: data.whatsappNumber
      });
    }

    if (result.error) throw result.error;

    return NextResponse.json({ success: true, settings: data });
  } catch (error) {
    console.error('Settings update error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update settings' }, { status: 500 });
  }
}
