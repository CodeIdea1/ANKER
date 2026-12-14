'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import styles from '../styles/InsuranceMadeEasy.module.css';

gsap.registerPlugin(ScrollTrigger, SplitText);

export default function WhatsInTheBox() {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const image = imageRef.current;
    const content = contentRef.current;
    if (!container || !image || !content) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    let visible = false;
    const splits: SplitText[] = [];

    const ctx = gsap.context(() => {
      // البارالاكس: scrub: true لأن Lenis بينعّم السكرول أصلاً (scrub: 1 كان بيضيف تأخير ثانية كاملة)
      gsap.fromTo(
        image,
        { y: 50, force3D: true },
        {
          y: -50,
          ease: 'none',
          force3D: true,
          scrollTrigger: {
            trigger: container,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );

      content.querySelectorAll<HTMLElement>('[data-motion-lines]').forEach((element) => {
        splits.push(
          SplitText.create(element, {
            type: 'lines',
            linesClass: 'insuranceLine',
            mask: 'lines',
            autoSplit: true,
            onSplit: (self) => {
              gsap.set(self.lines, { yPercent: visible ? 0 : 120 });
            },
          })
        );
      });

      const lines = () => content.querySelectorAll<HTMLElement>('.insuranceLine');
      gsap.set(lines(), { yPercent: 120 });

      const show = () => {
        if (visible) return;
        visible = true;
        gsap.fromTo(
          lines(),
          { yPercent: 120 },
          { yPercent: 0, duration: 0.9, ease: 'power4.out', overwrite: true }
        );
      };

      const hide = () => {
        if (!visible) return;
        visible = false;
        gsap.to(lines(), {
          yPercent: -120,
          duration: 0.55,
          ease: 'power3.in',
          overwrite: true,
        });
      };

      ScrollTrigger.create({
        trigger: container,
        start: 'top 70%',
        end: 'bottom 35%',
        fastScrollEnd: true, // مع السكرول السريع ميعملش show/hide متتابعين
        onEnter: show,
        onEnterBack: show,
        onLeave: hide,
        onLeaveBack: hide,
      });
    }, container);

    return () => {
      splits.forEach((split) => split.revert());
      ctx.revert();
    };
  }, []);

  return (
    <section ref={containerRef} className={`${styles.container} section`}>
      <div className={styles.imageColumn}>
        <img
          ref={imageRef}
          src="/GL_HP_restyle_insurance_D_M.avif"
          alt="Anker 165W Power Bank"
          className={styles.mainImage}
          loading="lazy"
          decoding="async"
          style={{ willChange: 'transform' }}
        />
      </div>

      <div ref={contentRef} className={styles.contentColumn}>
        <h2 className={styles.title} data-motion-lines>
          Everything in the box, ready to go.
        </h2>
        <p className={styles.description} data-motion-lines>
          The Anker 165W comes with everything you need to power your entire setup right out of the box — no extra cables required.
        </p>
        <ul className={styles.description} style={{ paddingLeft: '1.2rem', lineHeight: 2 }}>
          <li><span data-motion-lines>1× Anker 165W Power Bank</span></li>
          <li><span data-motion-lines>1× USB-C to USB-C Cable (240W)</span></li>
          <li><span data-motion-lines>1× Travel Pouch</span></li>
          <li><span data-motion-lines>1× Quick Start Guide</span></li>
        </ul>
        <div className={styles.buttons}>
          <button className={styles.primaryButton}><span data-motion-lines>Buy Now — $149.99</span></button>
          <button className={styles.secondaryButton}><span data-motion-lines>View Specs</span></button>
        </div>
      </div>
    </section>
  );
}