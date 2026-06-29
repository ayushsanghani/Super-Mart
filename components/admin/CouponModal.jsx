"use client";

import { useState, useEffect } from "react";

export default function CouponModal({ isOpen, onClose, onSave, coupon = null }) {
  const [formData, setFormData] = useState({
    code: "",
    discount_type: "PERCENTAGE",
    discount_value: "",
    min_order_value: "0",
    max_discount_amount: "",
    usage_limit: "",
    expiry_date: "",
    is_active: true
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      if (coupon) {
        setFormData({
          code: coupon.code || "",
          discount_type: coupon.discount_type || "PERCENTAGE",
          discount_value: coupon.discount_value || "",
          min_order_value: coupon.min_order_value || "0",
          max_discount_amount: coupon.max_discount_amount || "",
          usage_limit: coupon.usage_limit || "",
          expiry_date: coupon.expiry_date ? new Date(coupon.expiry_date).toISOString().slice(0, 16) : "",
          is_active: coupon.is_active !== false
        });
      } else {
        setFormData({
          code: "",
          discount_type: "PERCENTAGE",
          discount_value: "",
          min_order_value: "0",
          max_discount_amount: "",
          usage_limit: "",
          expiry_date: "",
          is_active: true
        });
      }
      setError("");
    }
  }, [isOpen, coupon]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const payload = {
        ...formData,
        discount_value: parseFloat(formData.discount_value),
        min_order_value: parseFloat(formData.min_order_value) || 0,
        max_discount_amount: formData.max_discount_amount ? parseFloat(formData.max_discount_amount) : null,
        usage_limit: formData.usage_limit ? parseInt(formData.usage_limit, 10) : null,
        expiry_date: formData.expiry_date ? new Date(formData.expiry_date).toISOString() : null,
      };

      const url = coupon ? `/api/admin/coupons/${coupon.id}` : '/api/admin/coupons';
      const method = coupon ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success) onSave();
      else setError(data.error || "Failed to save coupon");
    } catch (err) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
      <div className="card" style={{ padding: '30px', width: '100%', maxWidth: '600px', backgroundColor: 'var(--bg-main)', maxHeight: '90vh', overflowY: 'auto' }}>
        <h2 style={{ marginBottom: '24px', fontSize: '1.5rem', color: 'var(--text-primary)' }}>
          {coupon ? 'Edit Coupon' : 'Add New Coupon'}
        </h2>
        
        {error && <div style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.875rem' }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Coupon Code *</label>
            <input type="text" className="input" value={formData.code} onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})} placeholder="e.g. SAVE20" required />
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Discount Type *</label>
              <select className="input" value={formData.discount_type} onChange={(e) => setFormData({...formData, discount_type: e.target.value})} required>
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FIXED">Fixed Amount (₹)</option>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Discount Value *</label>
              <input type="number" step="0.01" className="input" value={formData.discount_value} onChange={(e) => setFormData({...formData, discount_value: e.target.value})} required />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Min Order Value (₹)</label>
              <input type="number" step="0.01" className="input" value={formData.min_order_value} onChange={(e) => setFormData({...formData, min_order_value: e.target.value})} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Max Discount Amount (₹)</label>
              <input type="number" step="0.01" className="input" value={formData.max_discount_amount} onChange={(e) => setFormData({...formData, max_discount_amount: e.target.value})} placeholder="Optional" />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Usage Limit (total uses)</label>
              <input type="number" className="input" value={formData.usage_limit} onChange={(e) => setFormData({...formData, usage_limit: e.target.value})} placeholder="Unlimited" />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Expiry Date</label>
              <input type="datetime-local" className="input" value={formData.expiry_date} onChange={(e) => setFormData({...formData, expiry_date: e.target.value})} />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
            <input type="checkbox" id="isActive" checked={formData.is_active} onChange={(e) => setFormData({...formData, is_active: e.target.checked})} style={{ width: '16px', height: '16px' }} />
            <label htmlFor="isActive" style={{ fontWeight: '600' }}>Active</label>
          </div>

          <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
            <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose} disabled={loading}>Cancel</button>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={loading}>{loading ? "Saving..." : "Save Coupon"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
