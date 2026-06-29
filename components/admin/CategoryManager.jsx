"use client";

import { useState, useEffect } from "react";
import styles from "@/app/admin/admin.module.css";
import CategoryModal from "./CategoryModal";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";

export default function CategoryManager({ initialCategories }) {
  const [categories, setCategories] = useState(initialCategories || []);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const router = useRouter();
  const supabase = createClient();

  const fetchCategories = async () => {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('created_at', { ascending: true });
    if (data) setCategories(data);
  };

  const handleAdd = () => {
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this category?")) {
      const res = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchCategories();
        router.refresh();
      } else {
        alert("Failed to delete category: " + (data.error || "Unknown error"));
      }
    }
  };

  const handleSave = () => {
    setIsModalOpen(false);
    fetchCategories();
    router.refresh(); // Refresh server state to sync user panel if needed
  };

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1>Category Management</h1>
        <button className="btn btn-primary" onClick={handleAdd}>Add Category</button>
      </div>

      <table className={styles.table}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Image URL</th>
            <th>Created At</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.map(cat => (
            <tr key={cat.id}>
              <td>{cat.name}</td>
              <td>
                {cat.image_url ? (
                  <img src={cat.image_url} alt={cat.name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                ) : 'No Image'}
              </td>
              <td>{new Date(cat.created_at).toLocaleDateString()}</td>
              <td style={{ display: 'flex', gap: '8px' }}>
                <button className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.875rem' }} onClick={() => handleEdit(cat)}>Edit</button>
                <button className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.875rem', backgroundColor: '#fee2e2', color: '#b91c1c', borderColor: '#fca5a5' }} onClick={() => handleDelete(cat.id)}>Delete</button>
              </td>
            </tr>
          ))}
          {categories.length === 0 && (
            <tr>
              <td colSpan="4" style={{ textAlign: 'center', padding: '24px' }}>No categories found</td>
            </tr>
          )}
        </tbody>
      </table>

      <CategoryModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSave} 
        category={editingCategory} 
      />
    </div>
  );
}
