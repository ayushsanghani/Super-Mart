import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function POST(request) {
  try {
    const data = await request.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id } = data;

    const secret = process.env.RAZORPAY_KEY_SECRET;

    // Verify signature
    const shasum = crypto.createHmac('sha256', secret);
    shasum.update(`${razorpay_order_id}|${razorpay_payment_id}`);
    const digest = shasum.digest('hex');

    if (digest !== razorpay_signature) {
      return NextResponse.json({ success: false, error: 'Transaction is not legit!' }, { status: 400 });
    }

    // Connect to Supabase
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        cookies: {
          getAll() { return cookieStore.getAll() },
          setAll(cookiesToSet) {}
        }
      }
    );

    // Update order in Supabase
    // We try to update new columns. If they don't exist, we fallback to updating just the status.
    const updatePayload = {
      status: 'processing',
      payment_status: 'paid',
      razorpay_payment_id: razorpay_payment_id,
      razorpay_signature: razorpay_signature
    };

    const { error } = await supabase
      .from('orders')
      .update(updatePayload)
      .eq('id', order_id);

    if (error && (error.message.includes('column') || error.message.includes('not exist'))) {
      console.warn("Falling back to update only status since payment columns don't exist.");
      const { error: fallbackError } = await supabase
        .from('orders')
        .update({
          status: 'processing',
          payment_status: 'paid'
        })
        .eq('id', order_id);
        
      if (fallbackError) throw fallbackError;
    } else if (error) {
      throw error;
    }

    return NextResponse.json({ success: true, message: 'Payment verified successfully' });
  } catch (error) {
    console.error('Payment verification error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Payment verification failed' }, { status: 500 });
  }
}
