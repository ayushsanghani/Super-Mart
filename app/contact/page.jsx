"use client";

import { useState } from "react";

export default function ContactPage() {
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState({ loading: false, success: false, error: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, success: false, error: "" });

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      
      if (data.success) {
        setStatus({ loading: false, success: true, error: "" });
        setFormData({ name: "", email: "", subject: "", message: "" });
      } else {
        setStatus({ loading: false, success: false, error: data.error || "Failed to send message" });
      }
    } catch (err) {
      setStatus({ loading: false, success: false, error: "An error occurred" });
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="card" style={{ padding: '40px', width: '100%', maxWidth: '500px' }}>
        <h1 style={{ marginBottom: '8px', color: 'var(--primary)', fontSize: '1.75rem', textAlign: 'center' }}>Contact Us</h1>
        <p className="text-muted" style={{ marginBottom: '32px', textAlign: 'center' }}>We'd love to hear from you!</p>
        
        {status.success && (
          <div style={{ backgroundColor: '#dcfce7', color: '#15803d', padding: '16px', borderRadius: '8px', marginBottom: '20px' }}>
            Your message has been sent successfully! We will get back to you soon.
          </div>
        )}
        
        {status.error && (
          <div style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '16px', borderRadius: '8px', marginBottom: '20px' }}>
            {status.error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Full Name</label>
            <input 
              type="text" 
              className="input" 
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Email Address</label>
            <input 
              type="email" 
              className="input" 
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Subject</label>
            <input 
              type="text" 
              className="input" 
              value={formData.subject}
              onChange={(e) => setFormData({...formData, subject: e.target.value})}
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Message</label>
            <textarea 
              className="input" 
              rows="5"
              value={formData.message}
              onChange={(e) => setFormData({...formData, message: e.target.value})}
              required
            ></textarea>
          </div>
          <button type="submit" className="btn btn-primary" disabled={status.loading}>
            {status.loading ? "Sending..." : "Send Message"}
          </button>
        </form>
      </div>
    </div>
  );
}
