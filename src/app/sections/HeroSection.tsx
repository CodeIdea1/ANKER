'use client';

import { useEffect, useRef } from 'react';
import styles from '../styles/HeroSection.module.css';

const HeroSection = () => {
  const sliderRef = useRef<HTMLDivElement>(null);
  const magnifyingSliderRef1 = useRef<HTMLDivElement>(null);
  const magnifyingSliderRef2 = useRef<HTMLDivElement>(null);

  const slides = [
    'Clear Vision',
    'Comfort All Day',
    'Precision Lenses',
    'Eye Care First',
    'Crafted for Clarity',
    'See Better. Live Better.',
    'Daily Eye Comfort',
    'Vision You Can Trust',
  ];

  useEffect(() => {
    const slider = sliderRef.current;
    const magnifyingSlider1 = magnifyingSliderRef1.current;
    const magnifyingSlider2 = magnifyingSliderRef2.current;
    if (!slider || !magnifyingSlider1 || !magnifyingSlider2) return;

    let animationId: number;
    let position = 0;
    const speed = 1.7; // سرعة الحركة

    const animate = () => {
      position -= speed;
      
      // حساب عرض مجموعة واحدة من السلايدات
      const singleSetWidth = slider.scrollWidth / 4; // لأننا نكرر 4 مرات
      
      // عند الوصول لنهاية المجموعة الأولى، نعود للبداية
      if (Math.abs(position) >= singleSetWidth) {
        position = position + singleSetWidth;
      }

      slider.style.transform = `translateX(${position}px)`;
      magnifyingSlider1.style.transform = `translateX(${position}px)`;
      magnifyingSlider2.style.transform = `translateX(${position}px)`;
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <section className={`${styles.heroSection} section`}>
      <div className={styles.sliderContainer}>
        <div ref={sliderRef} className={styles.slider}>
          {[...slides, ...slides, ...slides, ...slides].map((text, index) => (
            <div key={index} className={styles.slide}>
              <h2 className={styles.slideText}>{text}</h2>
            </div>
          ))}
        </div>
        
        <img src="/glasses2 (1).png" alt="Glasses" className={styles.glassesImage} />
        
        <div className={styles.magnifyingGlasses}>
          <div className={styles.magnifyingGlass}>
            <div ref={magnifyingSliderRef1} className={styles.magnifyingSlider}>
              {[...slides, ...slides, ...slides, ...slides].map((text, index) => (
                <div key={`mag-${index}`} className={styles.magnifyingSlide}>
                  <h2 className={styles.magnifyingText}>{text}</h2>
                </div>
              ))}
            </div>
          </div>
          
          <div className={styles.magnifyingGlass}>
            <div ref={magnifyingSliderRef2} className={styles.magnifyingSlider}>
              {[...slides, ...slides, ...slides, ...slides].map((text, index) => (
                <div key={`mag2-${index}`} className={styles.magnifyingSlide}>
                  <h2 className={styles.magnifyingText}>{text}</h2>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;