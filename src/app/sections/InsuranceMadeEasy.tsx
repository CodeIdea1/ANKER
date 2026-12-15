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

  // refs الخاصة بأنيميشن الهفر
  const frameRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);

  /* ───────────── أنيميشن السكرول + النصوص ───────────── */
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

  /* ───────────── أنيميشن الهفر الاحترافي على المنتج ───────────── */
  useEffect(() => {
    const frame = frameRef.current;
    const bg = bgRef.current;
    const spot = spotRef.current;
    const glow = glowRef.current;
    const ring = ringRef.current;
    const shadow = shadowRef.current;
    const float = floatRef.current;
    const tilt = tiltRef.current;
    if (!frame || !bg || !spot || !glow || !ring || !shadow || !float || !tilt) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (reduceMotion || !canHover) return;

    let floatTween: gsap.core.Tween | null = null;
    let shadowTween: gsap.core.Tween | null = null;

    const ctx = gsap.context(() => {
      // المنتج بيميل ويكبر حوالين قاعدته (نقطة التلامس مع الصخرة) مش مركزه
      gsap.set(tilt, { transformPerspective: 900, transformOrigin: '25% 86%' });
      gsap.set(glow, { opacity: 0, scale: 0.8 });
      gsap.set(ring, { opacity: 0, scale: 0.7 });
      gsap.set(spot, { opacity: 0, xPercent: -50, yPercent: -50 });

      const follow = (e: PointerEvent) => {
        const r = frame.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const nx = px - 0.5; // -0.5 → 0.5
        const ny = py - 0.5;

        // ميل ثلاثي الأبعاد للمنتج
        gsap.to(tilt, {
          rotationY: nx * 22,
          rotationX: -ny * 18,
          x: nx * 18,
          y: ny * 14,
          duration: 0.7,
          ease: 'power3.out',
          overwrite: 'auto',
        });

        // الوهج بيتحرك عكس المنتج = إحساس عمق
        gsap.to(glow, {
          x: -nx * 34,
          y: -ny * 28,
          duration: 0.9,
          ease: 'power3.out',
          overwrite: 'auto',
        });

        // الصورة الخلفية بتتحرك ببطء عكس الاتجاه (parallax)
        gsap.to(bg, {
          x: -nx * 14,
          y: -ny * 14,
          duration: 1.1,
          ease: 'power3.out',
          overwrite: 'auto',
        });

        // الشادو بيتحرك حركة خفيفة مع إزاحة المنتج
        gsap.to(shadow, {
          x: nx * 12,
          duration: 0.8,
          ease: 'power3.out',
          overwrite: 'auto',
        });

        // سبوت لايت بيتبع المؤشر
        gsap.to(spot, {
          x: px * r.width,
          y: py * r.height,
          duration: 0.5,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      };

      const onEnter = (e: PointerEvent) => {
        const r = frame.getBoundingClientRect();
        gsap.set(spot, { x: e.clientX - r.left, y: e.clientY - r.top });

        gsap.to(tilt, { scale: 1.08, duration: 0.9, ease: 'power3.out', overwrite: 'auto' });
        gsap.to(shadow, { scale: 1.08, duration: 0.9, ease: 'power3.out', overwrite: 'auto' });
        gsap.to(bg, { scale: 1.08, duration: 1.4, ease: 'power2.out', overwrite: 'auto' });
        gsap.to(glow, { opacity: 1, scale: 1, duration: 1, ease: 'power3.out', overwrite: 'auto' });
        gsap.to(spot, { opacity: 1, duration: 0.6, ease: 'power2.out', overwrite: 'auto' });

        // حلقة سيان بتتوسع مرة واحدة
        gsap.fromTo(
          ring,
          { scale: 0.7, opacity: 0.7 },
          { scale: 1.55, opacity: 0, duration: 1.3, ease: 'power2.out', overwrite: true }
        );

        // طفو هادي للمنتج + الشادو بيخف لما المنتج يطلع لفوق
        floatTween?.kill();
        shadowTween?.kill();
        floatTween = gsap.to(float, {
          y: -12,
          duration: 2.2,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        });
        shadowTween = gsap.to(shadow, {
          opacity: 0.6,
          duration: 2.2,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        });
      };

      const onLeave = () => {
        floatTween?.kill();
        shadowTween?.kill();
        floatTween = null;
        shadowTween = null;

        // رجوع مرن (elastic) للمنتج
        gsap.to(tilt, {
          rotationX: 0,
          rotationY: 0,
          x: 0,
          y: 0,
          scale: 1,
          duration: 1.4,
          ease: 'elastic.out(1, 0.55)',
          overwrite: 'auto',
        });
        gsap.to(float, { y: 0, duration: 0.9, ease: 'power3.out', overwrite: 'auto' });
        gsap.to(shadow, { x: 0, scale: 1, opacity: 1, duration: 1, ease: 'power3.out', overwrite: 'auto' });
        gsap.to(bg, { x: 0, y: 0, scale: 1, duration: 1.2, ease: 'power3.out', overwrite: 'auto' });
        gsap.to(glow, { x: 0, y: 0, opacity: 0, scale: 0.8, duration: 0.9, ease: 'power3.out', overwrite: 'auto' });
        gsap.to(spot, { opacity: 0, duration: 0.5, ease: 'power2.out', overwrite: 'auto' });
      };

      frame.addEventListener('pointerenter', onEnter);
      frame.addEventListener('pointermove', follow);
      frame.addEventListener('pointerleave', onLeave);

      return () => {
        frame.removeEventListener('pointerenter', onEnter);
        frame.removeEventListener('pointermove', follow);
        frame.removeEventListener('pointerleave', onLeave);
      };
    }, frame);

    return () => {
      floatTween?.kill();
      shadowTween?.kill();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={containerRef}
      className={`${fontDisplay.variable} ${fontSans.variable} ${styles.container} section`}
    >
      <div className={styles.imageColumn}>
        <div ref={frameRef} className={styles.imageFrame}>
          <div ref={imageRef} className={styles.imageVisual}>
            <div ref={bgRef} className={styles.imageBg}>
              <Image
                src="/anker-prime-outdoor-adventure-scene.png"
                alt="Backpack resting on a rocky mountain trail at sunset"
                width={1792}
                height={2240}
                className={styles.mainImage}
              />
            </div>

            <div className={styles.productStage}>
              <div ref={glowRef} className={styles.productGlow} aria-hidden="true" />
              <div ref={ringRef} className={styles.productRing} aria-hidden="true" />

              {/* الشادو الواقعي: ambient + contact + cast (من silhouette المنتج الحقيقي) + ظل الكابل */}
              <div ref={shadowRef} className={styles.productShadow} aria-hidden="true">
                <span className={styles.shadowAmbient} />
                <span className={styles.shadowCable} />
                <Image
                  src="/anker-prime-165w-power-bank-product-cutout.png"
                  alt=""
                  width={1122}
                  height={1402}
                  className={styles.shadowCast}
                />
                <span className={styles.shadowContact} />
              </div>

              <div ref={floatRef} className={styles.productFloat}>
                <div ref={tiltRef} className={styles.productTilt}>
                  <Image
                    src="/anker-prime-165w-power-bank-product-cutout.png"
                    alt="Anker Prime 165W power bank"
                    width={1122}
                    height={1402}
                    className={styles.productOverlay}
                  />
                </div>
              </div>
            </div>
          </div>
          <div className={styles.imageShade} aria-hidden="true" />
          <div ref={spotRef} className={styles.imageSpot} aria-hidden="true" />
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
            <svg className={styles.buttonArrow} viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 12h16M14 6l6 6-6 6" />
            </svg>
          </button>
          <button className={styles.secondaryButton}>
            <span data-motion-lines>View specs</span>
          </button>
        </div>
      </div>
    </section>
  );
}