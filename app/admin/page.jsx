import { createClient } from '@/utils/supabase/server';
import styles from "./admin.module.css";
import RealtimeListener from "@/components/RealtimeListener";

export default async function AdminDashboard() {
  const supabase = await createClient();

  const { count: totalOrders } = await supabase.from('orders').select('*', { count: 'exact', head: true });
  
  const { count: pendingOrders } = await supabase.from('orders')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'pending');
  
  const { data: deliveredOrders } = await supabase.from('orders')
    .select('total_amount')
    .eq('status', 'delivered');
    
  const revenue = (deliveredOrders || []).reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const { count: todaysOrders } = await supabase.from('orders')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', today.toISOString());

  return (
    <div>
      <RealtimeListener tables={['orders', 'profiles']} />
      <div className={styles.pageHeader}>
        <h1>Dashboard</h1>
      </div>

      <div className={styles.dashboardGrid}>
        <div className={styles.statCard}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className={styles.statLabel}>Total Orders</div>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--admin-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.8 }}><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
          </div>
          <div className={styles.statValue}>{totalOrders}</div>
        </div>
        <div className={styles.statCard}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className={styles.statLabel}>Today's Orders</div>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--admin-success)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.8 }}><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
          </div>
          <div className={styles.statValue}>{todaysOrders}</div>
        </div>
        <div className={styles.statCard}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className={styles.statLabel}>Pending Orders</div>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--admin-warning)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.8 }}><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"></path><polyline points="21 3 21 8 16 8"></polyline></svg>
          </div>
          <div className={styles.statValue}>{pendingOrders}</div>
        </div>
        <div className={styles.statCard}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className={styles.statLabel}>Revenue</div>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--admin-info)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.8 }}><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
          </div>
          <div className={styles.statValue}>₹{revenue.toFixed(2)}</div>
        </div>
      </div>
    </div>
  );
}
