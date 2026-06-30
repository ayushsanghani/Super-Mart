"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/utils/supabase/client";
import styles from "./Orders.module.css";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const savedOrderIds = JSON.parse(localStorage.getItem('user_orders') || '[]');
        
        if (savedOrderIds.length === 0) {
          setOrders([]);
          setIsLoading(false);
          return;
        }

        const res = await fetch('/api/orders/user', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ orderIds: savedOrderIds }),
        });

        const data = await res.json();
        if (data.success) {
          setOrders(data.orders);
        } else {
          console.error("Failed to fetch orders:", data.error);
        }
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();

    const supabase = createClient();
    const channel = supabase.channel('realtime-user-orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        fetchOrders();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const formatDate = (dateString) => {
    const options = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Intl.DateTimeFormat('en-IN', options).format(new Date(dateString));
  };

  const renderTracker = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'cancelled') {
      return (
        <div className={styles.cancelledAlert}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>
          Order Cancelled
        </div>
      );
    }

    const steps = ['Placed', 'Processing', 'Shipped', 'Delivered'];
    
    let currentIndex = 0;
    if (s === 'processing' || s === 'accepted') currentIndex = 1;
    if (s === 'shipped') currentIndex = 2;
    if (s === 'delivered') currentIndex = 3;

    const progressRatio = currentIndex / (steps.length - 1);

    return (
      <div className={styles.trackerContainer}>
        <div className={styles.trackerWrapper}>
          <div 
            className={`${styles.trackerProgress} ${currentIndex < 3 ? styles.pulse : ''}`} 
            style={{ '--progress-ratio': progressRatio }}
          ></div>
          
          {steps.map((step, idx) => {
            const isCompleted = idx <= currentIndex;
            const isActive = idx === currentIndex && currentIndex < 3;
            
            let icon;
            if (idx === 0) icon = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>;
            if (idx === 1) icon = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>;
            if (idx === 2) icon = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>;
            if (idx === 3) icon = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>;

            return (
              <div key={step} className={`${styles.step} ${isCompleted ? styles.completed : ''} ${isActive ? styles.active : ''}`}>
                <div className={styles.stepIcon}>
                  {icon}
                </div>
                <div className={styles.stepLabel}>{step}</div>
              </div>
            )
          })}
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <h1>Your Orders</h1>
          <p>Loading your recent orders...</p>
        </div>
        <div className={styles.loader}>
          <div className={styles.spinner}></div>
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Your Orders</h1>
        <p>Track and view your recent purchases</p>
      </div>

      {orders.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>🛍️</div>
          <h2>No orders yet</h2>
          <p>Looks like you haven't placed any orders yet. Start shopping to see them here!</p>
          <Link href="/" className={styles.shopBtn}>
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className={styles.ordersGrid}>
          {orders.map((order) => {
            const items = JSON.parse(order.items || '[]');
            const displayId = order.id.startsWith('00000000-0000-0000-0000-000000') 
              ? order.id.slice(-6) 
              : order.id.slice(0, 8).toUpperCase();
            
            // Determine badges
            const statusLower = (order.status || '').toLowerCase();
            const paymentLower = (order.paymentStatus || '').toLowerCase();
            
            let statusBadgeClass = styles.badgeDefault;
            if (statusLower === 'pending') statusBadgeClass = styles.badgePending;
            else if (statusLower === 'processing' || statusLower === 'accepted') statusBadgeClass = styles.badgeProcessing;
            else if (statusLower === 'shipped') statusBadgeClass = styles.badgeShipped;
            else if (statusLower === 'delivered') statusBadgeClass = styles.badgeDelivered;
            else if (statusLower === 'cancelled') statusBadgeClass = styles.badgeCancelled;

            let paymentBadgeClass = styles.badgeDefault;
            if (paymentLower === 'paid') paymentBadgeClass = styles.badgePaid;
            else if (paymentLower === 'unpaid' || paymentLower === 'pending') paymentBadgeClass = styles.badgeUnpaid;
            else paymentBadgeClass = styles.badgeCOD;

            return (
              <div key={order.id} className={styles.orderCard}>
                <div className={styles.orderHeader}>
                  <div className={styles.orderHeaderLeft}>
                    <div className={styles.orderId}>Order #{displayId}</div>
                    <div className={styles.orderDate}>{formatDate(order.createdAt)}</div>
                  </div>
                  <div className={styles.orderBadges}>
                    <span className={`${styles.badge} ${statusBadgeClass}`}>
                      {order.status || 'Pending'}
                    </span>
                    <span className={`${styles.badge} ${paymentBadgeClass}`}>
                      {paymentLower === 'paid' ? 'Paid' : 'COD'}
                    </span>
                  </div>
                </div>

                {renderTracker(order.status)}

                <div className={styles.orderDetails}>
                  
                  {/* Customer Information Section */}
                  <div className={styles.infoSection}>
                    <h3 className={styles.sectionTitle}>Customer Information</h3>
                    <div className={styles.infoContent}>
                      <div className={styles.infoRow}>
                        <span className={styles.infoLabel}>Name:</span>
                        <span className={styles.infoValue}><strong>{order.customerName}</strong></span>
                      </div>
                      <div className={styles.infoRow}>
                        <span className={styles.infoLabel}>Phone:</span>
                        <span className={styles.infoValue}>{order.customerMobile}</span>
                      </div>
                      <div className={styles.infoRow}>
                        <span className={styles.infoLabel}>Address:</span>
                        <span className={styles.infoValue}>{order.customerAddress}</span>
                      </div>
                      {order.notes && (
                        <div className={styles.infoRow}>
                          <span className={styles.infoLabel}>Note:</span>
                          <span className={styles.infoValue}><em>{order.notes}</em></span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Products Information Section */}
                  <div className={styles.infoSection}>
                    <h3 className={styles.sectionTitle}>Product Information</h3>
                    <div className={styles.itemList}>
                      {items.map((item, idx) => (
                        <div key={idx} className={styles.item}>
                          <div className={styles.itemImageWrapper}>
                            <Image 
                              src={item.image || "/images/placeholder_product.png"} 
                              alt={item.name} 
                              fill
                              sizes="60px"
                              style={{ objectFit: 'contain', padding: '4px' }}
                            />
                          </div>
                          <div className={styles.itemDetailsText}>
                            <div className={styles.itemName}>{item.name}</div>
                            <div className={styles.itemMeta}>
                              <span className={styles.itemQuantity}>Qty: {item.quantity}</span>
                              <span className={styles.itemUnitPrice}>@ ₹{Number(item.price).toFixed(2)}</span>
                            </div>
                          </div>
                          <div className={styles.itemTotal}>
                            ₹{(item.price * item.quantity).toFixed(2)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Pricing Breakdown Section */}
                  <div className={styles.infoSection}>
                    <h3 className={styles.sectionTitle}>Pricing Breakdown</h3>
                    <div className={styles.pricingSummary}>
                      <div className={styles.summaryRow}>
                        <span className={styles.summaryLabel}>Subtotal ({items.reduce((a, b) => a + b.quantity, 0)} items)</span>
                        <span className={styles.summaryValue}>₹{(order.totalAmount - (order.deliveryCharge || 0) + (order.discountApplied || 0)).toFixed(2)}</span>
                      </div>
                      
                      {order.discountApplied > 0 && (
                        <div className={`${styles.summaryRow} ${styles.discountRow}`}>
                          <span className={styles.summaryLabel}>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                          <span className={styles.summaryValue}>-₹{order.discountApplied.toFixed(2)}</span>
                        </div>
                      )}
                      
                      <div className={styles.summaryRow}>
                        <span className={styles.summaryLabel}>Delivery Charge</span>
                        <span className={styles.summaryValue}>{(order.deliveryCharge || 0) > 0 ? `₹${order.deliveryCharge.toFixed(2)}` : 'Free'}</span>
                      </div>
                      
                      <div className={styles.grandTotalRow}>
                        <span className={styles.totalLabel}>Grand Total</span>
                        <span className={styles.totalValue}>₹{order.totalAmount.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
