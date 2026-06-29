"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import ProductCard from "./ProductCard";
import { useCart } from "./CartContext";
import { createClient } from "@/utils/supabase/client";
import styles from "./Storefront.module.css";

export default function Storefront({ categories, products, initialCategoryId }) {
  const [selectedCategoryId, setSelectedCategoryId] = useState(initialCategoryId || null);
  const { settings } = useCart();
  const [activeCoupons, setActiveCoupons] = useState([]);

  useEffect(() => {
    if (initialCategoryId !== undefined) {
      setSelectedCategoryId(initialCategoryId);
    }
  }, [initialCategoryId]);

  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase.from('coupons').select('*').eq('is_active', true);
        if (data) setActiveCoupons(data);
      } catch (error) {
        console.error("Failed to fetch coupons", error);
      }
    };
    fetchCoupons();
  }, []);

  const handleCategorySelect = (id) => {
    setSelectedCategoryId(id === selectedCategoryId ? null : id);
  };

  const displayCategories = selectedCategoryId 
    ? categories.filter(c => c.id === selectedCategoryId)
    : categories;

  return (
    <div className={styles.storefrontContainer}>

      {/* Hero Banner */}
      {!selectedCategoryId && (
        <div className={`container ${styles.heroSection}`}>
          <div className={styles.heroGrid}>
            
            {/* Left Content Column */}
            <div className={styles.heroContent}>
              <div className={styles.heroBadge}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={styles.badgeIcon}><polyline points="20 6 9 17 4 12"></polyline></svg>
                Your Everyday Grocery Partner
              </div>
              
              <h1 className={styles.heroTitleNew}>
                Fresh groceries,<br/>
                <span className={styles.heroTitleHighlight}>delivered same day</span>
              </h1>
              
              <p className={styles.heroDescription}>
                Groceries, daily essentials, snacks & more—delivered<br/>
                from trusted local stores straight to your doorstep.
              </p>
              
              <div className={styles.heroFeaturesRow}>
                <div className={styles.heroFeatureItem}>
                  <div className={styles.featureIcon}><svg viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg></div>
                  <span>Fresh from<br/>local stores</span>
                </div>
                <div className={styles.heroFeatureItem}>
                  <div className={styles.featureIcon}><svg viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg></div>
                  <span>Same day<br/>delivery</span>
                </div>
                <div className={styles.heroFeatureItem}>
                  <div className={styles.featureIcon}><svg viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></svg></div>
                  <span>Easy online<br/>ordering</span>
                </div>
                <div className={styles.heroFeatureItem}>
                  <div className={styles.featureIcon}><svg viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><polyline points="9 12 11 14 15 10"></polyline></svg></div>
                  <span>Fast &<br/>reliable service</span>
                </div>
              </div>
              
              <div className={styles.heroActionsRow}>
                <button 
                  className={styles.heroShopBtn}
                  onClick={(e) => {
                    e.stopPropagation();
                    document.getElementById('shop-categories')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  Shop Now
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                </button>
                <div className={styles.heroSecure}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.secureIcon}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><polyline points="9 12 11 14 15 10"></polyline></svg>
                  100% Secure Payments
                </div>
              </div>
            </div>
            
            {/* Right Image Column */}
            <div className={styles.heroImageCol}>
              <Image 
                src="/velenja_mart_custom_hero.png" 
                alt="Fresh premium groceries, delivered same day" 
                width={1920}
                height={1080}
                quality={90}
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 800px"
                className={styles.heroImageRight} 
                priority 
              />
              
            </div>
          </div>
        </div>
      )}

      {/* Offers For You Section */}
      {!selectedCategoryId && (
        <div className={`container ${styles.offersSection}`}>
          <div className={styles.sectionHeaderFlex}>
            <h2 className={styles.sectionTitle}>Offers For You</h2>
          </div>
          <div className={styles.offersRow}>
            
            {/* Dynamic Coupons from Database */}
            {activeCoupons.map(coupon => (
              <div key={coupon.id} className={`${styles.promoBanner} ${styles.promoCoupon}`}>
                <div className={styles.promoCouponLeft}>
                  <div className={styles.couponBadgeWrapper}>
                    <div className={styles.couponBadgeInner}>
                      <span className={styles.couponBadgeValue}>
                        {coupon.discount_type === 'PERCENTAGE' ? `${coupon.discount_value}%` : `₹${coupon.discount_value}`}
                      </span>
                      <span className={styles.couponBadgeText}>OFF</span>
                    </div>
                    <div className={styles.couponRibbonLeft}></div>
                    <div className={styles.couponRibbonRight}></div>
                  </div>
                  <div className={styles.couponTextContainer}>
                    <h3 className={styles.couponHeading}>
                      Get <span>{coupon.discount_type === 'PERCENTAGE' ? `${coupon.discount_value}% OFF` : `₹${coupon.discount_value} OFF`}</span> on your order
                    </h3>
                    <p className={styles.couponSubText}>Use Coupon Code</p>
                    <div className={styles.couponCodeBox}>{coupon.code}</div>
                  </div>
                </div>
                <div className={styles.promoImageWrapper}>
                  <Image src="/images/promo_basket.png" alt="Groceries Basket" width={240} height={160} className={styles.promoBasketImg} />
                </div>
                {/* Confetti Elements */}
                <div className={`${styles.confetti} ${styles.c1}`}></div>
                <div className={`${styles.confetti} ${styles.c2}`}></div>
                <div className={`${styles.confetti} ${styles.c3}`}></div>
                <div className={`${styles.confetti} ${styles.c4}`}></div>
              </div>
            ))}

            {/* Fallback Static Coupon */}
            {activeCoupons.length === 0 && (
              <div className={`${styles.promoBanner} ${styles.promoCoupon}`}>
                <div className={styles.promoCouponLeft}>
                  <div className={styles.couponBadgeWrapper}>
                    <div className={styles.couponBadgeInner}>
                      <span className={styles.couponBadgeValue}>10%</span>
                      <span className={styles.couponBadgeText}>OFF</span>
                    </div>
                    <div className={styles.couponRibbonLeft}></div>
                    <div className={styles.couponRibbonRight}></div>
                  </div>
                  <div className={styles.couponTextContainer}>
                    <h3 className={styles.couponHeading}>
                      Get <span>10% OFF</span> on your order
                    </h3>
                    <p className={styles.couponSubText}>Use Coupon Code</p>
                    <div className={styles.couponCodeBox}>SAVE10</div>
                  </div>
                </div>
                <div className={styles.promoImageWrapper}>
                  <Image src="/images/promo_basket.png" alt="Groceries Basket" width={240} height={160} className={styles.promoBasketImg} />
                </div>
                {/* Confetti Elements */}
                <div className={`${styles.confetti} ${styles.c1}`}></div>
                <div className={`${styles.confetti} ${styles.c2}`}></div>
                <div className={`${styles.confetti} ${styles.c3}`}></div>
                <div className={`${styles.confetti} ${styles.c4}`}></div>
              </div>
            )}
            
            {/* Free Delivery Offer */}
            <div className={`${styles.promoBanner} ${styles.promoDelivery}`}>
              <div className={styles.promoDeliveryLeft}>
                <div className={styles.deliveryIconCircle}>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="1" y="3" width="15" height="13"></rect>
                    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
                    <circle cx="5.5" cy="18.5" r="2.5"></circle>
                    <circle cx="18.5" cy="18.5" r="2.5"></circle>
                    <path d="M1 10h4M1 14h2" strokeWidth="2"></path>
                  </svg>
                </div>
                <div className={styles.deliveryTextContainer}>
                  <h3 className={styles.deliveryHeading}>FREE DELIVERY</h3>
                  <p className={styles.deliverySubText}>All Velenja Area</p>
                  <p className={styles.deliveryThreshold}>
                    <span>On orders above</span> ₹{settings?.free_delivery_threshold || 499}
                  </p>
                  <button className={styles.shopNowBtn}>Shop Now</button>
                </div>
              </div>
              <div className={styles.promoImageWrapper}>
                <Image src="/images/promo_delivery_guy.png" alt="Delivery Guy" width={180} height={180} className={styles.promoDeliveryImg} />
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Categories Grid (Shop by Category) */}
      <div id="shop-categories" className={`container ${styles.categorySection}`}>
        <div className={styles.categoryGrid}>
          {categories.map((cat) => (
            <div 
              key={cat.id} 
              className={`${styles.categoryCard} ${selectedCategoryId === cat.id ? styles.activeCategory : ''}`}
              onClick={() => handleCategorySelect(cat.id)}
            >
              <div className={styles.catImageWrapper}>
                {cat.image ? (
                  <Image 
                    src={cat.image} 
                    alt={cat.name} 
                    fill
                    sizes="(max-width: 768px) 80px, 120px"
                    className={styles.catImage} 
                  />
                ) : (
                  <div className={styles.catImagePlaceholder}></div>
                )}
              </div>
              <span className={styles.catName}>{cat.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Product Shelves */}
      <div className={`container ${styles.shelvesSection}`}>
        {displayCategories.map(category => {
          const categoryProducts = products.filter(p => p.categoryId === category.id);
          
          if (categoryProducts.length === 0) return null;
          
          return (
            <div key={category.id} className={styles.productShelf}>
              <div className={styles.shelfHeader}>
                <h2 className={styles.shelfTitle}>{category.name}</h2>
                <button 
                  className={styles.seeAllBtn}
                  onClick={() => setSelectedCategoryId(category.id)}
                >
                  View all
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6"></polyline>
                  </svg>
                </button>
              </div>
              
              <div className={styles.shelfGrid}>
                {categoryProducts.slice(0, selectedCategoryId ? undefined : 6).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          );
        })}
        
        {products.length === 0 && (
          <div className={styles.emptyState}>
            <h3>No products available</h3>
            <p>We are restocking our shelves. Check back later!</p>
          </div>
        )}
      </div>

      {/* Trust Section */}
      <div className={styles.trustSectionWrapper}>
        <div className={`container ${styles.trustContainer}`}>
          <div className={styles.trustItem}>
            <div className={styles.trustIcon}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            </div>
            <div className={styles.trustText}>
              <h4>Same Day Delivery</h4>
              <p>Quick delivery at your door</p>
            </div>
          </div>
          <div className={styles.trustItem}>
            <div className={styles.trustIcon}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
            </div>
            <div className={styles.trustText}>
              <h4>Best Prices</h4>
              <p>Best price & offers</p>
            </div>
          </div>
          <div className={styles.trustItem}>
            <div className={styles.trustIcon}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>
            </div>
            <div className={styles.trustText}>
              <h4>Wide Assortment</h4>
              <p>Everything you need</p>
            </div>
          </div>
          <div className={styles.trustItem}>
            <div className={styles.trustIcon}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
            </div>
            <div className={styles.trustText}>
              <h4>Easy Returns</h4>
              <p>Hassle free returns</p>
            </div>
          </div>
          <div className={styles.trustItem}>
            <div className={styles.trustIcon}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
            </div>
            <div className={styles.trustText}>
              <h4>Secure Payment</h4>
              <p>100% secure payments</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
