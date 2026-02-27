'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import styles from '../styles/InsuranceMadeEasy.module.css';

gsap.registerPlugin(ScrollTrigger);

export default function InsuranceMadeEasy() {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const logosRef = useRef<HTMLImageElement>(null);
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

    const contentElements = [titleRef.current, descRef.current, logosRef.current, buttonsRef.current].filter(Boolean);
    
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
        <img ref={imageRef} src="/GL_HP_restyle_insurance_D_M.avif" alt="Insurance" className={styles.mainImage} />
      </div>

      <div className={styles.contentColumn}>
        <h2 ref={titleRef} className={styles.title}>Purchasing with insurance, made easy.</h2>
        <p ref={descRef} className={styles.description}>
          This is our promise to you. We accept most vision insurance plans, both in and out-of-network.
        </p>
        <img ref={logosRef} src="/insurance_logos_D.webp" alt="Insurance Logos" className={styles.logosImage} />
        <div ref={buttonsRef} className={styles.buttons}>
          <button className={styles.primaryButton}>Shop with insurance</button>
          <button className={styles.secondaryButton}>LEARN MORE</button>
        </div>
      </div>
    </section>
  );
}
