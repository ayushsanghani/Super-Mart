"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import styles from "./Search.module.css";
import ProductCard from "../../components/ProductCard";

export default function SearchPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [hasSearched, setHasSearched] = useState(false);
  
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);

  // Auto-focus input on mount
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  // Handle outside click to close suggestions
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        suggestionsRef.current && 
        !suggestionsRef.current.contains(event.target) &&
        inputRef.current && 
        !inputRef.current.contains(event.target)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced Search API call
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.trim().length > 0) {
        setIsSearching(true);
        try {
          const res = await fetch(`/api/products/search?q=${encodeURIComponent(searchQuery)}`);
          const data = await res.json();
          if (data.success) {
            setSearchResults(data.products);
            setHasSearched(true);
          }
        } catch (error) {
          console.error("Search failed", error);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
        setHasSearched(false);
        setShowSuggestions(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  // Handle Keyboard Navigation
  const handleKeyDown = (e) => {
    if (!showSuggestions || searchResults.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev < searchResults.length - 1 ? prev + 1 : prev));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && activeIndex < searchResults.length) {
        handleSuggestionClick(searchResults[activeIndex]);
      } else {
        setShowSuggestions(false);
      }
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
      setActiveIndex(-1);
    }
  };

  const handleSuggestionClick = (product) => {
    setSearchQuery(product.name);
    setShowSuggestions(false);
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setHasSearched(false);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  // Helper to highlight matching text
  const highlightText = (text, highlight) => {
    if (!highlight.trim()) return text;
    const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
    return (
      <span>
        {parts.map((part, i) => 
          part.toLowerCase() === highlight.toLowerCase() ? 
            <span key={i} className={styles.highlight}>{part}</span> : part
        )}
      </span>
    );
  };

  return (
    <div className={styles.searchPage}>
      <header className={styles.searchHeader}>
        <div className={`container ${styles.headerContainer}`}>
          <button className={styles.backBtn} onClick={() => router.back()} aria-label="Go back">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
          </button>
          
          <div className={styles.searchInputWrapper}>
            <svg className={styles.searchIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input 
              ref={inputRef}
              type="text" 
              placeholder='Search for "Milk", "Bread", "Eggs"...' 
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
                setActiveIndex(-1);
              }}
              onFocus={() => { if (searchQuery.trim() !== "") setShowSuggestions(true); }}
              onKeyDown={handleKeyDown}
              className={styles.searchInput}
              aria-expanded={showSuggestions}
            />
            {searchQuery && (
              <button className={styles.clearBtn} onClick={clearSearch} aria-label="Clear search">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            )}

            {/* Suggestions Dropdown */}
            {showSuggestions && searchQuery.trim() !== "" && searchResults.length > 0 && (
              <div className={styles.suggestionsWrapper} ref={suggestionsRef}>
                {searchResults.slice(0, 6).map((product, index) => (
                  <div 
                    key={`sug-${product.id}`}
                    className={`${styles.suggestionItem} ${index === activeIndex ? styles.suggestionActive : ''}`}
                    onClick={() => handleSuggestionClick(product)}
                    onMouseEnter={() => setActiveIndex(index)}
                  >
                    <div className={styles.suggestionImage}>
                      {product.image ? (
                        <img src={product.image} alt={product.name} />
                      ) : (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{color: 'var(--text-muted)'}}>
                          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                          <circle cx="8.5" cy="8.5" r="1.5"></circle>
                          <polyline points="21 15 16 10 5 21"></polyline>
                        </svg>
                      )}
                    </div>
                    <div className={styles.suggestionText}>
                      {highlightText(product.name, searchQuery)}
                      {product.category && <span style={{fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block'}}>{product.category.name}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      <main className={`container ${styles.mainContent}`}>
        {isSearching && !hasSearched ? (
          <div className={styles.loadingSpinner}>
            <div className={styles.spinner}></div>
          </div>
        ) : hasSearched && searchQuery.trim() !== "" ? (
          <>
            <div className={styles.resultsHeader}>
              <h1 className={styles.resultsTitle}>
                Showing results for <span>"{searchQuery}"</span>
              </h1>
            </div>
            
            {searchResults.length > 0 ? (
              <div className={styles.productGrid}>
                {searchResults.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className={styles.noResults}>
                <div className={styles.noResultsIcon}>
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    <line x1="9" y1="9" x2="13" y2="13"></line>
                    <line x1="13" y1="9" x2="9" y2="13"></line>
                  </svg>
                </div>
                <h3>No products found</h3>
                <p>We couldn't find anything matching "{searchQuery}". Try searching for something else like "Milk" or "Bread".</p>
              </div>
            )}
          </>
        ) : (
          <div className={styles.noResults} style={{ opacity: 0.5 }}>
            <div className={styles.noResultsIcon}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </div>
            <p>Start typing to search for products</p>
          </div>
        )}
      </main>
    </div>
  );
}
