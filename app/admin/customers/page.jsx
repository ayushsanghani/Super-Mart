import { createClient } from '@/utils/supabase/server';
import { createClient as createAdminClient } from '@supabase/supabase-js';
import styles from "../admin.module.css";
import RealtimeListener from "@/components/RealtimeListener";

export default async function CustomersPage() {
  const supabase = await createClient();
  
  // Create an admin client to bypass RLS
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const supabaseAdmin = createAdminClient(supabaseUrl, supabaseServiceKey);
  
  // 1. Fetch all customers (profiles) using admin client
  const { data: customersData } = await supabaseAdmin
    .from('profiles')
    .select('*');

  // 2. Fetch all orders to calculate counts using admin client
  const { data: ordersData } = await supabaseAdmin
    .from('orders')
    .select('user_id');

  // 3. Calculate order counts per user
  const orderCounts = (ordersData || []).reduce((acc, order) => {
    if (order.user_id) {
      acc[order.user_id] = (acc[order.user_id] || 0) + 1;
    }
    return acc;
  }, {});

  // 4. Map back to expected structure
  const customers = (customersData || []).map(c => ({
    ...c,
    orders: [{ count: orderCounts[c.id] || 0 }]
  }));
  return (
    <div>
      <RealtimeListener tables={['profiles', 'orders']} />
      <div className={styles.pageHeader}>
        <h1>Customer Management</h1>
      </div>

      <table className={styles.table}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Total Orders</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {(customers || []).map(c => (
            <tr key={c.id}>
              <td>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {c.avatar_url ? (
                    <img src={c.avatar_url} alt={c.full_name || 'User'} style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--secondary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '14px' }}>
                      {c.full_name ? c.full_name.charAt(0).toUpperCase() : 'U'}
                    </div>
                  )}
                  <div>
                    <div style={{ fontWeight: '600' }}>{c.full_name || 'Unknown'}</div>
                    {c.provider === 'google' && (
                      <span style={{ fontSize: '10px', backgroundColor: '#e2e8f0', padding: '2px 6px', borderRadius: '8px', color: '#475569', fontWeight: '600', display: 'inline-block', marginTop: '2px' }}>Google</span>
                    )}
                  </div>
                </div>
              </td>
              <td>{c.email}</td>
              <td>{c.phone || '-'}</td>
              <td>{c.orders[0]?.count || 0}</td>
              <td>
                <button className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.875rem' }}>View</button>
              </td>
            </tr>
          ))}
          {(!customers || customers.length === 0) && (
            <tr>
              <td colSpan="5" style={{ textAlign: 'center', padding: '24px' }}>No customers registered yet.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
