"use client";

import { useState, useEffect } from "react";
import styles from "../admin.module.css";

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    minOrder: 0,
    deliveryCharge: 0,
    freeDeliveryThreshold: 0,
    whatsappNumber: "",
    bannerImage: ""
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/settings', { cache: 'no-store' })
      .then(res => res.json())
      .then(data => {
        if (data) setSettings(data);
        setLoading(false);
      });
  }, []);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setSettings({
      ...settings,
      [name]: type === 'number' ? (value === '' ? '' : parseFloat(value)) : value
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      if (res.ok) {
        alert("Settings saved successfully!");
      }
    } catch (err) {
      alert("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Loading settings...</div>;

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1>Site Settings</h1>
      </div>

      <div className={styles.adminCard} style={{ maxWidth: '600px' }}>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontWeight: 500 }}>Minimum Order Amount (₹)</label>
            <input 
              type="number" 
              name="minOrder" 
              className="input" 
              value={settings.minOrder} 
              onChange={handleChange} 
              required 
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontWeight: 500 }}>Delivery Charge (₹)</label>
            <input 
              type="number" 
              name="deliveryCharge" 
              className="input" 
              value={settings.deliveryCharge} 
              onChange={handleChange} 
              required 
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontWeight: 500 }}>Free Delivery Threshold (₹)</label>
            <input 
              type="number" 
              name="freeDeliveryThreshold" 
              className="input" 
              value={settings.freeDeliveryThreshold} 
              onChange={handleChange} 
              required 
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontWeight: 500 }}>WhatsApp Number</label>
            <input 
              type="text" 
              name="whatsappNumber" 
              className="input" 
              value={settings.whatsappNumber} 
              onChange={handleChange} 
              required 
            />
            <small style={{ color: 'var(--text-muted)' }}>Include country code without '+' (e.g., 919876543210)</small>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ marginTop: '16px' }}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </form>
      </div>
    </div>
  );
}
