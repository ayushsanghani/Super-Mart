"use client";

import React, { useState, useEffect } from "react";
import styles from "../admin.module.css";
import { createClient } from '@/utils/supabase/client';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const supabase = createClient();

  useEffect(() => {
    fetchOrders();

    const channel = supabase.channel('realtime-admin-orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        fetchOrders(); // Refresh orders automatically
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  async function fetchOrders() {
    try {
      const res = await fetch('/api/orders');
      const data = await res.json();
      if (data.success) {
        setOrders(data.orders);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      }
    } catch (err) {
      console.error("Failed to update status");
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Pending': return styles.statusPending;
      case 'Processing': return styles.statusAccepted; // Reuse accepted style
      case 'Shipped': return styles.statusAccepted; // Reuse accepted style
      case 'Delivered': return styles.statusDelivered;
      case 'Cancelled': return styles.statusCancelled;
      default: return '';
    }
  };

  if (loading) return <div>Loading orders...</div>;

  const filteredOrders = orders.filter(o => {
    const displayId = o.id.startsWith('00000000-0000-0000-0000-000000') ? o.id.slice(-6) : o.id.slice(0, 8);
    return displayId.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1>Orders</h1>
      </div>

      <div style={{ marginBottom: '32px' }}>
        <input 
          type="text" 
          placeholder="Search Order ID..." 
          className="input" 
          style={{ maxWidth: '400px' }}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <table className={styles.table}>
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Customer</th>
            <th>Total Amount</th>
            <th>Payment</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {filteredOrders.map(order => (
            <React.Fragment key={order.id}>
              <tr 
                style={{ cursor: 'pointer', backgroundColor: expandedOrderId === order.id ? 'var(--bg-secondary)' : 'inherit' }}
                onClick={(e) => {
                  if (e.target.tagName.toLowerCase() === 'select') return;
                  setExpandedOrderId(expandedOrderId === order.id ? null : order.id);
                }}
              >
                <td>
                  <span style={{ color: 'var(--primary-color)', textDecoration: 'underline' }}>
                    #{order.id.startsWith('00000000-0000-0000-0000-000000') ? order.id.slice(-6) : order.id.slice(0, 8).toUpperCase()}
                  </span>
                </td>
                <td>
                  <div><strong>{order.customerName}</strong></div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{order.customerMobile}</div>
                </td>
                <td>₹{order.totalAmount.toFixed(2)}</td>
                <td>
                  {order.paymentMethod === 'RAZORPAY' ? (
                    <span style={{ color: '#2e7d32', fontWeight: 'bold' }}>Paid</span>
                  ) : (
                    <span>COD</span>
                  )}
                </td>
                <td>
                  <span className={`${styles.statusBadge} ${getStatusClass(order.status)}`}>
                    {order.status}
                  </span>
                </td>
                <td>
                  <select 
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    className="input"
                    style={{ width: 'auto', padding: '8px' }}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
              {expandedOrderId === order.id && (
                <tr style={{ backgroundColor: 'var(--bg-secondary)', borderTop: 'none' }}>
                  <td colSpan="6" style={{ padding: '24px' }}>
                    <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
                      <div style={{ flex: '1 1 300px' }}>
                        <h4 style={{ marginBottom: '12px', color: 'var(--text-primary)' }}>Customer Details</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                          <div><strong style={{ color: 'var(--text-primary)' }}>Name:</strong> {order.customerName}</div>
                          <div><strong style={{ color: 'var(--text-primary)' }}>Mobile:</strong> {order.customerMobile}</div>
                          <div><strong style={{ color: 'var(--text-primary)' }}>Address:</strong> {order.customerAddress || 'N/A'}</div>
                          <div><strong style={{ color: 'var(--text-primary)' }}>Order Date:</strong> {new Date(order.createdAt).toLocaleString()}</div>
                        </div>
                      </div>
                      <div style={{ flex: '2 1 400px' }}>
                        <h4 style={{ marginBottom: '12px', color: 'var(--text-primary)' }}>Order Items</h4>
                        <div style={{ backgroundColor: 'var(--bg-primary)', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                            <thead style={{ backgroundColor: 'var(--bg-secondary)' }}>
                              <tr>
                                <th style={{ padding: '8px 16px', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Product</th>
                                <th style={{ padding: '8px 16px', textAlign: 'center', borderBottom: '1px solid var(--border-color)' }}>Qty</th>
                                <th style={{ padding: '8px 16px', textAlign: 'right', borderBottom: '1px solid var(--border-color)' }}>Price</th>
                                <th style={{ padding: '8px 16px', textAlign: 'right', borderBottom: '1px solid var(--border-color)' }}>Total</th>
                              </tr>
                            </thead>
                            <tbody>
                              {(order.items || []).map((item, idx) => (
                                <tr key={idx}>
                                  <td style={{ padding: '8px 16px', borderBottom: '1px solid var(--border-color)' }}>{item.name}</td>
                                  <td style={{ padding: '8px 16px', textAlign: 'center', borderBottom: '1px solid var(--border-color)' }}>{item.quantity}</td>
                                  <td style={{ padding: '8px 16px', textAlign: 'right', borderBottom: '1px solid var(--border-color)' }}>₹{item.price.toFixed(2)}</td>
                                  <td style={{ padding: '8px 16px', textAlign: 'right', borderBottom: '1px solid var(--border-color)' }}>₹{(item.price * item.quantity).toFixed(2)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          <div style={{ padding: '16px', backgroundColor: 'var(--bg-secondary)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem' }}>
                              <span>Subtotal:</span>
                              <span>₹{(order.totalAmount - (order.deliveryCharge || 0) + (order.discountApplied || 0)).toFixed(2)}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem' }}>
                              <span>Delivery Charge:</span>
                              <span>{(order.deliveryCharge || 0) > 0 ? `₹${order.deliveryCharge.toFixed(2)}` : 'Free'}</span>
                            </div>
                            {order.discountApplied > 0 && (
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--primary-color)' }}>
                                <span>Discount ({order.couponCode || 'Coupon'}):</span>
                                <span>-₹{order.discountApplied.toFixed(2)}</span>
                              </div>
                            )}
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.1rem', marginTop: '12px', borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
                              <span>Grand Total:</span>
                              <span style={{ color: 'var(--primary-color)' }}>₹{order.totalAmount.toFixed(2)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
          {filteredOrders.length === 0 && (
            <tr>
              <td colSpan="6" style={{ textAlign: 'center', padding: '32px' }}>
                No orders found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
