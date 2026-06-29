"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import styles from "./page.module.css";

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const searchParams = useSearchParams();
  const router = useRouter();

  const [profile, setProfile] = useState({
    full_name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: ""
  });

  const [formData, setFormData] = useState({ ...profile });
  const supabase = createClient();

  useEffect(() => {
    if (searchParams.get("login") === "success") {
      // Use setTimeout to avoid synchronous setState inside useEffect
      const timer1 = setTimeout(() => {
        setShowSuccess(true);
        router.replace("/profile");
      }, 0);
      
      const timer2 = setTimeout(() => setShowSuccess(false), 3000);
      
      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    }
  }, [searchParams, router]);

  useEffect(() => {
    async function loadProfile() {
      // 1. Wait for session validation
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      const user = session?.user;

      if (user) {
        // 2. Try to load the existing profile
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        
        if (data) {
          setProfile(data);
          setFormData(data);
        } else {
          // 3. Create profile if missing (fallback if trigger failed)
          const newProfile = {
            id: user.id,
            email: user.email,
            full_name: user.user_metadata?.full_name || user.user_metadata?.name || '',
            avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture || '',
            provider: user.app_metadata?.provider || 'google'
          };
          
          const { data: createdData, error: createError } = await supabase
            .from('profiles')
            .upsert(newProfile)
            .select()
            .single();
            
          if (createdData) {
            setProfile(createdData);
            setFormData(createdData);
          }
        }
      } else {
        // Not authenticated, redirect ONLY after validation is fully complete
        window.location.href = "/login";
        return; // Prevent setting loading to false so the user doesn't see a flash of empty profile
      }
      
      // 4. End loading state
      setLoading(false);
    }
    loadProfile();

    const channel = supabase.channel('realtime-profile')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => {
        loadProfile();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  const handleSave = async (e) => {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user) {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: formData.full_name,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);
        
      if (!error) {
        setProfile({ ...formData });
        setIsEditing(false);
      } else {
        console.error(error);
        alert('Failed to update profile');
      }
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '100px' }}>Loading profile...</div>;
  }

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '100px' }}>
      
      {showSuccess && (
        <div style={{ backgroundColor: '#dcfce7', color: '#15803d', padding: '16px', borderRadius: '8px', marginBottom: '24px', textAlign: 'center', fontWeight: '600' }}>
          Login Successful! Welcome back.
        </div>
      )}

      <div className={styles.profileHeader}>
        <div className={styles.profileHeaderTop}>
          {profile.avatar_url ? (
            <img src={profile.avatar_url} alt={profile.full_name || 'User'} className={styles.avatar} />
          ) : (
            <div className={styles.avatarPlaceholder}>
              {profile.full_name ? profile.full_name.charAt(0).toUpperCase() : 'U'}
            </div>
          )}
          <div className={styles.profileTitleWrapper}>
            <h1 className="text-3xl mb-1">My Profile</h1>
            {profile.provider === 'google' && (
              <span className={styles.providerBadge}>
                <svg width="14" height="14" viewBox="0 0 24 24" style={{ marginRight: '4px' }}>
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Google
              </span>
            )}
          </div>
        </div>
        <p className="text-muted" style={{ marginBottom: '16px' }}>Manage your personal information and delivery address.</p>
        <button className="btn btn-secondary" onClick={handleLogout}>Sign Out</button>
      </div>

      <div className="card" style={{ maxWidth: '600px', margin: '0 auto', padding: '30px' }}>
        {!isEditing ? (
          <div className={styles.infoView}>
            <div className={styles.infoRow}>
              <span className={styles.label}>Full Name</span>
              <span className={styles.value}>{profile.full_name || '-'}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Email Address</span>
              <span className={styles.value}>{profile.email || '-'}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Phone Number</span>
              <span className={styles.value}>{profile.phone || '-'}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Delivery Address</span>
              <span className={styles.value}>{profile.address || '-'}</span>
            </div>
            
            <button 
              className="btn btn-primary" 
              style={{ marginTop: '24px', width: '100%' }}
              onClick={() => setIsEditing(true)}
            >
              Edit Profile
            </button>
          </div>
        ) : (
          <form onSubmit={handleSave} className={styles.editForm}>
            <div className={styles.formGroup}>
              <label>Full Name</label>
              <input 
                type="text" 
                className="input" 
                value={formData.full_name || ""} 
                onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label>Email Address</label>
              <input 
                type="email" 
                className="input" 
                value={formData.email || ""} 
                disabled
              />
            </div>
            <div className={styles.formGroup}>
              <label>Phone Number</label>
              <input 
                type="tel" 
                className="input" 
                value={formData.phone || ""} 
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
              />
            </div>
            <div className={styles.formGroup}>
              <label>Delivery Address</label>
              <textarea 
                className="input" 
                rows="3"
                value={formData.address || ""} 
                onChange={(e) => setFormData({...formData, address: e.target.value})}
              ></textarea>
            </div>
            
            <div style={{ display: 'flex', gap: '16px', marginTop: '24px' }}>
              <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => {
                setFormData({ ...profile });
                setIsEditing(false);
              }}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                Save Changes
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
