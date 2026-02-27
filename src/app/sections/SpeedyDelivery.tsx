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
        <h2 className={styles.title}>Ray-Ban and Oakley Meta AI Glasses Are Here</h2>
        <p className={styles.description}>
          Shop Meta AI Glasses by Ray-Ban and Oakley now.<br />
          Starting from $75 a month with Klarna and PayPal.
        </p>
        <button className={styles.button}>Shop AI GLASSES</button>
      </div>
    </section>
  );
}
