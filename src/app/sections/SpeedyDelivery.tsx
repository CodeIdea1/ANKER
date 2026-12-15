'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Instrument_Sans, Unbounded } from 'next/font/google';
import styles from '../styles/SpeedyDelivery.module.css';

gsap.registerPlugin(ScrollTrigger);

const fontDisplay = Unbounded({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-display',
  display: 'swap',
});
const fontSans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

export default function SpeedyDelivery() {
  const containerRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || !bgRef.current || !contentRef.current) return;

    gsap.to(bgRef.current, {
      y: '30%',
      ease: 'none',
      scrollTrigger: {
        trigger: containerRef.current,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
      },
    });

    gsap.to(contentRef.current, {
      y: -80,
      ease: 'none',
      scrollTrigger: {
        trigger: containerRef.current,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.5,
      },
    });
  }, []);

  return (
    <section ref={containerRef} className={`${fontDisplay.variable} ${fontSans.variable} ${styles.container} section`}>
      <div ref={bgRef} className={styles.background}></div>
      <div ref={contentRef} className={styles.content}>
        <p className={styles.eyebrow}>Power your setup</p>
        <h2 className={styles.title}>One bank. Three devices. Zero compromise.</h2>
        <p className={styles.description}>
          Charge your laptop, tablet, and phone at full speed simultaneously.<br />
          Available now with free express shipping on orders over $99.
        </p>
        <button className={styles.button}>
          <span>Shop Anker 165W</span>
          <svg className={styles.buttonArrow} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 12h16M14 6l6 6-6 6" />
          </svg>
        </button>
      </div>
    </section>
  );
}
