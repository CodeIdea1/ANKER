'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Image from 'next/image';
import { Instrument_Sans, Unbounded } from 'next/font/google';
import styles from '../styles/InsuranceMadeEasy.module.css';

gsap.registerPlugin(ScrollTrigger, SplitText);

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

export default function WhatsInTheBox() {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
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
      gsap.fromTo(
        image,
        { yPercent: 16 },
        {
          yPercent: -16,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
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
        visible = true;
        gsap.fromTo(
          lines(),
          { yPercent: 120 },
          { yPercent: 0, duration: 0.9, ease: 'power4.out', overwrite: true }
        );
      };

      const hide = () => {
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
    <section
      ref={containerRef}
      className={`${fontDisplay.variable} ${fontSans.variable} ${styles.container} section`}
    >
      <div className={styles.imageColumn}>
        <div className={styles.imageFrame}>
          <div ref={imageRef} className={styles.imageVisual}>
            <Image
              src="/anker-prime-outdoor-adventure-scene.png"
              alt="Backpack resting on a rocky mountain trail at sunset"
              width={1792}
              height={2240}
              className={styles.mainImage}
            />
            <Image
              src="/anker-prime-165w-power-bank-product-cutout.png"
              alt="Anker Prime 165W power bank"
              width={1122}
              height={1402}
              className={styles.productOverlay}
            />
          </div>
          <div className={styles.imageShade} aria-hidden="true" />
          <div className={styles.imageBadge}>
            <span className={styles.badgeDot} aria-hidden="true" />
            <span>ANKER PRIME</span>
            <b>165W</b>
          </div>
        </div>
      </div>

      <div ref={contentRef} className={styles.contentColumn}>
        <p className={styles.eyebrow} data-motion-lines>
          What’s in the box
        </p>
        <h2 className={styles.title} data-motion-lines>
          Everything in the box, ready to go.
        </h2>
        <p className={styles.description} data-motion-lines>
          The Anker 165W comes with everything you need to power your entire setup right out of the box — no extra cables required.
        </p>
        <ul className={styles.items}>
          <li>
            <span className={styles.itemIndex} aria-hidden="true">01</span>
            <span data-motion-lines>Anker 165W Power Bank</span>
          </li>
          <li>
            <span className={styles.itemIndex} aria-hidden="true">02</span>
            <span data-motion-lines>USB-C cable · 240W</span>
          </li>
          <li>
            <span className={styles.itemIndex} aria-hidden="true">03</span>
            <span data-motion-lines>Travel pouch</span>
          </li>
          <li>
            <span className={styles.itemIndex} aria-hidden="true">04</span>
            <span data-motion-lines>Quick start guide</span>
          </li>
        </ul>
        <div className={styles.buttons}>
          <button className={styles.primaryButton}>
            <span data-motion-lines>Buy now — $149.99</span>
            <span className={styles.buttonArrow} aria-hidden="true">↗</span>
          </button>
          <button className={styles.secondaryButton}>
            <span data-motion-lines>View specs</span>
          </button>
        </div>
      </div>
    </section>
  );
}
