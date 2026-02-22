'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import styles from '../styles/Navbar.module.css';

gsap.registerPlugin(ScrollTrigger);

const Navbar = () => {
  const topNavRef = useRef<HTMLDivElement>(null);
  const mainNavRef = useRef<HTMLDivElement>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    const topNav = topNavRef.current;
    const mainNav = mainNavRef.current;
    if (!topNav || !mainNav) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: 'body',
        start: 'top top-=50',
        end: 'top top-=150',
        onEnter: () => {
          gsap.to(topNav, {
            yPercent: -100,
            duration: 0.6,
            ease: 'power2.inOut'
          });
          gsap.to(mainNav, {
            y: -40,
            duration: 0.6,
            ease: 'power2.inOut'
          });
        },
        onLeaveBack: () => {
          gsap.to(topNav, {
            yPercent: 0,
            duration: 0.6,
            ease: 'power2.inOut'
          });
          gsap.to(mainNav, {
            y: 0,
            duration: 0.6,
            ease: 'power2.inOut'
          });
        }
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <>
      <div ref={topNavRef} className={styles.topNav}>
        <div className={styles.topNavContent}>
          <div className={styles.promoText}>
            45% Off Lenses + Free Case | Code: FEBSTYLE | Shop now
          </div>
          <CountdownTimer />
          <div className={styles.links}>
            <a href="#terms">Terms &amp; Conditions</a>
            <a href="#insurance">Use insurance benefits</a>
          </div>
        </div>
      </div>
      
      <nav ref={mainNavRef} className={styles.mainNav}>
        <div className={styles.mainNavContent}>
          <div className={styles.logo}>
            <img src="/logo.png" alt="Logo" />
          </div>
          <ul className={styles.navLinks}>
            <li><a href="#eyeglasses">Eyeglasses</a></li>
            <li><a href="#sunglasses">Sunglasses</a></li>
            <li><a href="#ai-glasses">AI Glasses</a></li>
            <li><a href="#premium-brands">Premium Brands</a></li>
            <li><a href="#lenses">Lenses</a></li>
          </ul>
          <div className={styles.icons}>
            <div className={styles.searchContainer}>
              <button 
                className={`${styles.searchButton} ${isSearchOpen ? styles.searchButtonActive : ''}`} 
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                aria-label="Search"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/>
                  <path d="m21 21-4.35-4.35"/>
                </svg>
              </button>
              <input 
                type="text" 
                className={`${styles.searchInput} ${isSearchOpen ? styles.searchInputOpen : ''}`}
                placeholder="Search glasses..."
                onBlur={() => setTimeout(() => setIsSearchOpen(false), 200)}
              />
            </div>
            <button className={styles.iconButton} onClick={() => setIsFavoritesOpen(true)} aria-label="Favorites">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            </button>
            <button className={styles.iconButton} onClick={() => setIsCartOpen(true)} aria-label="Cart">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="9" cy="21" r="1"/>
                <circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
              <span className={styles.badge}>0</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Cart Sidebar */}
      <div className={`${styles.sidebar} ${isCartOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.sidebarHeader}>
          <h3>Shopping Cart</h3>
          <button className={styles.closeButton} onClick={() => setIsCartOpen(false)} aria-label="Close">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div className={styles.sidebarContent}>
          <div className={styles.emptyState}>
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="9" cy="21" r="1"/>
              <circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
            <p>Your cart is empty</p>
          </div>
        </div>
      </div>

      {/* Favorites Sidebar */}
      <div className={`${styles.sidebar} ${isFavoritesOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.sidebarHeader}>
          <h3>Favorites</h3>
          <button className={styles.closeButton} onClick={() => setIsFavoritesOpen(false)} aria-label="Close">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div className={styles.sidebarContent}>
          <div className={styles.emptyState}>
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
            <p>No favorites yet</p>
          </div>
        </div>
      </div>

      {/* Overlay */}
      {(isCartOpen || isFavoritesOpen) && (
        <div className={styles.overlay} onClick={() => { setIsCartOpen(false); setIsFavoritesOpen(false); }} />
      )}
    </>
  );
};

export default Navbar;

const CountdownTimer = () => {
  const [time, setTime] = useState(4065);

  useEffect(() => {
    const interval = setInterval(() => {
      setTime((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const hours = Math.floor(time / 3600);
  const minutes = Math.floor((time % 3600) / 60);
  const seconds = time % 60;

  return (
    <div className={styles.countdown}>
      <div className={styles.timeBox}>{String(hours).padStart(2, '0')}</div>
      <span className={styles.separator}>:</span>
      <div className={styles.timeBox}>{String(minutes).padStart(2, '0')}</div>
      <span className={styles.separator}>:</span>
      <div className={styles.timeBox}>{String(seconds).padStart(2, '0')}</div>
    </div>
  );
};
