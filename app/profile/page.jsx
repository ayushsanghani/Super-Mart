"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { useWishlist } from "@/components/WishlistContext";
import ProductCard from "@/components/ProductCard";
import styles from "./page.module.css";

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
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
      
      {/* Hero Banner Cover */}
      <div className={styles.heroBanner}>
        <div className={styles.bannerPattern}></div>
      </div>

      <div className={styles.dashboardContainer}>
        {/* Left Sidebar */}
        <aside className={styles.sidebar}>
          <div className={styles.userProfileCard}>
            <div className={styles.avatarContainer}>
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt={profile.full_name || 'User'} className={styles.avatar} />
              ) : (
                <div className={styles.avatarPlaceholder}>
                  {profile.full_name ? profile.full_name.charAt(0).toUpperCase() : 'U'}
                </div>
              )}
            </div>
            
            <h1 className={styles.profileName}>{profile.full_name || 'My Profile'}</h1>
            <p className={styles.profileEmail}>{profile.email}</p>
            
            {profile.provider === 'google' && (
              <span className={styles.providerBadge}>
                <svg width="14" height="14" viewBox="0 0 24 24" style={{ marginRight: '6px' }}>
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Google Account
              </span>
            )}
          </div>

          <nav className={styles.navMenu}>
            <Link href="/profile" className={`${styles.navItem} ${styles.active}`}>
              <svg className={styles.navIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
              My Profile
            </Link>
            <Link href="/orders" className={styles.navItem}>
              <svg className={styles.navIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <path d="M16 10a4 4 0 0 1-8 0"></path>
              </svg>
              My Orders
            </Link>
            <Link href="/wishlist" className={styles.navItem}>
              <svg className={styles.navIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
              Wishlist
            </Link>
          </nav>
          
          <button className={styles.logoutBtn} onClick={handleLogout}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
            Sign Out
          </button>
        </aside>

        {/* Right Content */}
        <main className={styles.mainContent}>
          
          {showSuccess && (
            <div className="animate-fade-in-up" style={{ backgroundColor: 'var(--secondary-light)', color: 'var(--secondary-hover)', padding: '16px 24px', borderRadius: 'var(--radius-md)', textAlign: 'center', fontWeight: '700', border: '1px solid var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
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
              <button className="btn btn-secondary" onClick={() => setIsEditing(true)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}>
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
                <button type="button" className="btn btn-secondary" onClick={() => {
                  setFormData({ ...profile });
                  setIsEditing(false);
                }}>
                  Cancel
                </button>
                <button type="button" className="btn btn-primary" onClick={handleSave}>
                  Save All Changes
                </button>
              </div>
            )}
          </div>

          {/* Mobile Wishlist Section */}
          <div className={`${styles.sectionCard} ${styles.mobileWishlistSection}`}>
            <div className={styles.sectionHeader} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 className={styles.sectionTitle}>My Wishlist</h3>
              <Link href="/wishlist" className={styles.viewAllLink}>
                View All
              </Link>
            </div>
            
            {loadingWishlist ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '20px' }}>
                <div className="spinner" style={{ width: '24px', height: '24px', border: '2px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
              </div>
            ) : wishlistProducts.length === 0 ? (
              <p className="text-muted" style={{ textAlign: 'center', padding: '20px 0' }}>Your wishlist is empty.</p>
            ) : (
              <div className={styles.wishlistGrid}>
                {wishlistProducts.map(product => (
                  <ProductCard key={product.id} product={{
                    id: product.id,
                    name: product.name,
                    description: product.description,
                    price: Number(product.price),
                    discountPrice: product.discount_price ? Number(product.discount_price) : null,
                    image: product.image_url,
                    stock: product.stock,
                    unit: product.unit
                  }} />
                ))}
              </div>
            )}
          </div>

        </main>
      </div>
    </div>
  );
}
