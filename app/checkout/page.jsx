"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useCart } from "@/components/CartContext";
import styles from "./Checkout.module.css";

export default function CheckoutPage() {
  const router = useRouter();
  const { cartItems, subtotal, deliveryCharge, discountApplied, appliedCoupon, applyCouponCode, total, settings, clearCart } = useCart();
  
  const [isClient, setIsClient] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    address: "",
    notes: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const [couponInput, setCouponInput] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Redirect if cart is empty and we're on the client
  useEffect(() => {
    if (isClient && cartItems.length === 0 && !success) {
      router.push("/");
    }
  }, [isClient, cartItems, success, router]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput) return;
    
    setCouponLoading(true);
    setCouponError("");
    const res = await applyCouponCode(couponInput);
    if (!res.success) {
      setCouponError(res.error);
    } else {
      setCouponInput("");
    }
    setCouponLoading(false);
  };

  const handleRemoveCoupon = () => {
    applyCouponCode(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const orderData = {
        customerName: formData.name,
        customerMobile: formData.mobile,
        customerAddress: formData.address,
        notes: formData.notes,
        totalAmount: total,
        deliveryCharge: deliveryCharge,
        discountApplied: discountApplied || 0,
        couponCode: appliedCoupon?.code || null,
        items: cartItems.map(item => ({
          id: item.id,
          name: item.name,
          price: item.discountPrice || item.price,
          quantity: item.quantity,
          image: item.image
        })),
        paymentMethod: paymentMethod
      };

      // 1. Submit to API (Admin Panel)
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });

      const resultData = await res.json();

      if (!res.ok || !resultData.success) {
        throw new Error(resultData.error || "Failed to place order");
      }
      
      if (resultData.success && resultData.order?.id) {
        const existingOrders = JSON.parse(localStorage.getItem('user_orders') || '[]');
        if (!existingOrders.includes(resultData.order.id)) {
          existingOrders.push(resultData.order.id);
          localStorage.setItem('user_orders', JSON.stringify(existingOrders));
        }
      }

      if (paymentMethod === 'RAZORPAY' && resultData.razorpayOrder) {
        const res = await loadRazorpayScript();
        if (!res) {
          alert("Razorpay SDK failed to load. Are you online?");
          setIsSubmitting(false);
          return;
        }
        
        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_T7M8WnmF9w8fRz",
          amount: resultData.razorpayOrder.amount,
          currency: resultData.razorpayOrder.currency,
          name: settings.storeName || "Velenja Mart",
          description: "Order Payment",
          order_id: resultData.razorpayOrder.id,
          handler: async function (response) {
            try {
              const verifyRes = await fetch('/api/payment/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_signature: response.razorpay_signature,
                  order_id: resultData.order.id
                })
              });
              const verifyData = await verifyRes.json();
              if (verifyData.success) {
                finalizeOrderSuccess(resultData.order.id);
              } else {
                alert("Payment verification failed: " + verifyData.error);
                setIsSubmitting(false);
              }
            } catch (err) {
              alert("Payment verification error.");
              setIsSubmitting(false);
            }
          },
          prefill: {
            name: formData.name,
            contact: formData.mobile,
          },
          theme: {
            color: "#3399cc"
          },
          modal: {
            ondismiss: function() {
              setIsSubmitting(false);
            }
          }
        };
        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (response){
          alert("Payment failed: " + response.error.description);
          setIsSubmitting(false);
        });
        rzp.open();
      } else {
        finalizeOrderSuccess(resultData.order?.id);
      }

      function finalizeOrderSuccess(orderId) {
        // 2. Generate WhatsApp Message
        let message = `*New Order - Velenja Mart*\n\n`;
        const displayId = orderId && orderId.startsWith('00000000-0000-0000-0000-000000') ? orderId.slice(-6) : orderId?.slice(0, 8).toUpperCase();
        if (displayId) message += `*Order ID:* #${displayId}\n\n`;
        message += `*Customer Details:*\nName: ${formData.name}\nMobile: ${formData.mobile}\nAddress: ${formData.address}\n`;
        if (formData.notes) message += `Notes: ${formData.notes}\n`;
        message += `\n*Payment Method:*\n${paymentMethod === 'RAZORPAY' ? 'Paid via Razorpay' : 'Cash on Delivery (COD)'}\n`;
        message += `\n*Order Items:*\n`;
        
        cartItems.forEach((item, index) => {
          const price = item.discountPrice || item.price;
          message += `${index + 1}. ${item.name} x ${item.quantity} = ₹${(price * item.quantity).toFixed(2)}\n`;
        });
        
        message += `\nSubtotal: ₹${subtotal.toFixed(2)}\n`;
        if (discountApplied > 0) {
          message += `Discount (${appliedCoupon?.code || 'Coupon'}): -₹${discountApplied.toFixed(2)}\n`;
        }
        message += `Delivery: ₹${deliveryCharge.toFixed(2)}\n`;
        message += `*Total: ₹${total.toFixed(2)}*`;

        const whatsappUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(message)}`;

        // 3. Show Success & Redirect
        setSuccess(true);
        clearCart();
        
        setTimeout(() => {
          window.open(whatsappUrl, '_blank');
          router.push("/orders");
        }, 2000);
      }


    } catch (err) {
      console.error(err);
      alert(err.message || "Something went wrong. Please try again.");
      setIsSubmitting(false);
    }
  };

  if (!isClient) {
    return null; // prevent hydration mismatch
  }

  if (success) {
    return (
      <div className={`container ${styles.container}`}>
        <div className={styles.successState}>
          <div className={styles.successIcon}>✅</div>
          <h2>Order Placed Successfully!</h2>
          <p>Your order has been received and will be processed shortly.</p>
          <p className={styles.redirectText}>Redirecting to WhatsApp to confirm...</p>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return null; // handled by useEffect redirect
  }

  return (
    <div className={`container ${styles.container}`}>
      <div className={styles.header}>
        <h1>Secure Checkout</h1>
      </div>
      
      <div className={styles.checkoutGrid}>
        <div className={styles.formSection}>
          <h2>Delivery Details</h2>
          <p className={styles.sectionSubtitle}>Please fill in your details to ensure smooth delivery.</p>
          <form id="checkout-form" onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formGroup}>
              <label>Full Name *</label>
              <input 
                type="text" 
                name="name" 
                className="input" 
                required 
                value={formData.name} 
                onChange={handleChange} 
                placeholder="e.g. Rahul Kumar"
              />
            </div>
            
            <div className={styles.formGroup}>
              <label>Mobile Number *</label>
              <input 
                type="tel" 
                name="mobile" 
                className="input" 
                required 
                pattern="[0-9]{10}"
                value={formData.mobile} 
                onChange={handleChange} 
                placeholder="10-digit mobile number"
              />
            </div>
            
            <div className={styles.formGroup}>
              <label>Delivery Address *</label>
              <textarea 
                name="address" 
                className="input" 
                required 
                value={formData.address} 
                onChange={handleChange} 
                placeholder="Complete address with landmark"
                rows="3"
              ></textarea>
            </div>
            
            <div className={styles.formGroup}>
              <label>Order Notes (Optional)</label>
              <input 
                type="text" 
                name="notes" 
                className="input" 
                value={formData.notes} 
                onChange={handleChange} 
                placeholder="Any specific instructions?"
              />
            </div>

            <div className={styles.formGroup} style={{ marginTop: '32px' }}>
              <h2 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>Payment Method</h2>
              <p className={styles.sectionSubtitle} style={{ marginBottom: '8px' }}>Choose how you'd like to pay.</p>
              
              <div className={styles.paymentMethodsContainer}>
                <label className={`${styles.paymentCard} ${paymentMethod === 'COD' ? styles.paymentCardActive : ''}`}>
                  <input 
                    type="radio" 
                    name="paymentMethod" 
                    value="COD" 
                    checked={paymentMethod === 'COD'} 
                    onChange={() => setPaymentMethod('COD')}
                  />
                  <div className={styles.paymentCardContent}>
                    <div className={styles.paymentCardTitle}>Cash on Delivery</div>
                    <div className={styles.paymentCardDesc}>Pay when you receive your order</div>
                  </div>
                </label>

                <label className={`${styles.paymentCard} ${paymentMethod === 'RAZORPAY' ? styles.paymentCardActive : ''}`}>
                  <input 
                    type="radio" 
                    name="paymentMethod" 
                    value="RAZORPAY" 
                    checked={paymentMethod === 'RAZORPAY'} 
                    onChange={() => setPaymentMethod('RAZORPAY')}
                  />
                  <div className={styles.paymentCardContent}>
                    <div className={styles.paymentCardTitle}>Pay Online (Razorpay)</div>
                    <div className={styles.paymentCardDesc}>Secure payment via UPI, Cards, NetBanking</div>
                  </div>
                </label>
              </div>
            </div>
          </form>
        </div>
        
        <div className={styles.summarySection}>
          <h2>Order Summary</h2>
          
          <div className={`no-scrollbar ${styles.itemList}`}>
            {cartItems.map((item) => (
              <div key={item.id} className={styles.summaryItem}>
                <div className={styles.itemImageWrapper}>
                  {item.image ? (
                    <Image 
                      src={item.image} 
                      alt={item.name} 
                      fill 
                      sizes="60px"
                      style={{ objectFit: 'contain', padding: '2px' }}
                    />
                  ) : (
                    <Image 
                      src="/images/placeholder_product.png" 
                      alt="Placeholder" 
                      fill 
                      sizes="60px"
                      style={{ objectFit: 'contain', padding: '2px' }}
                    />
                  )}
                </div>
                <div className={styles.itemDetails}>
                  <div className={styles.itemName}>{item.name}</div>
                  <div className={styles.itemQty}>Qty: {item.quantity}</div>
                </div>
                <div className={styles.itemPrice}>
                  ₹{((item.discountPrice || item.price) * item.quantity).toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          <div className={styles.totals}>
            <div className={styles.summaryRow}>
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>

            {appliedCoupon ? (
              <div className={styles.summaryRow} style={{ color: 'var(--primary)' }}>
                <span>Discount ({appliedCoupon.code}) <button onClick={handleRemoveCoupon} style={{ background: 'none', border: 'none', color: 'red', cursor: 'pointer', fontSize: '0.8rem', marginLeft: '4px' }}>Remove</button></span>
                <span>-₹{discountApplied.toFixed(2)}</span>
              </div>
            ) : (
              <div style={{ margin: '16px 0' }}>
                <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: '8px' }}>
                  <input type="text" className="input" placeholder="Coupon Code" value={couponInput} onChange={e => setCouponInput(e.target.value.toUpperCase())} style={{ flex: 1 }} />
                  <button type="submit" className="btn btn-secondary" disabled={couponLoading || !couponInput}>
                    {couponLoading ? '...' : 'Apply'}
                  </button>
                </form>
                {couponError && <div style={{ color: 'red', fontSize: '0.8rem', marginTop: '4px' }}>{couponError}</div>}
              </div>
            )}

            <div className={styles.summaryRow}>
              <span>Delivery Charge</span>
              <span>{deliveryCharge > 0 ? `₹${deliveryCharge.toFixed(2)}` : 'FREE'}</span>
            </div>
            
            <div className={styles.totalRow}>
              <span>Total to Pay</span>
              <span>₹{total.toFixed(2)}</span>
            </div>

            {subtotal < settings.minOrder && (
              <div style={{ color: '#d32f2f', margin: '16px 0', fontSize: '0.9rem', textAlign: 'center', backgroundColor: '#ffebee', padding: '10px', borderRadius: '4px' }}>
                Minimum order amount is <strong>₹{settings.minOrder}</strong>.<br/>Please add ₹{(settings.minOrder - subtotal).toFixed(2)} more to checkout.
              </div>
            )}

            <button 
              type="submit" 
              form="checkout-form"
              className={`btn btn-primary ${styles.submitBtn}`}
              disabled={isSubmitting || subtotal < settings.minOrder}
            >
              {isSubmitting ? 'Processing...' : 'Place Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
