'use client';
import { useState, useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import styles from '../styles/LensTypes.module.css';

const lensData = {
  transitions: {
    video: 'https://media.glasses.com/2021/CAMPAINGS/NEWGL/HP/VideoLenti/TRANSITIONS_D.mp4',
    title: 'Transitions®',
    description: 'They quickly darken in sunlight and fade back to clear indoors: protecting you from UV rays and filtering blue-violet light. Available in prescription and non-prescription glasses.',
    buttonText: 'Shop Transitions® lenses'
  },
  blueViolet: {
    video: 'https://media.glasses.com/2021/CAMPAINGS/NEWGL/HP/VideoLenti/BLUELIGHT_D.mp4',
    title: 'Blue-violet light lenses',
    description: 'Designed to reduce exposure to blue-violet light from natural and artificial sources. Available in prescription and non-prescription glasses.',
    buttonText: 'Shop Blue-violet light lenses'
  },
  prescriptionSun: {
    video: 'https://media.glasses.com/2021/CAMPAINGS/NEWGL/HP/VideoLenti/SUN_D.mp4',
    title: 'Prescription sun',
    description: 'Protect your eyes from the sun, without compromising on your vision needs. Choose prescription sun lenses on any frame.',
    buttonText: 'Shop Prescription sun lenses'
  }
};

export default function LensTypes() {
  const [selected, setSelected] = useState<'transitions' | 'blueViolet' | 'prescriptionSun'>('prescriptionSun');
  const [currentVideo, setCurrentVideo] = useState(lensData.prescriptionSun.video);
  const video1Ref = useRef<HTMLVideoElement>(null);
  const video2Ref = useRef<HTMLVideoElement>(null);
  const [activeVideo, setActiveVideo] = useState<1 | 2>(1);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const newVideo = lensData[selected].video;
    if (newVideo === currentVideo) return;

    const currentRef = activeVideo === 1 ? video1Ref.current : video2Ref.current;
    const nextRef = activeVideo === 1 ? video2Ref.current : video1Ref.current;

    if (nextRef) {
      nextRef.src = newVideo;
      nextRef.load();
      nextRef.play();
    }

    gsap.to(currentRef, {
      opacity: 0,
      duration: 0.5,
      ease: 'power2.inOut',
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
      <video 
        ref={video1Ref}
        className={styles.backgroundVideo}
        autoPlay 
        loop 
        muted 
        playsInline
        style={{ opacity: activeVideo === 1 ? 1 : 0 }}
      >
        <source src={currentVideo} type="video/mp4" />
      </video>
      
      <video 
        ref={video2Ref}
        className={styles.backgroundVideo}
        loop 
        muted 
        playsInline
        style={{ opacity: 0 }}
      />
      
      <div className={styles.content}>
        <div className={styles.column}>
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
          <button className={styles.discoverButton}>Discover all lenses</button>
        </div>

        <div className={styles.column}></div>

        <div className={styles.column}>
          <h3 ref={titleRef} className={styles.contentTitle}>{lensData[selected].title}</h3>
          <p ref={descRef} className={styles.contentDescription}>{lensData[selected].description}</p>
          <button ref={buttonRef} className={styles.shopButton}>{lensData[selected].buttonText}</button>
        </div>
      </div>
    </section>
  );
}
