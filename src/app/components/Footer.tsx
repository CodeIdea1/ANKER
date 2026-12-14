'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FaFacebookF, FaInstagram, FaTwitter, FaLinkedinIn } from 'react-icons/fa';
import styles from '../styles/Footer.module.css';

gsap.registerPlugin(ScrollTrigger);

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [formData, setFormData] = useState({ email: '' });

  useEffect(() => {
    const footer = footerRef.current;
    const content = contentRef.current;

    if (!footer || !content) return;

    const sections = content.querySelectorAll(`.${styles.section}`);
    const socialIcons = content.querySelectorAll(`.${styles.socialIcon}`);
    const bottomBar = footer.querySelector(`.${styles.bottomBar}`);

    gsap.fromTo(
      sections,
      { opacity: 0, y: 50 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: footer,
          start: 'top 80%',
        },
      }
    );

    gsap.fromTo(
      socialIcons,
      { scale: 0, rotation: -180 },
      {
        scale: 1,
        rotation: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: 'back.out(1.7)',
        scrollTrigger: {
          trigger: footer,
          start: 'top 80%',
        },
      }
    );

    gsap.fromTo(
      bottomBar,
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        delay: 0.5,
        scrollTrigger: {
          trigger: footer,
          start: 'top 80%',
        },
      }
    );
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Newsletter submitted:', formData);
    setFormData({ email: '' });
  };

  return (
    <footer ref={footerRef} className={styles.footer}>
      <div ref={contentRef} className={styles.content}>
        <div className={styles.section}>
          <h3 className={styles.logo}>⚡ Anker</h3>
          <p className={styles.description}>
            Premium charging technology engineered for performance and reliability.
          </p>
          <div className={styles.socialIcons}>
            <a href="#" className={styles.socialIcon}><FaFacebookF /></a>
            <a href="#" className={styles.socialIcon}><FaInstagram /></a>
            <a href="#" className={styles.socialIcon}><FaTwitter /></a>
            <a href="#" className={styles.socialIcon}><FaLinkedinIn /></a>
          </div>
        </div>

        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Quick Links</h4>
          <ul className={styles.linkList}>
            <li><a href="#">Home</a></li>
            <li><a href="#">Power Banks</a></li>
            <li><a href="#">Chargers</a></li>
            <li><a href="#">About Anker</a></li>
          </ul>
        </div>

        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Our Services</h4>
          <ul className={styles.linkList}>
            <li><a href="#">Free Shipping Over $99</a></li>
            <li><a href="#">18-Month Warranty</a></li>
            <li><a href="#">Tech Support</a></li>
            <li><a href="#">Returns</a></li>
          </ul>
        </div>

        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>JOIN OUR NEWSLETTER</h4>
          <p className={styles.formDescription}>and grab your welcome reward.</p>
          <form className={styles.contactForm} onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="Your email"
              className={styles.input}
              value={formData.email}
              onChange={(e) => setFormData({ email: e.target.value })}
              required
            />
            <button type="submit" className={styles.submitBtn}>SUBMIT</button>
          </form>
        </div>
      </div>

      <div className={styles.bottomBar}>
        <p>© 2024 Anker Innovations. All rights reserved</p>
      </div>
    </footer>
  );
}
