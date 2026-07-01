"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { useWishlist } from "@/components/WishlistContext";
import ProductCard from "@/components/ProductCard";
import HelpSupportContent from "@/components/HelpSupportContent";
import styles from "./page.module.css";

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const [activeScreen, setActiveScreen] = useState('menu');
  const searchParams = useSearchParams();
  const router = useRouter();

  const { wishlistItems } = useWishlist();
  const [wishlistProducts, setWishlistProducts] = useState([]);
  const [loadingWishlist, setLoadingWishlist] = useState(true);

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
    async function fetchWishlistProducts() {
      if (!wishlistItems || wishlistItems.length === 0) {
        setWishlistProducts([]);
        setLoadingWishlist(false);
        return;
      }
      
      setLoadingWishlist(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .in('id', wishlistItems);
        
      if (data) {
        setWishlistProducts(data);
      }
      setLoadingWishlist(false);
    }
    
    fetchWishlistProducts();
  }, [wishlistItems, supabase]);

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
          setProfile({ ...data, created_at: user.created_at });
          setFormData(data);
        } else {
          // 3. Create profile if missing (fallback if trigger failed)
          const newProfile = {
            id: user.id,
            email: user.email,
            full_name: user.user_metadata?.full_name || user.user_metadata?.name || '',
            avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture || '',
            provider: user.app_metadata?.provider || 'email'
          };
          
          const { data: createdData, error: createError } = await supabase
            .from('profiles')
            .upsert(newProfile)
            .select()
            .single();
            
          if (createdData) {
            setProfile({ ...createdData, created_at: user.created_at });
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
    return (
      <div className="container flex justify-center items-center" style={{ minHeight: '60vh' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <div className="spinner" style={{ width: '40px', height: '40px', border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
          <span className="text-muted font-medium">Loading profile...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.dashboardWrapper}>
      
      {/* Top Header */}
      <div className={styles.topHeader}>
        <Link href="/" className={styles.mobileHomeButton} aria-label="Back to Shop">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6"></path>
          </svg>
          <span>Shop</span>
        </Link>
        <h1>Profile</h1>
        <div className={styles.headerSpacer}></div>
      </div>

      <div className={styles.dashboardContainer}>
        
        {/* === MENU SCREEN === */}
        {activeScreen === 'menu' && (
          <div className={styles.menuScreen}>
            {/* Profile Header Card */}
            <div className={styles.profileHeaderCard}>
              <div className={styles.profileHeaderMain}>
                <div className={styles.avatarContainer}>
                  {profile.avatar_url ? (
                    <img src={profile.avatar_url} alt={profile.full_name || 'User'} className={styles.avatar} />
                  ) : (
                    <div className={styles.avatarPlaceholder}>
                      {profile.full_name ? profile.full_name.charAt(0).toUpperCase() : 'A'}
                    </div>
                  )}
                </div>
                <div className={styles.profileInfo}>
                  <h2 className={styles.profileName}>{profile.full_name || 'My Profile'}</h2>
                  <div className={styles.profileContactList}>
                    <div className={styles.profileContactItem}>
                      <div className={styles.contactIcon}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                      </div>
                      <span>{profile.phone || 'Phone not added'}</span>
                    </div>
                    <div className={styles.profileContactItem}>
                      <div className={styles.contactIcon}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                      </div>
                      <span className={styles.emailText}>{profile.email || 'Email not added'}</span>
                    </div>
                  </div>
                </div>
              </div>
              <button className={styles.editButton} onClick={() => setActiveScreen('details')} aria-label="Edit Profile">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20h9"></path>
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                </svg>
                <span className={styles.editButtonText}>Edit Profile</span>
              </button>
            </div>

            {/* Main Profile Menu */}
            <div className={styles.menuListCard}>
              <Link href="/orders" className={styles.menuRow}>
                <div className={styles.menuRowLeft}>
                  <div className={styles.menuRowIcon} style={{color: '#1E88E5', backgroundColor: '#E3F2FD'}}>
                     <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
                  </div>
                  <span className={styles.menuRowText}>My Orders</span>
                </div>
                <div className={styles.menuRowRight}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </div>
              </Link>
              
              <Link href="/wishlist" className={styles.menuRow}>
                <div className={styles.menuRowLeft}>
                  <div className={styles.menuRowIcon} style={{color: '#E53935', backgroundColor: '#FFEBEE'}}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="#E53935" stroke="#E53935" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                  </div>
                  <span className={styles.menuRowText}>Wishlist</span>
                </div>
                <div className={styles.menuRowRight}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </div>
              </Link>
              
              <button className={styles.menuRow} onClick={() => setActiveScreen('details')}>
                <div className={styles.menuRowLeft}>
                  <div className={styles.menuRowIcon} style={{color: '#00897B', backgroundColor: '#E0F2F1'}}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                  </div>
                  <span className={styles.menuRowText}>Saved Addresses</span>
                </div>
                <div className={styles.menuRowRight}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </div>
              </button>

              <button className={styles.menuRow} onClick={() => setActiveScreen('help')} style={{borderBottom: 'none'}}>
                <div className={styles.menuRowLeft}>
                  <div className={styles.menuRowIcon} style={{color: '#5C6BC0', backgroundColor: '#E8EAF6'}}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"></path><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path></svg>
                  </div>
                  <span className={styles.menuRowText}>Help & Support</span>
                </div>
                <div className={styles.menuRowRight}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </div>
              </button>
            </div>

            {/* Logout Card */}
            <button className={styles.logoutCard} onClick={handleLogout}>
              <div className={styles.logoutLeft}>
                <div className={styles.logoutIcon}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                </div>
                <span className={styles.logoutText}>Logout</span>
              </div>
              <div className={styles.logoutRight}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </div>
            </button>
          </div>
        )}

        {/* === DETAILS SCREEN === */}
        {activeScreen === 'details' && (
          <main className={styles.mainContent}>
            
            <div className={styles.backNav}>
              <button className={styles.backButton} onClick={() => setActiveScreen('menu')}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="19" y1="12" x2="5" y2="12"></line>
                  <polyline points="12 19 5 12 12 5"></polyline>
                </svg>
                Back
              </button>
            </div>

            {showSuccess && (
              <div className="animate-fade-in-up" style={{ backgroundColor: '#E8F5E9', color: '#1E5E2A', padding: '16px 24px', borderRadius: '12px', textAlign: 'center', fontWeight: '700', border: '1px solid #C8E6C9', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginBottom: '24px' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
                Login Successful! Welcome back.
              </div>
            )}

            <div className={styles.pageHeader}>
              <h2 className={styles.pageTitle}>Account Overview</h2>
              {!isEditing && (
                <button className={styles.actionButton} onClick={() => setIsEditing(true)}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                  Edit Profile
                </button>
              )}
            </div>

            <div className={styles.sectionCard}>
              <div className={styles.sectionHeader}>
                <h3 className={styles.sectionTitle}>Personal Details</h3>
              </div>

              {!isEditing ? (
                <div className={styles.infoGrid}>
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Full Name</span>
                    <span className={styles.value}>{profile.full_name || 'Not provided'}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Email Address</span>
                    <span className={styles.value}>{profile.email || 'Not provided'}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Phone Number</span>
                    <span className={styles.value}>{profile.phone || 'Not provided'}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Login Method</span>
                    <span className={styles.value} style={{ textTransform: 'capitalize' }}>{profile.provider || 'Email'}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Account Created</span>
                    <span className={styles.value}>
                      {profile.created_at ? new Intl.DateTimeFormat('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(profile.created_at)) : 'N/A'}
                    </span>
                  </div>
                </div>
              ) : (
                <form id="profile-form" className={styles.editForm}>
                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label>Full Name</label>
                      <input 
                        type="text" 
                        className={styles.premiumInput} 
                        value={formData.full_name || ""} 
                        onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                        required
                        placeholder="Enter your full name"
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Email Address</label>
                      <input 
                        type="email" 
                        className={styles.premiumInput} 
                        value={formData.email || ""} 
                        disabled
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Phone Number</label>
                      <input 
                        type="tel" 
                        className={styles.premiumInput} 
                        value={formData.phone || ""} 
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        placeholder="Enter your phone number"
                      />
                    </div>
                  </div>
                </form>
              )}
            </div>

            <div className={styles.sectionCard}>
              <div className={styles.sectionHeader}>
                <h3 className={styles.sectionTitle}>Shipping Address</h3>
              </div>

              {!isEditing ? (
                <div className={styles.infoGrid}>
                  <div className={`${styles.infoItem} ${styles.fullWidth}`}>
                    <span className={styles.label}>Street Address</span>
                    <span className={styles.value}>{profile.address || 'Not provided'}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.label}>City</span>
                    <span className={styles.value}>{profile.city || 'Not provided'}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.label}>State</span>
                    <span className={styles.value}>{profile.state || 'Not provided'}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Pincode</span>
                    <span className={styles.value}>{profile.pincode || 'Not provided'}</span>
                  </div>
                </div>
              ) : (
                <div className={styles.editForm}>
                  <div className={styles.formGrid}>
                    <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                      <label>Street Address</label>
                      <textarea 
                        className={styles.premiumInput} 
                        rows="2"
                        value={formData.address || ""} 
                        onChange={(e) => setFormData({...formData, address: e.target.value})}
                        placeholder="Enter your street address or building name"
                        style={{ resize: 'vertical' }}
                      ></textarea>
                    </div>
                    <div className={styles.formGroup}>
                      <label>City</label>
                      <input 
                        type="text" 
                        className={styles.premiumInput} 
                        value={formData.city || ""} 
                        onChange={(e) => setFormData({...formData, city: e.target.value})}
                        placeholder="e.g. Mumbai"
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>State</label>
                      <input 
                        type="text" 
                        className={styles.premiumInput} 
                        value={formData.state || ""} 
                        onChange={(e) => setFormData({...formData, state: e.target.value})}
                        placeholder="e.g. Maharashtra"
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Pincode</label>
                      <input 
                        type="text" 
                        className={styles.premiumInput} 
                        value={formData.pincode || ""} 
                        onChange={(e) => setFormData({...formData, pincode: e.target.value})}
                        placeholder="e.g. 400001"
                      />
                    </div>
                  </div>
                </div>
              )}
              
              {isEditing && (
                <div className={styles.formActions}>
                  <button type="button" onClick={() => {
                    setFormData({ ...profile });
                    setIsEditing(false);
                  }}>
                    Cancel
                  </button>
                  <button type="button" onClick={handleSave}>
                    Save Changes
                  </button>
                </div>
              )}
            </div>

          </main>
        )}

        {/* === HELP & SUPPORT SCREEN === */}
        {activeScreen === 'help' && (
          <main className={styles.mainContent}>
            <div className={styles.backNav}>
              <button className={styles.backButton} onClick={() => setActiveScreen('menu')}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="19" y1="12" x2="5" y2="12"></line>
                  <polyline points="12 19 5 12 12 5"></polyline>
                </svg>
                Back
              </button>
            </div>

            <div className={styles.pageHeader}>
              <h2 className={styles.pageTitle}>Help & Support</h2>
            </div>

            <HelpSupportContent />
          </main>
        )}
      </div>
    </div>
  );
}
