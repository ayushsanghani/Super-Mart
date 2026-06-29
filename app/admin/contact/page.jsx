import { createClient } from '@/utils/supabase/server';
import styles from "../admin.module.css";

export const dynamic = 'force-dynamic';

export default async function ContactMessagesPage() {
  const supabase = await createClient();
  const { data: messages } = await supabase
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1>Customer Inquiries</h1>
      </div>

      <div className="card" style={{ padding: '24px' }}>
        {(!messages || messages.length === 0) ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
            No customer inquiries found.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {messages.map(msg => (
              <div key={msg.id} style={{ border: '1px solid var(--border-light)', borderRadius: '8px', padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.125rem', marginBottom: '4px' }}>{msg.subject || 'No Subject'}</h3>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      <strong>From:</strong> {msg.name} ({msg.email})
                    </div>
                  </div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    {new Date(msg.created_at).toLocaleString()}
                  </div>
                </div>
                <div style={{ backgroundColor: 'var(--bg-main)', padding: '16px', borderRadius: '8px', whiteSpace: 'pre-wrap', color: 'var(--text-primary)' }}>
                  {msg.message}
                </div>
                <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end' }}>
                  <span className={styles.statusBadge} style={{ backgroundColor: msg.status === 'new' ? '#fef08a' : '#dcfce7', color: msg.status === 'new' ? '#854d0e' : '#15803d' }}>
                    {msg.status === 'new' ? 'New' : 'Reviewed'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
