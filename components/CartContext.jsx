"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [cartId, setCartId] = useState(null);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponTrigger, setCouponTrigger] = useState(0);
  const supabase = createClient();
  const [settings, setSettings] = useState({
    minOrder: 99,
    deliveryCharge: 30,
    freeDeliveryThreshold: 499,
    whatsappNumber: "9265838104"
  });

  useEffect(() => {
    const fetchSettings = () => {
      fetch('/api/settings', { cache: 'no-store' })
        .then(res => res.json())
        .then(data => {
          if (data && !data.error) setSettings(data);
        })
        .catch(console.error);
    };

    fetchSettings();
    const interval = setInterval(fetchSettings, 5000);

    // Realtime settings synchronization
    const channel = supabase.channel('realtime-site-settings')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, (payload) => {
        if (payload.new) {
          setSettings({
            minOrder: Number(payload.new.min_order),
            deliveryCharge: Number(payload.new.delivery_charge),
            freeDeliveryThreshold: Number(payload.new.free_delivery_threshold),
            whatsappNumber: payload.new.whatsapp_number
          });
        }
      })
      .subscribe();

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setUser(session.user);
        loadSupabaseCart(session.user.id);
      } else {
        loadLocalCart();
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) {
        setUser(session.user);
        loadSupabaseCart(session.user.id);
      } else {
        setUser(null);
        setCartId(null);
        loadLocalCart();
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const loadLocalCart = () => {
    const savedCart = localStorage.getItem('supermart-cart') || localStorage.getItem('velenja-cart');
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (error) {
        setCartItems([]);
      }
    }
  };

  const loadSupabaseCart = async (userId) => {
    // Get or create cart
    let { data: cart } = await supabase.from('carts').select('*').eq('user_id', userId).single();
    if (!cart) {
      const { data: newCart } = await supabase.from('carts').insert({ user_id: userId }).select().single();
      cart = newCart;
    }
    setCartId(cart?.id);

    if (cart) {
      const { data: items } = await supabase
        .from('cart_items')
        .select(`
          id,
          quantity,
          product_id,
          products ( id, name, price, discount_price, image_url )
        `)
        .eq('cart_id', cart.id);

      if (items) {
        const formattedItems = items.map(item => ({
          id: item.products.id,
          name: item.products.name,
          price: item.products.price,
          discountPrice: item.products.discount_price,
          image: item.products.image_url,
          quantity: item.quantity,
          cartItemId: item.id
        }));
        setCartItems(formattedItems);
      }
    }
  };

  // Sync to localStorage if guest
  useEffect(() => {
    if (!user) {
      localStorage.setItem('supermart-cart', JSON.stringify(cartItems));
    }
  }, [cartItems, user]);

  const addToCart = async (product, quantity = 1) => {
    let updatedCart = [...cartItems];
    const existing = updatedCart.find(item => item.id === product.id);

    if (existing) {
      existing.quantity += quantity;
      if (user && cartId && existing.cartItemId) {
        await supabase.from('cart_items').update({ quantity: existing.quantity }).eq('id', existing.cartItemId);
      }
    } else {
      const newItem = { ...product, quantity };
      if (user && cartId) {
        const { data } = await supabase.from('cart_items').insert({
          cart_id: cartId,
          product_id: product.id,
          quantity
        }).select().single();
        if (data) newItem.cartItemId = data.id;
      }
      updatedCart.push(newItem);
    }
    setCartItems(updatedCart);
    setIsCartOpen(true);
  };

  const updateQuantity = async (id, quantity) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }

    const updatedCart = cartItems.map(item => {
      if (item.id === id) {
        if (user && cartId && item.cartItemId) {
          supabase.from('cart_items').update({ quantity }).eq('id', item.cartItemId).then();
        }
        return { ...item, quantity };
      }
      return item;
    });
    setCartItems(updatedCart);
  };

  const removeFromCart = async (id) => {
    const item = cartItems.find(i => i.id === id);
    if (user && cartId && item?.cartItemId) {
      await supabase.from('cart_items').delete().eq('id', item.cartItemId);
    }
    setCartItems(prev => prev.filter(i => i.id !== id));
  };

  const clearCart = async () => {
    if (user && cartId) {
      await supabase.from('cart_items').delete().eq('cart_id', cartId);
    }
    setCartItems([]);
  };

  const subtotal = cartItems.reduce((sum, item) => {
    const price = item.discountPrice || item.price;
    return sum + (price * item.quantity);
  }, 0);

  // Recalculate coupon if subtotal changes or realtime event occurs
  useEffect(() => {
    if (appliedCoupon && subtotal > 0) {
      fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: appliedCoupon.code, subtotal })
      }).then(r => r.json()).then(data => {
        if (data.success) setAppliedCoupon(data.coupon);
        else setAppliedCoupon(null);
      }).catch(() => setAppliedCoupon(null));
    }
  }, [subtotal, couponTrigger]);

  // Realtime coupon synchronization
  useEffect(() => {
    const channel = supabase.channel('realtime-user-coupons')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'coupons' }, () => {
        setCouponTrigger(prev => prev + 1);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  const applyCouponCode = async (code) => {
    if (!code) { 
      setAppliedCoupon(null); 
      return { success: true }; 
    }
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotal })
      });
      const data = await res.json();
      if (data.success) {
        setAppliedCoupon(data.coupon);
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (e) {
      return { success: false, error: e.message };
    }
  };

  let deliveryCharge = 0;
  if (subtotal > 0 && subtotal < settings.freeDeliveryThreshold) {
    deliveryCharge = settings.deliveryCharge;
  }

  const discountApplied = appliedCoupon ? appliedCoupon.discount_amount : 0;
  const total = Math.max(0, subtotal - discountApplied) + deliveryCharge;
  const amountToFreeDelivery = settings.freeDeliveryThreshold - subtotal;

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      isCartOpen,
      setIsCartOpen,
      subtotal,
      deliveryCharge,
      discountApplied,
      appliedCoupon,
      applyCouponCode,
      total,
      amountToFreeDelivery,
      settings
    }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
