'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import styles from '../styles/RameAdvisor.module.css';

gsap.registerPlugin(ScrollTrigger);

export default function HowToCharge() {
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    cardsRef.current.forEach((card, index) => {
      if (!card) return;
      gsap.fromTo(card,
        { opacity: 0, rotationY: -90, x: -100, scale: 0.5 },
        {
          opacity: 1, rotationY: 0, x: 0, scale: 1,
          duration: 1.2, delay: index * 0.15, ease: 'elastic.out(1, 0.6)',
          scrollTrigger: { trigger: card, start: 'top 85%', toggleActions: 'play none none none' }
        }
      );
    });
  }, []);

  return (
    <section className={`${styles.container} section`}>
      <div className={styles.background}></div>
      <div className={styles.content}>
        <h2 className={styles.title}>Charged and ready in four steps.</h2>
        <p className={styles.description}>
          From unboxing to full power in under two hours. The Anker 165W is designed to get your devices running with zero friction.
        </p>
      </div>

      <div className={styles.cardsGrid}>
        <div className={styles.card} ref={(el) => { cardsRef.current[0] = el; }}>
          <div className={styles.icon}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#575D9B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="7" width="16" height="10" rx="2" />
              <path d="M22 11v2" />
            </svg>
          </div>
          <div className={styles.cardContent}>
            <h3 className={styles.cardTitle}>Plug in the power bank</h3>
            <p className={styles.cardText}>Connect the included 240W USB-C cable to the 140W port to recharge the Anker 165W itself in about 1.7 hours.</p>
          </div>
        </div>

        <div className={styles.card} ref={(el) => { cardsRef.current[1] = el; }}>
          <div className={styles.icon}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#575D9B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="5" y="2" width="14" height="20" rx="2" />
              <path d="M12 18h.01" />
            </svg>
          </div>
          <div className={styles.cardContent}>
            <h3 className={styles.cardTitle}>Connect your devices</h3>
            <p className={styles.cardText}>Plug your laptop into the 140W USB-C port, your tablet into the 25W port, and your phone into the USB-A port — all at once.</p>
          </div>
        </div>

        <div className={styles.card} ref={(el) => { cardsRef.current[2] = el; }}>
          <div className={styles.icon}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#575D9B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13 2 4 14h7l-1 8 9-12h-7z" />
            </svg>
          </div>
          <div className={styles.cardContent}>
            <h3 className={styles.cardTitle}>PowerIQ takes over</h3>
            <p className={styles.cardText}>PowerIQ 4.0 auto-detects each device and routes the right wattage to each port instantly — no settings needed.</p>
          </div>
        </div>

        <div className={styles.card} ref={(el) => { cardsRef.current[3] = el; }}>
          <div className={styles.icon}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#575D9B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3 5 6v5c0 4.5 3 8.2 7 10 4-1.8 7-5.5 7-10V6z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </div>
          <div className={styles.cardContent}>
            <h3 className={styles.cardTitle}>Go — fully powered</h3>
            <p className={styles.cardText}>Check the LED indicator, pack it in your bag and head out. 24,000mAh keeps you powered through flights, meetings, and long days.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
