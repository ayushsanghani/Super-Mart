import Link from 'next/link';
import styles from './admin.module.css';

export const metadata = {
  title: "Admin Panel - Super Mart",
};

export default function AdminLayout({ children }) {
  return (
    <div className={styles.adminLayout}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <h2>Super Mart Admin</h2>
        </div>
        <nav className={styles.nav}>
          <Link href="/admin" className={styles.navLink}>Dashboard</Link>
          <Link href="/admin/products" className={styles.navLink}>Products</Link>
          <Link href="/admin/categories" className={styles.navLink}>Categories</Link>
          <Link href="/admin/orders" className={styles.navLink}>Orders</Link>
          <Link href="/admin/customers" className={styles.navLink}>Customers</Link>
          <Link href="/admin/inventory" className={styles.navLink}>Inventory</Link>
          <Link href="/admin/coupons" className={styles.navLink}>Coupons</Link>
          <Link href="/admin/settings" className={styles.navLink}>Settings</Link>
          <Link href="/" className={`${styles.navLink} ${styles.navLinkStore}`}>View Store</Link>
        </nav>
      </aside>
      
      <main className={styles.mainContent}>
        <div className={styles.pageContainer}>
          {children}
        </div>
      </main>
    </div>
  );
}
