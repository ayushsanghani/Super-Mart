"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";

const WishlistContext = createContext();

export function WishlistProvider({ children }) {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [user, setUser] = useState(null);
  const supabase = createClient();

  useEffect(() => {
    // Get current user and fetch wishlist
    const initWishlist = async () => {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      setUser(currentUser);
      
      if (currentUser) {
        await fetchWishlist(currentUser.id);
      }
    };

    initWishlist();

    // Listen for auth state changes
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setUser(session.user);
        fetchWishlist(session.user.id);
      } else {
        setUser(null);
        setWishlistItems([]);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [supabase]);

  useEffect(() => {
    if (!user) return;

    // Subscribe to realtime updates for this user's wishlist
    const channel = supabase.channel(`wishlist_realtime_${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'wishlist',
          filter: `user_id=eq.${user.id}`
        },
        () => {
          fetchWishlist(user.id);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, supabase]);

  const fetchWishlist = async (userId) => {
    const { data, error } = await supabase
      .from('wishlist')
      .select('product_id')
      .eq('user_id', userId);
      
    if (!error && data) {
      setWishlistItems(data.map(item => item.product_id));
    } else if (error) {
      console.error('Error fetching wishlist:', error.message || JSON.stringify(error));
    }
  };

  const addToWishlist = async (productId) => {
    if (!user) {
      window.location.href = '/login';
      return;
    }
    
    // Optimistic update
    if (!wishlistItems.includes(productId)) {
      setWishlistItems(prev => [...prev, productId]);
    }
    
    const { error } = await supabase
      .from('wishlist')
      .insert({ user_id: user.id, product_id: productId });
      
    if (error) {
      console.error('Error adding to wishlist:', error.message || JSON.stringify(error));
      // Revert optimistic update on error
      fetchWishlist(user.id);
    }
  };

  const removeFromWishlist = async (productId) => {
    if (!user) return;
    
    // Optimistic update
    setWishlistItems(prev => prev.filter(id => id !== productId));
    
    const { error } = await supabase
      .from('wishlist')
      .delete()
      .match({ user_id: user.id, product_id: productId });
      
    if (error) {
      console.error('Error removing from wishlist:', error.message || JSON.stringify(error));
      // Revert optimistic update on error
      fetchWishlist(user.id);
    }
  };

  const isInWishlist = (productId) => {
    return wishlistItems.includes(productId);
  };

  return (
    <WishlistContext.Provider value={{
      wishlistItems,
      addToWishlist,
      removeFromWishlist,
      isInWishlist,
      user
    }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  return useContext(WishlistContext);
}
