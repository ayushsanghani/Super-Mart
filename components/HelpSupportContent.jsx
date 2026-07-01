"use client";

import { useState } from "react";
import { useCart } from "@/components/CartContext";
import styles from "./HelpSupportContent.module.css";

const FAQ_DATA = [
  {
    category: "Ordering",
    icon: "🛒",
    items: [
      {
        id: "ord-1",
        question: "How do I place an order?",
        answer: "Browse products, add items to your cart, proceed to checkout, and place your order."
      },
      {
        id: "ord-2",
        question: "What is the minimum order amount?",
        answer: "The minimum order amount is based on the value configured in Site Settings and is applied automatically."
      }
    ]
  },
  {
    category: "Delivery",
    icon: "🚚",
    items: [
      {
        id: "del-1",
        question: "When will my order be delivered?",
        answer: "Orders are delivered according to the delivery schedule and availability in your area."
      },
      {
        id: "del-2",
        question: "How can I get free delivery?",
        answer: "Free delivery is applied automatically when the order value reaches the configured Free Delivery Threshold."
      }
    ]
  },
  {
    category: "Payments",
    icon: "💳",
    items: [
      {
        id: "pay-1",
        question: "Which payment methods are supported?",
        answer: "Cash on Delivery (COD) and online payment methods supported by the website."
      }
    ]
  },
  {
    category: "Account",
    icon: "👤",
    items: [
      {
        id: "acc-1",
        question: "How do I sign in?",
        answer: "Use the Continue with Google option to securely access your account."
      },
      {
        id: "acc-2",
        question: "How can I view my orders?",
        answer: "Open the Profile Page and select My Orders."
      }
    ]
  }
];

export default function HelpSupportContent() {
  const { settings } = useCart();
  
  // Dynamic support number from site settings, fallback to 9265838104
  const rawSupportNumber = settings?.whatsappNumber || "9265838104";
  const cleanNumber = rawSupportNumber.toString().replace(/[^0-9]/g, '');
  const displayPhone = cleanNumber || "9265838104";
  const whatsappPhone = displayPhone.length === 10 ? `91${displayPhone}` : displayPhone;

  // By default, let's keep all FAQs open for effortless mobile reading
  const [openItems, setOpenItems] = useState(() => {
    const allIds = [];
    FAQ_DATA.forEach(cat => cat.items.forEach(item => allIds.push(item.id)));
    return allIds;
  });

  const toggleItem = (id) => {
    setOpenItems(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleCall = () => {
    window.location.href = `tel:${displayPhone}`;
  };

  const handleWhatsApp = () => {
    window.open(`https://wa.me/${whatsappPhone}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className={styles.container}>
      {/* --- SUPPORT ACTION BUTTONS --- */}
      <section className={styles.actionsSection}>
        <h3 className={styles.actionsHeader}>Need Quick Help?</h3>
        <p className={styles.actionsSubtitle}>Connect instantly with our support team using the options below.</p>
        
        <div className={styles.buttonsGrid}>
          {/* Call Us Button */}
          <button 
            type="button" 
            className={`${styles.supportCard} ${styles.callCard}`}
            onClick={handleCall}
            aria-label={`Call Support at ${displayPhone}`}
          >
            <div className={styles.callIconCircle}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
              </svg>
            </div>
            <div className={styles.cardContent}>
              <h4 className={styles.cardTitle}>Call Us</h4>
              <p className={styles.cardSubtitle}>Initiate a phone call</p>
              <span className={styles.cardPhone}>+91 {displayPhone}</span>
            </div>
          </button>

          {/* Chat on WhatsApp Button */}
          <button 
            type="button" 
            className={`${styles.supportCard} ${styles.whatsappCard}`}
            onClick={handleWhatsApp}
            aria-label={`Chat on WhatsApp at +91 ${displayPhone}`}
          >
            <div className={styles.whatsappIconCircle}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"></path>
              </svg>
            </div>
            <div className={styles.cardContent}>
              <h4 className={styles.cardTitle}>Chat on WhatsApp</h4>
              <p className={styles.cardSubtitle}>Open 24/7 WhatsApp chat</p>
              <span className={styles.cardPhone}>+91 {displayPhone}</span>
            </div>
          </button>
        </div>
      </section>

      {/* --- FAQ SECTION --- */}
      <section className={styles.faqSection}>
        <h3 className={styles.faqHeaderTitle}>Frequently Asked Questions</h3>
        
        {FAQ_DATA.map((group) => (
          <div key={group.category} className={styles.faqCategoryGroup}>
            <h4 className={styles.categoryTitle}>
              <span>{group.icon}</span>
              <span>{group.category}</span>
            </h4>
            
            <div className={styles.faqList}>
              {group.items.map((item) => {
                const isOpen = openItems.includes(item.id);
                return (
                  <div key={item.id} className={styles.faqItem}>
                    <button 
                      type="button"
                      className={styles.faqQuestionBtn} 
                      onClick={() => toggleItem(item.id)}
                      aria-expanded={isOpen}
                    >
                      <div className={styles.questionLeft}>
                        <span className={styles.qBadge}>Q</span>
                        <span className={styles.faqQuestionText}>{item.question}</span>
                      </div>
                      <div className={`${styles.faqToggleIcon} ${isOpen ? styles.open : ""}`}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="6 9 12 15 18 9"></polyline>
                        </svg>
                      </div>
                    </button>
                    
                    {isOpen && (
                      <div className={styles.faqAnswerBox}>
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
