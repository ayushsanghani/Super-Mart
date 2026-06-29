"use client";

import Image from "next/image";
import { useCart } from "./CartContext";
import { useWishlist } from "./WishlistContext";
import styles from "./ProductCard.module.css";

export default function ProductCard({ product }) {
  const { cartItems, addToCart, updateQuantity } = useCart();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
  
  const cartItem = cartItems.find(item => item.id === product.id);
  const qty = cartItem ? cartItem.quantity : 0;
  
  const inStock = product.stock > 0;
  const isWishlisted = isInWishlist(product.id);
  
  const handleAdd = () => {
    if (inStock) addToCart(product, 1);
  };
  
  const handleInc = () => {
    updateQuantity(product.id, qty + 1);
  };
  
  const handleDec = () => {
    updateQuantity(product.id, qty - 1);
  };

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isWishlisted) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product.id);
    }
  };

  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const discountPercent = hasDiscount 
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100) 
    : 0;

  return (
    <div className={styles.card}>
      <div className={styles.imageContainer}>
        <button 
          className={`${styles.wishlistBtn} ${isWishlisted ? styles.wishlisted : ''}`}
          onClick={handleWishlistToggle}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill={isWishlisted ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        </button>

        {!inStock && (
          <span className={styles.stockBadge} data-stock="out">
            Out of Stock
          </span>
        )}
        
        {hasDiscount && (
          <div className={styles.discountBadge}>
            {discountPercent}% OFF
          </div>
        )}

        {product.image ? (
          <Image 
            src={product.image} 
            alt={product.name} 
            fill 
            sizes="(max-width: 480px) 50vw, (max-width: 768px) 33vw, 16vw"
            className={styles.productImg}
            unoptimized={product.image?.startsWith('http')}
          />
        ) : (
          <Image 
            src="/images/placeholder_product.png" 
            alt="Product placeholder" 
            fill 
            sizes="(max-width: 480px) 50vw, (max-width: 768px) 33vw, 16vw"
            className={styles.productImg}
          />
        )}
      </div>
      
      <div className={styles.content}>
        <h3 className={styles.title}>{product.name}</h3>
        
        {product.unit && (
          <div className={styles.unit}>{product.unit}</div>
        )}
        
        <div className={styles.bottomRow}>
          <div className={styles.priceContainer}>
            {hasDiscount ? (
              <>
                <span className={styles.price}>₹{product.discountPrice.toFixed(0)}</span>
                <span className={styles.originalPrice}>₹{product.price.toFixed(0)}</span>
              </>
            ) : (
              <span className={styles.price}>₹{product.price.toFixed(0)}</span>
            )}
          </div>
          
          <div className={styles.actions}>
            {qty === 0 ? (
              <button 
                className={styles.addBtn} 
                onClick={handleAdd}
                disabled={!inStock}
              >
                ADD
              </button>
            ) : (
              <div className={styles.qtyControls}>
                <button className={styles.qtyBtn} onClick={handleDec}>-</button>
                <span className={styles.qtyValue}>{qty}</span>
                <button className={styles.qtyBtn} onClick={handleInc}>+</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
