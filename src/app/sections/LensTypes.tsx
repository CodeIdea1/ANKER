'use client';
import { useState, useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import styles from '../styles/LensTypes.module.css';

const chargingData = {
  laptop: {
    video: 'https://media.glasses.com/2021/CAMPAINGS/NEWGL/HP/VideoLenti/TRANSITIONS_D.mp4',
    title: 'Laptop Charging',
    description: 'The 140W USB-C port charges a MacBook Pro 16" from 0 to 50% in under 50 minutes. Full charge in 100 minutes — the fastest available on any power bank today.',
    buttonText: 'Learn about laptop charging'
  },
  multi: {
    video: 'https://media.glasses.com/2021/CAMPAINGS/NEWGL/HP/VideoLenti/BLUELIGHT_D.mp4',
    title: 'Multi-Device',
    description: 'Two USB-C ports and one USB-A port deliver simultaneous output without throttling. PowerIQ 4.0 distributes wattage intelligently across all connected devices.',
    buttonText: 'Explore multi-device charging'
  },
  phone: {
    video: 'https://media.glasses.com/2021/CAMPAINGS/NEWGL/HP/VideoLenti/SUN_D.mp4',
    title: 'Phone Fast Charge',
    description: 'Charges iPhone 15 Pro to 50% in 30 minutes via USB-C. Compatible with Samsung Super Fast Charge 2.0 and all major fast-charge standards.',
    buttonText: 'View phone compatibility'
  }
};

export default function ChargingModes() {
  const [selected, setSelected] = useState<'laptop' | 'multi' | 'phone'>('phone');
  const [currentVideo, setCurrentVideo] = useState(chargingData.phone.video);
  const video1Ref = useRef<HTMLVideoElement>(null);
  const video2Ref = useRef<HTMLVideoElement>(null);
  const [activeVideo, setActiveVideo] = useState<1 | 2>(1);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const newVideo = chargingData[selected].video;
    if (newVideo === currentVideo) return;

    const currentRef = activeVideo === 1 ? video1Ref.current : video2Ref.current;
    const nextRef = activeVideo === 1 ? video2Ref.current : video1Ref.current;

    if (nextRef) {
      nextRef.src = newVideo;
      nextRef.load();
      nextRef.play();
    }

    gsap.to(currentRef, {
      opacity: 0, duration: 0.5, ease: 'power2.inOut',
      onComplete: () => {
        setActiveVideo(activeVideo === 1 ? 2 : 1);
        setCurrentVideo(newVideo);
        if (nextRef) gsap.set(nextRef, { opacity: 1 });
      }
    });

    gsap.fromTo([titleRef.current, descRef.current, buttonRef.current],
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out' }
    );
  }, [selected]);

  return (
    <section className={`${styles.container} section`}>
      <video ref={video1Ref} className={styles.backgroundVideo} autoPlay loop muted playsInline style={{ opacity: activeVideo === 1 ? 1 : 0 }}>
        <source src={currentVideo} type="video/mp4" />
      </video>
      <video ref={video2Ref} className={styles.backgroundVideo} loop muted playsInline style={{ opacity: 0 }} />

      <div className={styles.content}>
        <div className={styles.column}>
          <h2 className={styles.mainTitle}>Charging modes</h2>
          <ul className={styles.lensOptions}>
            <li className={selected === 'laptop' ? styles.active : ''} onClick={() => setSelected('laptop')}>
              Laptop
            </li>
            <li className={selected === 'multi' ? styles.active : ''} onClick={() => setSelected('multi')}>
              Multi-device
            </li>
            <li className={selected === 'phone' ? styles.active : ''} onClick={() => setSelected('phone')}>
              Phone
            </li>
          </ul>
          <button className={styles.discoverButton}>Compare all models</button>
        </div>

        <div className={styles.column}></div>

        <div className={styles.column}>
          <h3 ref={titleRef} className={styles.contentTitle}>{chargingData[selected].title}</h3>
          <p ref={descRef} className={styles.contentDescription}>{chargingData[selected].description}</p>
          <button ref={buttonRef} className={styles.shopButton}>{chargingData[selected].buttonText}</button>
        </div>
      </div>
    </section>
  );
}
