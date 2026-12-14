'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sora, Inter } from 'next/font/google';
import styles from '../styles/Navbar.module.css';

const fontDisplay = Sora({
  subsets: ['latin'],
  weight: ['300', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});
const fontSans = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

gsap.registerPlugin(ScrollTrigger);

const PROMO_H = 32;
const NAV_H = 64;

const NAV_LINKS = [
  { href: '#chargers', label: 'Chargers' },
  { href: '#power-banks', label: 'Power Banks' },
  { href: '#cables', label: 'Cables' },
  { href: '#accessories', label: 'Accessories' },
  { href: '#deals', label: 'Deals' },
];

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
    <div className={styles.countdown} aria-label="Offer ends in">
      <span className={styles.timeBox}>{String(hours).padStart(2, '0')}</span>
      <span className={styles.separator}>:</span>
      <span className={styles.timeBox}>{String(minutes).padStart(2, '0')}</span>
      <span className={styles.separator}>:</span>
      <span className={styles.timeBox}>{String(seconds).padStart(2, '0')}</span>
    </div>
  );
};

const Navbar = () => {
  const headerRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const menuOpenRef = useRef(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    menuOpenRef.current = isMenuOpen;
  }, [isMenuOpen]);

  /* الهيدر: فوق = كامل، سكرول لتحت = يختفي (الأنيميشن يبان كله)، سكرول لفوق = ناف فقط */
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    let state: 'top' | 'up' | 'hidden' = 'top';

    const go = (next: typeof state) => {
      if (next === state) return;
      state = next;
      setIsScrolled(next !== 'top');
      const y = next === 'top' ? 0 : next === 'up' ? -PROMO_H : -(PROMO_H + NAV_H + 12);
      gsap.to(header, { y, duration: 0.5, ease: 'power3.out', overwrite: true });
    };

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          const y = self.scroll();
          if (y < 40) go('top');
          else if (menuOpenRef.current || self.direction === -1) go('up');
          else if (y > 120) go('hidden');
        },
      });
    });

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (isSearchOpen) searchInputRef.current?.focus();
  }, [isSearchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setIsCartOpen(false);
      setIsFavoritesOpen(false);
      setIsSearchOpen(false);
      setIsMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const closePanels = () => {
    setIsCartOpen(false);
    setIsFavoritesOpen(false);
  };

  return (
    <div className={`${fontDisplay.variable} ${fontSans.variable} ${styles.root}`}>
      <header ref={headerRef} className={styles.header}>
        {/* Promo bar */}
        <div className={styles.topNav}>
          <div className={styles.topNavContent}>
            <span className={styles.promoLong}>Free express shipping over $99</span>
            <span className={styles.promoCode}>POWER165</span>
            <CountdownTimer />
            <div className={styles.links}>
              <a href="#warranty">Warranty</a>
              <a href="#compare">Compare models</a>
            </div>
          </div>
        </div>

        {/* Main nav */}
        <nav
          className={`${styles.mainNav} ${isScrolled ? styles.mainNavSolid : ''}`}
          aria-label="Main"
        >
          <div className={styles.mainNavContent}>
            <a href="/" className={styles.logo} aria-label="Home">
              {logoFailed ? (
                <span className={styles.wordmark}>ANKER</span>
              ) : (
                <img src="/logo.png" alt="Anker" onError={() => setLogoFailed(true)} />
              )}
            </a>

            <ul className={styles.navLinks}>
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href}>{l.label}</a>
                </li>
              ))}
            </ul>

            <div className={styles.icons}>
              <div className={styles.searchContainer}>
                <button
                  className={`${styles.searchButton} ${isSearchOpen ? styles.searchButtonActive : ''}`}
                  onClick={() => setIsSearchOpen(!isSearchOpen)}
                  aria-label="Search"
                  aria-expanded={isSearchOpen}
                >
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.35-4.35" />
                  </svg>
                </button>
                <input
                  ref={searchInputRef}
                  type="text"
                  className={`${styles.searchInput} ${isSearchOpen ? styles.searchInputOpen : ''}`}
                  placeholder="Search products"
                  tabIndex={isSearchOpen ? 0 : -1}
                  onBlur={() => setTimeout(() => setIsSearchOpen(false), 200)}
                />
              </div>

              <button className={styles.iconButton} onClick={() => setIsFavoritesOpen(true)} aria-label="Favorites">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </button>

              <button className={styles.iconButton} onClick={() => setIsCartOpen(true)} aria-label="Cart">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
                <span className={styles.badge}>0</span>
              </button>

              <a href="#collection" className={styles.shopButton}>
                Buy now
              </a>

              <button
                className={`${styles.menuButton} ${isMenuOpen ? styles.menuButtonOpen : ''}`}
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                aria-label="Menu"
                aria-expanded={isMenuOpen}
              >
                <span />
                <span />
              </button>
            </div>
          </div>

          {/* Mobile menu */}
          <div className={`${styles.mobileMenu} ${isMenuOpen ? styles.mobileMenuOpen : ''}`}>
            <ul>
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} onClick={() => setIsMenuOpen(false)}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <a href="#collection" className={styles.mobileCta} onClick={() => setIsMenuOpen(false)}>
              Buy now
            </a>
          </div>
        </nav>
      </header>

      {/* Cart sidebar */}
      <aside className={`${styles.sidebar} ${isCartOpen ? styles.sidebarOpen : ''}`} aria-hidden={!isCartOpen}>
        <div className={styles.sidebarHeader}>
          <h3>Shopping cart</h3>
          <button className={styles.closeButton} onClick={() => setIsCartOpen(false)} aria-label="Close">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div className={styles.sidebarContent}>
          <div className={styles.emptyState}>
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            <p>Your cart is empty</p>
            <a href="#collection" className={styles.emptyCta} onClick={closePanels}>
              Browse power banks
            </a>
          </div>
        </div>
      </aside>

      {/* Favorites sidebar */}
      <aside className={`${styles.sidebar} ${isFavoritesOpen ? styles.sidebarOpen : ''}`} aria-hidden={!isFavoritesOpen}>
        <div className={styles.sidebarHeader}>
          <h3>Favorites</h3>
          <button className={styles.closeButton} onClick={() => setIsFavoritesOpen(false)} aria-label="Close">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div className={styles.sidebarContent}>
          <div className={styles.emptyState}>
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            <p>No favorites yet</p>
          </div>
        </div>
      </aside>

      {(isCartOpen || isFavoritesOpen) && <div className={styles.overlay} onClick={closePanels} />}
    </div>
  );
};

export default Navbar;