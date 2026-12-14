'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import styles from '../styles/SpeedyDelivery.module.css';

gsap.registerPlugin(ScrollTrigger);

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
    <section ref={containerRef} className={`${styles.container} section`}>
      <div ref={bgRef} className={styles.background}></div>
      <div ref={contentRef} className={styles.content}>
        <h2 className={styles.title}>One bank. Three devices. Zero compromise.</h2>
        <p className={styles.description}>
          Charge your laptop, tablet, and phone at full speed simultaneously.<br />
          Available now with free express shipping on orders over $99.
        </p>
        <button className={styles.button}>Shop Anker 165W</button>
      </div>
    </section>
  );
}
