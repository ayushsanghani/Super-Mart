import { createClient } from '@/utils/supabase/server';
import Link from 'next/link';
import Image from 'next/image';
import styles from './Categories.module.css';

export const metadata = {
  title: 'All Categories - Velenja Mart',
  description: 'Browse all grocery categories at Velenja Mart',
};

export default async function CategoriesPage() {
  const supabase = await createClient();
  
  // Fetch categories and products in parallel
  const [categoriesRes, productsRes] = await Promise.all([
    supabase.from('categories').select('*').order('name', { ascending: true }),
    supabase.from('products').select('id, category_id')
  ]);

  const categories = categoriesRes.data || [];
  const products = productsRes.data || [];

  // Calculate product counts per category
  const categoryCounts = products.reduce((acc, product) => {
    acc[product.category_id] = (acc[product.category_id] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className={`container ${styles.pageContainer}`}>
      <div className={styles.header}>
        <h1 className={styles.title}>All Categories</h1>
        <p className={styles.subtitle}>Find everything you need, delivered in 10 minutes</p>
      </div>

      <div className={styles.grid}>
        {categories.map((category) => {
          const count = categoryCounts[category.id] || 0;
          return (
            <Link 
              key={category.id} 
              href={`/?category=${category.id}`} 
              className={styles.categoryCard}
            >
              <div className={styles.imageWrapper}>
                {category.image_url ? (
                  <Image 
                    src={category.image_url} 
                    alt={category.name}
                    fill
                    sizes="(max-width: 768px) 80px, 120px"
                    className={styles.image}
                  />
                ) : (
                  <div className={styles.imagePlaceholder}></div>
                )}
              </div>
              <span className={styles.name}>{category.name}</span>
              <span className={styles.count}>{count} item{count !== 1 ? 's' : ''}</span>
            </Link>
          );
        })}
      </div>
      
      {categories.length === 0 && (
        <div style={{ padding: '48px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
          No categories found.
        </div>
      )}
    </div>
  );
}
