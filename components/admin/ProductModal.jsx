"use client";

import { useState, useEffect } from "react";
import { uploadImage } from "@/utils/supabase/storage";

export default function ProductModal({ isOpen, onClose, onSave, product = null, categories = [], subcategories = [] }) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    discount_price: "",
    stock: "0",
    category_id: "",
    unit: "",
    brand_name: "",
    is_active: true
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const filteredSubcategories = subcategories.filter(sub => sub.category_id === formData.category_id);

  useEffect(() => {
    if (isOpen) {
      if (product) {
        setFormData({
          name: product.name || "",
          description: product.description || "",
          price: product.price || "",
          discount_price: product.discount_price || "",
          stock: product.stock || "0",
          category_id: product.category_id || (categories.length > 0 ? categories[0].id : ""),
          unit: product.unit || "",
          brand_name: product.brand_name || "",
          is_active: product.is_active !== false
        });
        setImagePreview(product.image_url || "");
        setImageFile(null);
      } else {
        setFormData({
          name: "",
          description: "",
          price: "",
          discount_price: "",
          stock: "0",
          category_id: categories.length > 0 ? categories[0].id : "",
          unit: "",
          brand_name: "",
          is_active: true
        });
        setImagePreview("");
        setImageFile(null);
      }
      setError("");
    }
  }, [isOpen, product, categories]);

  if (!isOpen) return null;

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      let imageUrl = imagePreview;

      // Upload new image if selected
      if (imageFile) {
        const { url, error: uploadError } = await uploadImage(imageFile, 'products');
        if (uploadError) throw new Error(uploadError);
        imageUrl = url;
      }

      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        discount_price: formData.discount_price ? parseFloat(formData.discount_price) : null,
        stock: parseInt(formData.stock, 10),
        image_url: imageUrl
      };

      const url = product ? `/api/admin/products/${product.id}` : '/api/admin/products';
      const method = product ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (data.success) {
        onSave();
      } else {
        setError(data.error || "Failed to save product");
      }
    } catch (err) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
      <div className="card" style={{ padding: '30px', width: '100%', maxWidth: '700px', backgroundColor: 'var(--bg-main)', maxHeight: '90vh', overflowY: 'auto' }}>
        <h2 style={{ marginBottom: '24px', fontSize: '1.5rem', color: 'var(--text-primary)' }}>
          {product ? 'Edit Product' : 'Add New Product'}
        </h2>
        
        {error && (
          <div style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.875rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ flex: 2 }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Product Name *</label>
              <input type="text" className="input" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Brand Name</label>
              <input type="text" className="input" value={formData.brand_name} onChange={(e) => setFormData({...formData, brand_name: e.target.value})} placeholder="e.g. Amul" />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Category *</label>
              <select className="input" value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})} required>
                <option value="">Select Category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Description</label>
            <textarea className="input" rows="3" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})}></textarea>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Unit *</label>
              <input type="text" className="input" value={formData.unit} onChange={(e) => setFormData({...formData, unit: e.target.value})} placeholder="e.g. 500g, 1L" required />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Price (₹) *</label>
              <input type="number" step="0.01" className="input" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} required />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Discount Price (₹)</label>
              <input type="number" step="0.01" className="input" value={formData.discount_price} onChange={(e) => setFormData({...formData, discount_price: e.target.value})} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Stock *</label>
              <input type="number" className="input" value={formData.stock} onChange={(e) => setFormData({...formData, stock: e.target.value})} required />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input type="checkbox" id="isActive" checked={formData.is_active} onChange={(e) => setFormData({...formData, is_active: e.target.checked})} style={{ width: '16px', height: '16px' }} />
            <label htmlFor="isActive" style={{ fontWeight: '600' }}>Active (Visible on User Panel)</label>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Product Image</label>
            {imagePreview && (
              <div style={{ marginBottom: '12px', border: '1px solid var(--border-light)', padding: '4px', borderRadius: '8px', width: 'fit-content' }}>
                <img src={imagePreview} alt="Preview" style={{ width: '100px', height: '100px', objectFit: 'contain' }} />
              </div>
            )}
            <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'block', width: '100%' }} />
          </div>

          <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
            <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose} disabled={loading}>Cancel</button>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={loading}>{loading ? "Saving..." : "Save Product"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
