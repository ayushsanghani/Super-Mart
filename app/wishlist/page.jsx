"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { useWishlist } from "@/components/WishlistContext";
import ProductCard from "@/components/ProductCard";
import styles from "./page.module.css";

export default function WishlistPage() {
  const { wishlistItems, user } = useWishlist();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    // We wait a bit to see if user is being fetched
    const timer = setTimeout(() => {
      if (!user) {
        router.push("/login");
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, [user, router]);

  useEffect(() => {
    const fetchProducts = async () => {
      if (!wishlistItems || wishlistItems.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }
      
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .in('id', wishlistItems);
        
      if (data) {
        setProducts(data);
      }
      setLoading(false);
    };

    fetchProducts();
  }, [wishlistItems, supabase]);

  if (!user && loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading your wishlist...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={styles.emptyContainer}>
        <h2>Please Login</h2>
        <p>You need to be logged in to view your wishlist.</p>
        <Link href="/login" className="btn btn-primary" style={{ marginTop: '20px' }}>
          Login Now
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '100px' }}>
      <div className={styles.header}>
        <h1 className="text-3xl mb-2">My Wishlist</h1>
        <p className="text-muted">
          {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} saved
        </p>
      </div>

      {loading ? (
        <div className={styles.loadingContainer}>
          <div className={styles.spinner}></div>
        </div>
      ) : products.length === 0 ? (
        <div className={styles.emptyContainer}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
          <h2>Your wishlist is empty</h2>
          <p className="text-muted" style={{ marginBottom: '24px' }}>Save items you like and check them out later.</p>
          <Link href="/" className="btn btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className={styles.grid}>
          {products.map(product => (
            <ProductCard key={product.id} product={{
              id: product.id,
              name: product.name,
              description: product.description,
              price: Number(product.price),
              discountPrice: product.discount_price ? Number(product.discount_price) : null,
              image: product.image_url,
              stock: product.stock,
              unit: product.unit
            }} />
          ))}
        </div>
      )}
    </div>
  );
}
