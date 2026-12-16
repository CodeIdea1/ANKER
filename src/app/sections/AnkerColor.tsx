'use client';
import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { Instrument_Sans, Unbounded } from 'next/font/google';
import { gsap } from 'gsap';
import styles from '../styles/AnkerColor.module.css';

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

const featureData = {
  fastCharging: {
    image: '/anker-colors/6e0faa3a-808a-4871-9557-90a5855533ba.png',
    imageAlt: 'Anker Prime 165W power bank in Rose Pink',
    title: '165W fast charging',
    description: 'Charge a laptop and two more devices at once with high-speed USB-C power delivery and intelligent PowerIQ distribution.',
    buttonText: 'Shop fast-charging power banks'
  },
  capacity: {
    image: '/anker-colors/271d9156-c1e8-4d08-a6c4-d64f9ce63023.png',
    imageAlt: 'Anker Prime 165W power bank in Arctic Silver',
    title: '24,000mAh capacity',
    description: 'Carry dependable backup power for phones, tablets, laptops, and accessories throughout flights, workdays, and weekends.',
    buttonText: 'Shop high-capacity power banks'
  },
  travelReady: {
    image: '/anker-colors/df9c31b0-8a4c-44fb-bff0-49391df91c74.png',
    imageAlt: 'Anker Prime 165W power bank in Midnight Black',
    title: 'Built for travel',
    description: 'A compact aluminum shell, reinforced corners, and an included travel pouch make the Anker 165W ready for every commute.',
    buttonText: 'Shop travel power banks'
  }
};

export default function FeatureTypes() {
  const [selected, setSelected] = useState<'fastCharging' | 'capacity' | 'travelReady'>('travelReady');
  const imageRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    gsap.fromTo(imageRef.current,
      { opacity: 0.5, scale: 0.96 },
      { opacity: 1, scale: 1, duration: 0.5, ease: 'power2.out' }
    );

    gsap.fromTo([titleRef.current, descRef.current, buttonRef.current],
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out' }
    );
  }, [selected]);

  return (
    <section className={`${fontDisplay.variable} ${fontSans.variable} ${styles.container} section`}>
      <div className={styles.content}>
        <div className={styles.column}>
          <p className={styles.eyebrow}>Anker Prime · 165W</p>
          <h2 className={styles.mainTitle}>Power bank features</h2>
          <ul className={styles.lensOptions}>
            <li 
              className={selected === 'fastCharging' ? styles.active : ''}
              onClick={() => setSelected('fastCharging')}
            >
              Fast charging
            </li>
            <li 
              className={selected === 'capacity' ? styles.active : ''}
              onClick={() => setSelected('capacity')}
            >
              High capacity
            </li>
            <li 
              className={selected === 'travelReady' ? styles.active : ''}
              onClick={() => setSelected('travelReady')}
            >
              Travel ready
            </li>
          </ul>
          <button className={styles.discoverButton}>
            <span>Discover all power banks</span>
            <svg className={styles.buttonArrow} viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 12h16M14 6l6 6-6 6" />
            </svg>
          </button>
        </div>

        <div className={styles.productPanel}>
          <div className={styles.imageGlow} aria-hidden="true" />
          <div ref={imageRef} className={styles.imageFrame}>
            <Image
              key={featureData[selected].image}
              className={styles.productImage}
              src={featureData[selected].image}
              alt={featureData[selected].imageAlt}
              fill
              sizes="(max-width: 1024px) 80vw, 35vw"
              priority
            />
          </div>
        </div>

        <div className={styles.column}>
          <h3 ref={titleRef} className={styles.contentTitle}>{featureData[selected].title}</h3>
          <p ref={descRef} className={styles.contentDescription}>{featureData[selected].description}</p>
          <button ref={buttonRef} className={styles.shopButton}>
            <span>{featureData[selected].buttonText}</span>
            <svg className={styles.buttonArrow} viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 12h16M14 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
