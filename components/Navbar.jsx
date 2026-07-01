"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useCart } from "./CartContext";
import { useWishlist } from "./WishlistContext";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const { cartItems, setIsCartOpen, addToCart, settings } = useCart();
  const { wishlistItems } = useWishlist();
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlistItems.length;
  const cartTotal = cartItems.reduce((sum, item) => sum + ((item.discountPrice || item.price) * item.quantity), 0);

  const router = useRouter();
  const pathname = usePathname();

  if (pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <>
      <header className={`${styles.header} ${pathname.startsWith('/profile') ? styles.profileHeaderHiddenMobile : ''}`}>
        <div className={`container ${styles.navContainer}`}>
          
          {/* MOBILE TOP BAR - Only visible on mobile */}
          <div className={styles.mobileTopBar}>
            
            <Link href="/" className={styles.mobileIconOnly} aria-label="Home">
              <svg width="26" height="26" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 28L4 8H11.5L16 16.5L20.5 8H28L16 28Z" fill="url(#goldGradient)"/>
                <path d="M16 28L20.5 8H28C28 17 23.5 24.5 16 28Z" fill="#10B981"/>
                <defs>
                  <linearGradient id="goldGradient" x1="4" y1="8" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#FDE047"/>
                    <stop offset="1" stopColor="#EAB308"/>
                  </linearGradient>
                </defs>
              </svg>
            </Link>

            <Link href="/" className={styles.mobileLogoContainer}>
              <div className={styles.logo}>
                Velenja <span>Mart</span>
              </div>
            </Link>
            
            <button className={styles.mobileCartBtn} onClick={() => setIsCartOpen(true)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
              {itemCount > 0 && <span className={styles.cartBadge}>{itemCount}</span>}
            </button>
          </div>

          {/* DESKTOP LEFT SECTION */}
          <div className={styles.leftSection}>
            <Link href="/" className={styles.logoContainer}>
              <div className={styles.logo}>
                Velenja <span>Mart</span>
              </div>
              <div className={styles.logoSubtitle}>Same Day Delivery</div>
            </Link>
            
            <div className={styles.locationSelector}>
              <div className={styles.locationTitle}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                Deliver to
              </div>
              <div className={styles.locationAddress}>
                <span>Velenja, Surat</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </div>
            </div>
          </div>
          
          {pathname !== '/search' && (
            <div className={styles.searchContainer}>
              <div 
                className={styles.searchInputWrapper} 
                onClick={() => router.push('/search')}
                style={{ cursor: 'text' }}
              >
                <svg className={styles.searchIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <input 
                  type="text" 
                  placeholder='Search "milk, atta, bread..."' 
                  readOnly
                  className={styles.searchInput}
                  style={{ cursor: 'text' }}
                />
              </div>
            </div>
          )}

          <div className={styles.rightSection}>
            <div className={styles.promoBox}>
              {cartTotal >= (settings?.free_delivery_threshold || 499) ? (
                <>
                  <div className={styles.promoTitle} style={{ color: 'var(--secondary)' }}>FREE Delivery Unlocked</div>
                  <div className={styles.promoSubtitle}>You saved delivery charge</div>
                </>
              ) : (
                <>
                  <div className={styles.promoTitle}>Get FREE delivery</div>
                  <div className={styles.promoSubtitle}>Add items worth ₹{((settings?.free_delivery_threshold || 499) - cartTotal).toFixed(0)}</div>
                </>
              )}
            </div>

            <Link href="/orders" className={styles.iconLink}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <path d="M16 10a4 4 0 0 1-8 0"></path>
              </svg>
              <span>Orders</span>
            </Link>

            <Link href="/profile" className={styles.iconLink}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
              <span>Account</span>
            </Link>

            <Link href="/wishlist" className={styles.iconLink} style={{ position: 'relative' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
              <span>Wishlist</span>
              {wishlistCount > 0 && <span className={styles.wishlistBadge}>{wishlistCount}</span>}
            </Link>
            
            <button 
              className={styles.cartBtn} 
              onClick={() => setIsCartOpen(true)}
              aria-label="Open Cart"
            >
              <div className={styles.cartIconWrapper}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="9" cy="21" r="1"></circle>
                  <circle cx="20" cy="21" r="1"></circle>
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                </svg>
                {itemCount > 0 && <span className={styles.cartBadge}>{itemCount}</span>}
              </div>
              <div className={styles.cartInfo}>
                <span className={styles.cartText}>Cart</span>
                <span className={styles.cartPrice}>₹{cartTotal.toFixed(0)}</span>
              </div>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
