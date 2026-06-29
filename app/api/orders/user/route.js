import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function POST(request) {
  try {
    const data = await request.json();
    const { orderIds } = data;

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

    let query = supabase
      .from('orders')
      .select('*, order_items(quantity, price, products(name, image_url))')
      .order('created_at', { ascending: false });

    if (user) {
      // If logged in, fetch all their orders
      query = query.eq('user_id', user.id);
    } else if (Array.isArray(orderIds) && orderIds.length > 0) {
      // If guest, fetch specific order IDs
      query = query.in('id', orderIds);
    } else {
      // Guest with no order IDs
      return NextResponse.json({ success: true, orders: [] });
    }

    const { data: ordersData, error } = await query;

    if (error) throw error;

    const formattedOrders = (ordersData || []).map(order => {
      // Parse shipping address
      const parts = (order.shipping_address || '').split(',');
      const customerName = parts[0]?.trim() || 'Guest';
      const customerMobile = parts[1]?.trim() || '-';
      const addressAndNotes = parts.slice(2).join(',').trim();
      
      const items = (order.order_items || []).map(oi => ({
        name: oi.products?.name || 'Product',
        quantity: oi.quantity,
        price: Number(oi.price),
        image: oi.products?.image_url || null
      }));
      
      const calculatedSubtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      let finalDeliveryCharge = Number(order.delivery_charge || 0);
      
      if (finalDeliveryCharge === 0) {
        const implicitDelivery = Number(order.total_amount) - calculatedSubtotal + Number(order.discount_applied || 0);
        if (implicitDelivery > 0) {
          finalDeliveryCharge = implicitDelivery;
        }
      }

      return {
        id: order.id,
        createdAt: order.created_at,
        customerName,
        customerMobile,
        customerAddress: addressAndNotes,
        totalAmount: Number(order.total_amount),
        deliveryCharge: finalDeliveryCharge,
        discountApplied: Number(order.discount_applied || 0),
        couponCode: order.coupon_code || null,
        items: JSON.stringify(items),
        status: order.status === 'pending' ? 'Pending' :
                order.status === 'accepted' ? 'Accepted' :
                order.status === 'delivered' ? 'Delivered' :
                order.status === 'cancelled' ? 'Cancelled' : order.status,
        paymentStatus: order.payment_status || 'pending',
        paymentMethod: order.payment_method || (order.payment_status === 'paid' ? 'RAZORPAY' : 'COD')
      };
    });

    return NextResponse.json({ success: true, orders: formattedOrders });
  } catch (error) {
    console.error('Fetch user orders error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch user orders' }, { status: 500 });
  }
}
