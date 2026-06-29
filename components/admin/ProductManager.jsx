"use client";

import { useState } from "react";
import styles from "@/app/admin/admin.module.css";
import ProductModal from "./ProductModal";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";

export default function ProductManager({ initialProducts, categories }) {
  const [products, setProducts] = useState(initialProducts || []);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const router = useRouter();
  const supabase = createClient();

  const fetchProducts = async () => {
    const { data } = await supabase
      .from('products')
      .select('*, categories (name)');
    if (data) setProducts(data);
  };

  const handleAdd = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this product?")) {
      const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchProducts();
        router.refresh();
      } else {
        alert("Failed to delete product: " + (data.error || "Unknown error"));
      }
    }
  };

  const handleSave = () => {
    setIsModalOpen(false);
    fetchProducts();
    router.refresh();
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1>Product Management</h1>
        <button className="btn btn-primary" onClick={handleAdd}>Add Product</button>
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

      <table className={styles.table}>
        <thead>
          <tr>
            <th>Product Name</th>
            <th>Brand</th>
            <th>Category</th>
            <th>Unit</th>
            <th>Price</th>
            <th>Stock Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredProducts.map(product => (
            <tr key={product.id}>
              <td>{product.name}</td>
              <td>{product.brand_name || '-'}</td>
              <td>{product.categories?.name || '-'}</td>
              <td>{product.unit || '-'}</td>
              <td>
                <div>₹{Number(product.price).toFixed(2)}</div>
                {product.discount_price && <div style={{ fontSize: '0.8em', color: 'green' }}>Disc: ₹{Number(product.discount_price).toFixed(2)}</div>}
              </td>
              <td>
                <span className={`${styles.statusBadge} ${product.stock > 0 ? styles.statusDelivered : styles.statusCancelled}`}>
                  {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                </span>
              </td>
              <td style={{ display: 'flex', gap: '8px' }}>
                <button className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.875rem' }} onClick={() => handleEdit(product)}>Edit</button>
                <button className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.875rem', backgroundColor: '#fee2e2', color: '#b91c1c', borderColor: '#fca5a5' }} onClick={() => handleDelete(product.id)}>Delete</button>
              </td>
            </tr>
          ))}
          {filteredProducts.length === 0 && (
            <tr>
              <td colSpan="7" style={{ textAlign: 'center', padding: '24px' }}>No products found</td>
            </tr>
          )}
        </tbody>
      </table>

      <ProductModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSave} 
        product={editingProduct} 
        categories={categories}
      />
    </div>
  );
}
