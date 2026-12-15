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

const lensData = {
  transitions: {
    image: '/anker-colors/6e0faa3a-808a-4871-9557-90a5855533ba.png',
    imageAlt: 'Anker Prime 165W power bank in Rose Pink',
    title: 'Transitions®',
    description: 'They quickly darken in sunlight and fade back to clear indoors: protecting you from UV rays and filtering blue-violet light. Available in prescription and non-prescription glasses.',
    buttonText: 'Shop Transitions® lenses'
  },
  blueViolet: {
    image: '/anker-colors/271d9156-c1e8-4d08-a6c4-d64f9ce63023.png',
    imageAlt: 'Anker Prime 165W power bank in Arctic Silver',
    title: 'Blue-violet light lenses',
    description: 'Designed to reduce exposure to blue-violet light from natural and artificial sources. Available in prescription and non-prescription glasses.',
    buttonText: 'Shop Blue-violet light lenses'
  },
  prescriptionSun: {
    image: '/anker-colors/df9c31b0-8a4c-44fb-bff0-49391df91c74.png',
    imageAlt: 'Anker Prime 165W power bank in Midnight Black',
    title: 'Prescription sun',
    description: 'Protect your eyes from the sun, without compromising on your vision needs. Choose prescription sun lenses on any frame.',
    buttonText: 'Shop Prescription sun lenses'
  }
};

export default function LensTypes() {
  const [selected, setSelected] = useState<'transitions' | 'blueViolet' | 'prescriptionSun'>('prescriptionSun');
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
          <h2 className={styles.mainTitle}>Our lenses</h2>
          <ul className={styles.lensOptions}>
            <li 
              className={selected === 'transitions' ? styles.active : ''}
              onClick={() => setSelected('transitions')}
            >
              Transitions®
            </li>
            <li 
              className={selected === 'blueViolet' ? styles.active : ''}
              onClick={() => setSelected('blueViolet')}
            >
              Blue-violet light
            </li>
            <li 
              className={selected === 'prescriptionSun' ? styles.active : ''}
              onClick={() => setSelected('prescriptionSun')}
            >
              Prescription sun
            </li>
          </ul>
          <button className={styles.discoverButton}>
            <span>Discover all lenses</span>
            <svg className={styles.buttonArrow} viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 12h16M14 6l6 6-6 6" />
            </svg>
          </button>
        </div>

        <div className={styles.productPanel}>
          <div className={styles.imageGlow} aria-hidden="true" />
          <div ref={imageRef} className={styles.imageFrame}>
            <Image
              key={lensData[selected].image}
              className={styles.productImage}
              src={lensData[selected].image}
              alt={lensData[selected].imageAlt}
              fill
              sizes="(max-width: 1024px) 80vw, 35vw"
              priority
            />
          </div>
        </div>

        <div className={styles.column}>
          <h3 ref={titleRef} className={styles.contentTitle}>{lensData[selected].title}</h3>
          <p ref={descRef} className={styles.contentDescription}>{lensData[selected].description}</p>
          <button ref={buttonRef} className={styles.shopButton}>
            <span>{lensData[selected].buttonText}</span>
            <svg className={styles.buttonArrow} viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 12h16M14 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
