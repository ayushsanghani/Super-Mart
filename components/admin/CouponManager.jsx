"use client";

import { useState, useEffect } from "react";
import styles from "@/app/admin/admin.module.css";
import CouponModal from "./CouponModal";
import { createClient } from '@/utils/supabase/client';

export default function CouponManager() {
  const [coupons, setCoupons] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/coupons');
      const data = await res.json();
      if (!data.error) setCoupons(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();

    const supabase = createClient();
    const channel = supabase.channel('realtime-admin-coupons')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'coupons' }, () => {
        fetchCoupons();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleAdd = () => {
    setEditingCoupon(null);
    setIsModalOpen(true);
  };

  const handleEdit = (coupon) => {
    setEditingCoupon(coupon);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this coupon?")) {
      const res = await fetch(`/api/admin/coupons/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) fetchCoupons();
      else alert("Failed to delete coupon");
    }
  };

  const handleSave = () => {
    setIsModalOpen(false);
    fetchCoupons();
  };

  if (loading) return <div>Loading coupons...</div>;

  return (
    <div style={{ marginBottom: '40px' }}>
      <div className={styles.pageHeader}>
        <h2>Coupons</h2>
        <button className="btn btn-primary" onClick={handleAdd}>Add Coupon</button>
      </div>

      <table className={styles.table}>
        <thead>
          <tr>
            <th>Code</th>
            <th>Type</th>
            <th>Value</th>
            <th>Limits (Min/Max/Uses)</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {coupons.map(c => (
            <tr key={c.id}>
              <td style={{ fontWeight: 'bold' }}>{c.code}</td>
              <td>{c.discount_type}</td>
              <td>{c.discount_type === 'PERCENTAGE' ? `${c.discount_value}%` : `₹${c.discount_value}`}</td>
              <td style={{ fontSize: '0.85em', color: '#555' }}>
                <div>Min: ₹{c.min_order_value}</div>
                {c.max_discount_amount && <div>Max Disc: ₹{c.max_discount_amount}</div>}
                <div>Used: {c.used_count} / {c.usage_limit || '∞'}</div>
                {c.usage_limit && <div>Remaining: {Math.max(0, c.usage_limit - (c.used_count || 0))}</div>}
              </td>
              <td>
                <span className={`${styles.statusBadge} ${c.is_active ? styles.statusDelivered : styles.statusCancelled}`}>
                  {c.is_active ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={() => handleEdit(c)}>Edit</button>
                  <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem', backgroundColor: '#fee2e2', color: '#b91c1c', borderColor: '#fca5a5' }} onClick={() => handleDelete(c.id)}>Delete</button>
                </div>
              </td>
            </tr>
          ))}
          {coupons.length === 0 && (
            <tr>
              <td colSpan="6" style={{ textAlign: 'center', padding: '24px' }}>No coupons found.</td>
            </tr>
          )}
        </tbody>
      </table>

      <CouponModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSave} 
        coupon={editingCoupon} 
      />
    </div>
  );
}
