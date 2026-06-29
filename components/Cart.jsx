"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useCart } from "./CartContext";
import styles from "./Cart.module.css";

export default function Cart() {
  const { 
    cartItems, 
    isCartOpen, 
    setIsCartOpen, 
    updateQuantity, 
    removeFromCart, 
    subtotal, 
    deliveryCharge, 
    total, 
    amountToFreeDelivery,
    settings
  } = useCart();
  
  const router = useRouter();

  if (!isCartOpen) return null;

  const handleCheckout = () => {
    if (subtotal >= settings.minOrder) {
      setIsCartOpen(false);
      router.push("/checkout");
    }
  };

  return (
    <>
      <div className={styles.overlay} onClick={() => setIsCartOpen(false)}></div>
      <div className={`${styles.cart} ${isCartOpen ? styles.open : ''}`}>
        <div className={styles.header}>
          <h2>Your Cart</h2>
          <button className={styles.closeBtn} onClick={() => setIsCartOpen(false)}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {cartItems.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>🛒</div>
            <p>Your cart is empty</p>
            <button className="btn btn-primary" onClick={() => setIsCartOpen(false)}>
              Start Shopping
            </button>
          </div>
        ) : (
          <>
            <div className={styles.progressContainer}>
              {amountToFreeDelivery > 0 ? (
                <div className={styles.progressMsg}>
                  Add <span>₹{amountToFreeDelivery.toFixed(2)}</span> more for <strong>FREE delivery</strong>
                </div>
              ) : (
                <div className={styles.progressMsgSuccess}>
                  🎉 You've unlocked <strong>FREE delivery!</strong>
                </div>
              )}
              <div className={styles.progressBar}>
                <div 
                  className={styles.progressFill} 
                  style={{ width: `${Math.min(100, (subtotal / settings.freeDeliveryThreshold) * 100)}%` }}
                ></div>
              </div>
            </div>

            <div className={`no-scrollbar ${styles.itemsList}`}>
              {cartItems.map(item => (
                <div key={item.id} className={styles.cartItem}>
                  <div className={styles.itemImage}>
                    {item.image ? (
                      <Image 
                        src={item.image} 
                        alt={item.name} 
                        fill 
                        sizes="72px"
                        style={{ objectFit: 'contain', padding: '4px' }}
                        unoptimized={item.image?.startsWith('http')}
                      />
                    ) : (
                      <Image 
                        src="/images/placeholder_product.png" 
                        alt="Product placeholder" 
                        fill 
                        sizes="72px"
                        style={{ objectFit: 'contain', padding: '4px' }}
                      />
                    )}
                  </div>
                  <div className={styles.itemContent}>
                    <div className={styles.itemHeader}>
                      <h4 className={styles.itemName} title={item.name}>{item.name}</h4>
                      <button className={styles.removeBtn} onClick={() => removeFromCart(item.id)} aria-label="Remove item">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                      </button>
                    </div>
                    <div className={styles.itemFooter}>
                      <div className={styles.itemPrice}>
                        ₹{(item.discountPrice || item.price).toFixed(2)}
                      </div>
                      <div className={styles.qtyControls}>
                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
                        <span>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.footer}>
              <div className={styles.summaryRow}>
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className={styles.summaryRow}>
                <span>Delivery Charge</span>
                <span>{deliveryCharge > 0 ? `₹${deliveryCharge.toFixed(2)}` : 'FREE'}</span>
              </div>
              
              {subtotal < settings.minOrder && (
                <div className={styles.minOrderWarning}>
                  Minimum order amount is ₹{settings.minOrder.toFixed(2)}
                </div>
              )}
              
              <div className={`${styles.summaryRow} ${styles.totalRow}`}>
                <span>Total</span>
                <span>₹{total.toFixed(2)}</span>
              </div>

              <button 
                className={`btn btn-primary ${styles.checkoutBtn}`} 
                disabled={subtotal < settings.minOrder}
                onClick={handleCheckout}
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
