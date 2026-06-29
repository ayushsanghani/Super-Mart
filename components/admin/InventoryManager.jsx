"use client";

import { useState, useEffect } from "react";
import styles from "@/app/admin/admin.module.css";
import { createClient } from "@/utils/supabase/client";

export default function InventoryManager({ initialProducts }) {
  const [products, setProducts] = useState(initialProducts || []);
  const [updatingId, setUpdatingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const supabase = createClient();

  useEffect(() => {
    // Listen for realtime changes on the products table
    const channel = supabase.channel('realtime-inventory')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, (payload) => {
        if (payload.eventType === 'UPDATE') {
          setProducts((prev) => 
            prev.map(p => p.id === payload.new.id ? { ...p, ...payload.new } : p)
          );
        } else if (payload.eventType === 'INSERT') {
          setProducts((prev) => [...prev, payload.new]);
        } else if (payload.eventType === 'DELETE') {
          setProducts((prev) => prev.filter(p => p.id !== payload.old.id));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleUpdate = async (product, updates) => {
    setUpdatingId(product.id);
    try {
      const payload = { ...product, ...updates };
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error);
      }
      // UI is already updated optimistically or via Realtime, but let's sync locally just in case
      setProducts(prev => prev.map(p => p.id === product.id ? data.product : p));
    } catch (err) {
      alert("Failed to update inventory: " + err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleStockChange = (product, change) => {
    const newStock = Math.max(0, (product.stock || 0) + change);
    handleUpdate(product, { stock: newStock });
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a, b) => a.stock - b.stock); // sort by lowest stock first

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1>Inventory Management</h1>
      </div>

      <div style={{ marginBottom: '32px' }}>
        <input 
          type="text" 
          placeholder="Search products..." 
          className="input" 
          style={{ maxWidth: '400px' }}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Product Name</th>
              <th>Status</th>
              <th>Stock Quantity</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map(p => (
              <tr key={p.id}>
                <td style={{ fontWeight: '500' }}>{p.name}</td>
                <td>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input 
                      type="checkbox" 
                      checked={p.is_active} 
                      onChange={(e) => handleUpdate(p, { is_active: e.target.checked })}
                      disabled={updatingId === p.id}
                      style={{ width: '16px', height: '16px' }}
                    />
                    <span className={`${styles.statusBadge} ${p.is_active ? styles.statusDelivered : styles.statusCancelled}`}>
                      {p.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </label>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span className={`${styles.statusBadge} ${p.stock > 10 ? styles.statusDelivered : (p.stock > 0 ? styles.statusPending : styles.statusCancelled)}`}>
                      {p.stock} items
                    </span>
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '4px 12px', fontSize: '1.2rem', fontWeight: 'bold' }}
                      onClick={() => handleStockChange(p, -1)}
                      disabled={updatingId === p.id || p.stock <= 0}
                    >
                      -
                    </button>
                    <span style={{ minWidth: '30px', textAlign: 'center', fontWeight: 'bold' }}>{p.stock}</span>
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '4px 12px', fontSize: '1.2rem', fontWeight: 'bold' }}
                      onClick={() => handleStockChange(p, 1)}
                      disabled={updatingId === p.id}
                    >
                      +
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', padding: '24px' }}>No products found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
