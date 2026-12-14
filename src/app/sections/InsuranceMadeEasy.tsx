'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import styles from '../styles/InsuranceMadeEasy.module.css';

gsap.registerPlugin(ScrollTrigger);

export default function WhatsInTheBox() {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || !imageRef.current) return;

    gsap.fromTo(imageRef.current,
      { y: 50 },
      {
        y: -50,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
        },
      }
    );

    const contentElements = [titleRef.current, descRef.current, listRef.current, buttonsRef.current].filter(Boolean);

    gsap.fromTo(contentElements,
      { y: 80, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 1,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 70%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  }, []);

  return (
    <section ref={containerRef} className={`${styles.container} section`}>
      <div className={styles.imageColumn}>
        <img ref={imageRef} src="/GL_HP_restyle_insurance_D_M.avif" alt="Anker 165W Power Bank" className={styles.mainImage} />
      </div>

      <div className={styles.contentColumn}>
        <h2 ref={titleRef} className={styles.title}>Everything in the box, ready to go.</h2>
        <p ref={descRef} className={styles.description}>
          The Anker 165W comes with everything you need to power your entire setup right out of the box — no extra cables required.
        </p>
        <ul ref={listRef} className={styles.description} style={{ paddingLeft: '1.2rem', lineHeight: 2 }}>
          <li>1× Anker 165W Power Bank</li>
          <li>1× USB-C to USB-C Cable (240W)</li>
          <li>1× Travel Pouch</li>
          <li>1× Quick Start Guide</li>
        </ul>
        <div ref={buttonsRef} className={styles.buttons}>
          <button className={styles.primaryButton}>Buy Now — $149.99</button>
          <button className={styles.secondaryButton}>View Specs</button>
        </div>
      </div>
    </section>
  );
}
