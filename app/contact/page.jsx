"use client";

import Link from "next/link";
import HelpSupportContent from "@/components/HelpSupportContent";

export default function ContactPage() {
  return (
    <div style={{ padding: '36px 20px', maxWidth: '840px', margin: '0 auto', minHeight: '80vh', boxSizing: 'border-box' }}>
      <div style={{ marginBottom: '28px', display: 'flex', alignItems: 'center', justify-content: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: '800', color: '#0f172a', margin: '0 0 4px 0', letterSpacing: '-0.02em' }}>Help & Support</h1>
          <p style={{ fontSize: '0.95rem', color: '#64748b', margin: 0 }}>We are here to assist you 24/7</p>
        </div>
        <Link 
          href="/profile" 
          style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '6px', 
            color: '#164720', 
            fontWeight: '600', 
            fontSize: '0.92rem',
            textDecoration: 'none', 
            padding: '10px 16px', 
            background: '#e8f5e9', 
            borderRadius: '14px',
            border: '1px solid #c8e6c9',
            transition: 'all 0.2s ease'
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          Back to Profile
        </Link>
      </div>
      
      <HelpSupportContent />
    </div>
  );
}
