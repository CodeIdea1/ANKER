'use client';

import { useState } from 'react';
import { Instrument_Sans, Unbounded } from 'next/font/google';
import Image from 'next/image';
import styles from '../styles/LensTypes.module.css';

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

const colors = [
  {
    name: 'Midnight Black',
    src: '/anker-colors/df9c31b0-8a4c-44fb-bff0-49391df91c74.png',
    alt: 'Anker Prime 165W power bank in Midnight Black',
  },
  {
    name: 'Rose Pink',
    src: '/anker-colors/6e0faa3a-808a-4871-9557-90a5855533ba.png',
    alt: 'Anker Prime 165W power bank in Rose Pink',
  },
  {
    name: 'Arctic Silver',
    src: '/anker-colors/271d9156-c1e8-4d08-a6c4-d64f9ce63023.png',
    alt: 'Anker Prime 165W power bank in Arctic Silver',
  },
];

export default function AnkerColors() {
  const [selectedColor, setSelectedColor] = useState(0);
  const selected = colors[selectedColor];

  return (
    <section
      id="anker-colors"
      className={`${fontDisplay.variable} ${fontSans.variable} ${styles.container} section`}
      aria-labelledby="anker-colors-title"
    >
      <div className={styles.productPanel}>
        <div className={styles.imageGlow} aria-hidden="true" />
        <div key={selected.src} className={styles.mainImageFrame}>
          <Image
            className={styles.productImage}
            src={selected.src}
            alt={selected.alt}
            fill
            sizes="(max-width: 900px) 90vw, 40vw"
          />
        </div>
        <span className={styles.productBadge}>ANKER PRIME <b>165W</b></span>
      </div>

      <div className={styles.content}>
        <p className={styles.eyebrow}>ANKER PRIME · 165W</p>
        <h2 id="anker-colors-title" className={styles.title}>Anker Colors</h2>
        <p className={styles.description}>
          Same powerful performance. Choose the finish that fits your style.
        </p>
        <p className={styles.selectedLabel}>Color <span>{selected.name}</span></p>

        <div className={styles.colorOptions} role="group" aria-label="Choose a power bank color">
          {colors.map((color, index) => (
            <button
              key={color.src}
              type="button"
              className={`${styles.colorOption} ${selectedColor === index ? styles.active : ''}`}
              onClick={() => setSelectedColor(index)}
              aria-label={color.name}
              aria-pressed={selectedColor === index}
            >
              <span className={styles.thumbnail}>
                <Image src={color.src} alt="" fill sizes="100px" />
              </span>
              <span className={styles.colorName}>{color.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
