"use client";

import { useState, useEffect } from "react";
import { uploadImage } from "@/utils/supabase/storage";

export default function CategoryModal({ isOpen, onClose, onSave, category = null }) {
  const [name, setName] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      if (category) {
        setName(category.name || "");
        setImagePreview(category.image_url || "");
        setImageFile(null);
      } else {
        setName("");
        setImagePreview("");
        setImageFile(null);
      }
      setError("");
    }
  }, [isOpen, category]);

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
        const { url, error: uploadError } = await uploadImage(imageFile, 'categories');
        if (uploadError) throw new Error(uploadError);
        imageUrl = url;
      }

      const payload = {
        name,
        image_url: imageUrl
      };

      const url = category ? `/api/admin/categories/${category.id}` : '/api/admin/categories';
      const method = category ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (data.success) {
        onSave();
      } else {
        setError(data.error || "Failed to save category");
      }
    } catch (err) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
      <div className="card" style={{ padding: '30px', width: '100%', maxWidth: '500px', backgroundColor: 'var(--bg-main)', maxHeight: '90vh', overflowY: 'auto' }}>
        <h2 style={{ marginBottom: '24px', fontSize: '1.5rem', color: 'var(--text-primary)' }}>
          {category ? 'Edit Category' : 'Add New Category'}
        </h2>
        
        {error && (
          <div style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.875rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Category Name *</label>
            <input 
              type="text" 
              className="input" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Category Image</label>
            {imagePreview && (
              <div style={{ marginBottom: '12px', border: '1px solid var(--border-light)', padding: '4px', borderRadius: '8px', width: 'fit-content' }}>
                <img src={imagePreview} alt="Preview" style={{ width: '100px', height: '100px', objectFit: 'contain' }} />
              </div>
            )}
            <input 
              type="file" 
              accept="image/*"
              onChange={handleImageChange}
              style={{ display: 'block', width: '100%' }}
            />
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>PNG, JPG, or WEBP up to 2MB</p>
          </div>

          <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
            <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={loading}>
              {loading ? "Saving..." : "Save Category"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
