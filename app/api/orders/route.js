import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function GET(request) {
  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        cookies: {
          getAll() { return cookieStore.getAll() },
          setAll(cookiesToSet) {} // Readonly context
        }
      }
    );

    const { data: orders, error } = await supabase
      .from('orders')
      .select('*, order_items(quantity, price, products(name, image_url))')
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Map to expected frontend format
    const formattedOrders = (orders || []).map(o => {
      const parts = (o.shipping_address || '').split(',');
      const parsedName = parts[0]?.trim() || 'Guest';
      const parsedMobile = parts[1]?.trim() || '-';
      const parsedAddressAndNotes = parts.slice(2).join(',').trim();

      const items = (o.order_items || []).map(oi => ({
        name: oi.products?.name || 'Product',
        quantity: oi.quantity,
        price: Number(oi.price),
        image: oi.products?.image_url || null
      }));
      
      const calculatedSubtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      let finalDeliveryCharge = Number(o.delivery_charge || 0);
      
      if (finalDeliveryCharge === 0) {
        const implicitDelivery = Number(o.total_amount) - calculatedSubtotal + Number(o.discount_applied || 0);
        if (implicitDelivery > 0) {
          finalDeliveryCharge = implicitDelivery;
        }
      }

      return {
        id: o.id,
        createdAt: o.created_at,
        customerName: parsedName,
        customerMobile: parsedMobile,
        customerAddress: parsedAddressAndNotes,
        totalAmount: Number(o.total_amount),
        deliveryCharge: finalDeliveryCharge,
        discountApplied: Number(o.discount_applied || 0),
        couponCode: o.coupon_code || null,
        status: o.status ? o.status.charAt(0).toUpperCase() + o.status.slice(1) : 'Pending',
        paymentStatus: o.payment_status || 'pending',
        paymentMethod: o.payment_method || (o.payment_status === 'paid' ? 'RAZORPAY' : 'COD'),
        items: items
      };
    });

    return NextResponse.json({ success: true, orders: formattedOrders });
  } catch (error) {
    console.error('Fetch orders error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch orders' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const data = await request.json();
    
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

    const { data: { user } } = await supabase.auth.getUser();

    // 1. Strict Server-Side Coupon Validation
    if (data.couponCode) {
      const { data: coupon, error: couponError } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', data.couponCode)
        .single();
        
      if (couponError || !coupon) {
        throw new Error("Invalid coupon code");
      }
      if (!coupon.is_active) {
        throw new Error("This coupon is no longer active");
      }
      if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
        throw new Error("This coupon has reached its usage limit");
      }
      
      const now = new Date();
      if (coupon.start_date && new Date(coupon.start_date) > now) {
        throw new Error("This coupon is not active yet");
      }
      if (coupon.end_date && new Date(coupon.end_date) < now) {
        throw new Error("This coupon has expired");
      }
      
      const subtotal = data.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      if (coupon.min_order_value && subtotal < coupon.min_order_value) {
        throw new Error(`Minimum order value of ₹${coupon.min_order_value} required`);
      }
    }

    const paymentMethod = data.paymentMethod || 'COD';
    let razorpayOrderDetails = null;

    if (paymentMethod === 'RAZORPAY') {
      const Razorpay = (await import('razorpay')).default;
      const razorpay = new Razorpay({
        key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });

      const amountInPaise = Math.round(data.totalAmount * 100);
      const rzpOrder = await razorpay.orders.create({
        amount: amountInPaise,
        currency: 'INR',
        receipt: `receipt_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      });
      razorpayOrderDetails = rzpOrder;
    }

    // Prepare insert payload - attempt to include new columns if they exist.
    // If they don't exist in Supabase yet, this might throw an error.
    // We try to gracefully handle it or just rely on the user running the migration.

    // 1.5 Generate completely unique 6-digit packed UUID
    let isUnique = false;
    let newOrderId = '';
    while (!isUnique) {
      const random6 = Math.floor(100000 + Math.random() * 900000).toString();
      newOrderId = `00000000-0000-0000-0000-000000${random6}`;
      const { data: existingOrder } = await supabase.from('orders').select('id').eq('id', newOrderId).maybeSingle();
      if (!existingOrder) {
        isUnique = true;
      }
    }

    const insertPayload = {
      id: newOrderId,
      user_id: user ? user.id : null,
      total_amount: data.totalAmount,
      status: paymentMethod === 'RAZORPAY' ? 'pending' : 'pending',
      payment_status: paymentMethod === 'RAZORPAY' ? 'initiated' : 'pending',
      shipping_address: `${data.customerName}, ${data.customerMobile}, ${data.customerAddress}${data.notes ? ` (Notes: ${data.notes})` : ''}`,
      delivery_charge: data.deliveryCharge || 0,
      discount_applied: data.discountApplied || 0,
      coupon_code: data.couponCode || null,
      payment_method: paymentMethod
    };

    if (razorpayOrderDetails) {
      insertPayload.razorpay_order_id = razorpayOrderDetails.id;
    }

    // 2. Create the order
    let { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert(insertPayload)
      .select()
      .single();

    // Fallback if column 'payment_method' does not exist
    if (orderError && orderError.message && (orderError.message.includes('column') || orderError.message.includes('not exist'))) {
      console.warn("Missing new payment columns in Supabase. Falling back to original payload.");
      const fallbackPayload = {
        id: newOrderId,
        user_id: user ? user.id : null,
        total_amount: data.totalAmount,
        status: 'pending',
        shipping_address: `${data.customerName}, ${data.customerMobile}, ${data.customerAddress}${data.notes ? ` (Notes: ${data.notes})` : ''}`,
        delivery_charge: data.deliveryCharge || 0,
        discount_applied: data.discountApplied || 0,
        coupon_code: data.couponCode || null
      };
      const { data: fallbackData, error: fallbackError } = await supabase
        .from('orders')
        .insert(fallbackPayload)
        .select()
        .single();
        
      if (fallbackError) throw fallbackError;
      orderData = fallbackData;
    } else if (orderError) {
      throw orderError;
    }

    // 3. Create the order items
    if (data.items && data.items.length > 0) {
      const orderItems = data.items.map(item => ({
        order_id: orderData.id,
        product_id: item.id,
        quantity: item.quantity,
        price: item.price
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;
    }

    // 4. Update coupon usage count
    if (data.couponCode) {
      const { data: cData } = await supabase.from('coupons').select('used_count').eq('code', data.couponCode).single();
      if (cData) {
        await supabase.from('coupons').update({ used_count: (cData.used_count || 0) + 1 }).eq('code', data.couponCode);
      }
    }

    return NextResponse.json({ 
      success: true, 
      order: orderData,
      razorpayOrder: razorpayOrderDetails 
    });
  } catch (error) {
    console.error('Order creation error:', error);
    return NextResponse.json({ 
      success: false, 
      error: error.message || error.details || error.hint || 'Failed to create order'
    }, { status: 500 });
  }
}

