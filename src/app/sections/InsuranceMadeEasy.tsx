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

/* ───────────── هندسة الكابل ─────────────
   بنرسم خط من S (بورت الباور بانك) لـ E (عنصر USB-C cable في القائمة) وبنضيف عليه:
   - لفّة واحدة في النص (cycloid ممدود بنافذة Gaussian عشان اللفّة تبقى محلية)
   - انحناءة خفيفة (sag) عشان الكابل مايبقاش مشدود زي الخيط */
type Pt = { x: number; y: number };

function buildCable(S: Pt, E: Pt, samples = 220): Pt[] {
  const dx = E.x - S.x;
  const dy = E.y - S.y;
  const L = Math.hypot(dx, dy) || 1;
  const tx = dx / L;
  const ty = dy / L;

  // العمودي على الاتجاه، دايمًا ناحية "فوق" على الشاشة (اللفّة تطلع لفوق والكابل يتدلى لتحت)
  let nx = -ty;
  let ny = tx;
  if (ny > 0) {
    nx = -nx;
    ny = -ny;
  }

  const b = Math.max(38, Math.min(0.1 * L, 72)); // حجم اللفّة
  const a = 0.5 * b;
  const sigma = 2.6 * a; // عرض اللفّة على طول الكابل
  const sag = 0.07 * L; // شدة التدلّي

  const pts: Pt[] = [];
  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    const s = L * u;
    const d = s - L * 0.5;
    const w = Math.exp(-((d / sigma) ** 2));
    const phi = d / a;
    const along = s - b * w * Math.sin(phi);
    const across = b * w * Math.cos(phi) - sag * Math.sin(Math.PI * u);
    pts.push({
      x: S.x + tx * along + nx * across,
      y: S.y + ty * along + ny * across,
    });
  }
  return pts;
}

export default function WhatsInTheBox() {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const productStageRef = useRef<HTMLDivElement>(null);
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

  // refs الخاصة بالكابل
  const cableItemRef = useRef<HTMLLIElement>(null);
  const portRef = useRef<HTMLSpanElement>(null);
  const originRef = useRef<SVGCircleElement>(null);
  const cableGroupRef = useRef<SVGGElement>(null);
  const haloRef = useRef<SVGPathElement>(null);
  const cableShadowRef = useRef<SVGPathElement>(null);
  const cableBodyRef = useRef<SVGPathElement>(null);
  const cableHiRef = useRef<SVGPathElement>(null);
  const energyRef = useRef<SVGPathElement>(null);
  const plugRef = useRef<SVGGElement>(null);
  const chipTextRef = useRef<HTMLSpanElement>(null);

  // حالة مشتركة بين أنيميشن الهفر وأنيميشن الكابل
  const hoverRef = useRef(false);
  const liveRef = useRef(false);

  /* ───────────── أنيميشن السكرول + النصوص ───────────── */
  useEffect(() => {
    const container = containerRef.current;
    const image = imageRef.current;
    const productStage = productStageRef.current;
    const content = contentRef.current;
    if (!container || !image || !productStage || !content) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;
    const parallaxDistance = window.matchMedia('(max-width: 560px)').matches ? 7 : 16;

    let visible = false;
    const splits: SplitText[] = [];

    const ctx = gsap.context(() => {
      gsap.fromTo(
        [image, productStage],
        { yPercent: parallaxDistance },
        {
          yPercent: -parallaxDistance,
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
    if (reduceMotion) return;

    if (!canHover) {
      const mobileFloat = gsap.to(float, {
        y: -7,
        duration: 2.5,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });
      const mobileShadow = gsap.to(shadow, {
        opacity: 0.78,
        duration: 2.5,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });

      return () => {
        mobileFloat.kill();
        mobileShadow.kill();
      };
    }

    let floatTween: gsap.core.Tween | null = null;
    let shadowTween: gsap.core.Tween | null = null;

    const ctx = gsap.context(() => {
      // المنتج بيميل ويكبر حوالين قاعدته (نقطة التلامس مع الصخرة) مش مركزه
      gsap.set(tilt, { transformPerspective: 900, transformOrigin: '25% 86%' });
      gsap.set(glow, { opacity: liveRef.current ? 0.55 : 0, scale: liveRef.current ? 0.95 : 0.8 });
      gsap.set(ring, { opacity: 0, scale: 0.7 });
      gsap.set(spot, { opacity: 0, xPercent: -50, yPercent: -50 });

      const follow = (e: PointerEvent) => {
        const r = frame.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const nx = px - 0.5; // -0.5 → 0.5
        const ny = py - 0.5;

        // ميل ثلاثي الأبعاد للمنتج (والكابل بيفضل ماسك فيه لأنه متتبّع لنقطة البورت)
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
        hoverRef.current = true;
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
        hoverRef.current = false;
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
        // لو الكابل متوصّل، الوهج بيفضل هادي بدل ما يطفي خالص
        gsap.to(glow, {
          x: 0,
          y: 0,
          opacity: liveRef.current ? 0.55 : 0,
          scale: liveRef.current ? 0.95 : 0.8,
          duration: 0.9,
          ease: 'power3.out',
          overwrite: 'auto',
        });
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

  /* ───────────── الكابل: بيخرج من الباور بانك، يلف، ويتوصّل بعنصر USB-C cable مع السكرول ───────────── */
  useEffect(() => {
    const container = containerRef.current;
    const frame = frameRef.current;
    const port = portRef.current;
    const cableItem = cableItemRef.current;
    const origin = originRef.current;
    const group = cableGroupRef.current;
    const halo = haloRef.current;
    const cShadow = cableShadowRef.current;
    const body = cableBodyRef.current;
    const hi = cableHiRef.current;
    const energy = energyRef.current;
    const plug = plugRef.current;
    const glow = glowRef.current;
    const ring = ringRef.current;
    const chipText = chipTextRef.current;
    if (
      !container || !frame || !port || !cableItem || !origin || !group || !halo ||
      !cShadow || !body || !hi || !energy || !plug || !glow || !ring || !chipText
    ) {
      return;
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stacked = window.matchMedia('(max-width: 900px)');
    const trackedPaths = [halo, cShadow, body, hi];
    const allPaths = [halo, cShadow, body, hi, energy];

    const state = { p: 0 };
    let len = 1;
    let lastKey = '';
    let connected = false;
    let active = false;

    /* بيحسب مكان بداية ونهاية الكابل من الـ DOM ويعيد رسمه لو اتحرك حاجة (parallax / هفر / ريسايز) */
    const layout = (force: boolean) => {
      const c = container.getBoundingClientRect();
      if (!c.width) return;
      // البداية: بورت الباور بانك
      const pr = port.getBoundingClientRect();
      const S: Pt = { x: pr.left + pr.width / 2 - c.left, y: pr.top + pr.height / 2 - c.top };

      // النهاية: حافة عنصر "USB-C cable · 240W"
      const isStacked = stacked.matches;
      let E: Pt;
      if (isStacked) {
        // على الموبايل العنصر بعيد تحت النص، فالكابل بيخرج من حافة الشاشة
        E = { x: c.width + 30, y: S.y + 150 };
      } else {
        const r = cableItem.getBoundingClientRect();
        E = { x: r.left - c.left, y: r.top + r.height / 2 - c.top };
      }

      const key = [S.x, S.y, E.x, E.y].map((v) => Math.round(v * 4)).join(',');
      if (!force && key === lastKey) return;
      lastKey = key;

      const pts = buildCable(S, E);
      const d = 'M' + pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L');
      allPaths.forEach((el) => el.setAttribute('d', d));
      len = body.getTotalLength() || 1;

      origin.setAttribute('cx', S.x.toFixed(1));
      origin.setAttribute('cy', S.y.toFixed(1));
      origin.style.opacity = '1';
    };

    const setChip = (text: string, instant: boolean) => {
      gsap.killTweensOf(chipText);
      if (instant) {
        chipText.textContent = text;
        gsap.set(chipText, { yPercent: 0, opacity: 1 });
        return;
      }
      gsap.to(chipText, {
        yPercent: -110,
        opacity: 0,
        duration: 0.2,
        ease: 'power2.in',
        onComplete: () => {
          chipText.textContent = text;
          gsap.fromTo(
            chipText,
            { yPercent: 110, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.35, ease: 'power3.out' }
          );
        },
      });
    };

    /* لحظة التوصيل (الفيشة وصلت للعنصر): الوهج يشتغل، اللمبة تنوّر، والطاقة تمشي في الكابل */
    const setLive = (on: boolean, instant: boolean) => {
      if (on === connected) return;
      connected = on;
      liveRef.current = on;
      container.dataset.live = String(on);

      const target = hoverRef.current
        ? { opacity: 1, scale: 1 }
        : on
          ? { opacity: 0.55, scale: 0.95 }
          : { opacity: 0, scale: 0.8 };

      if (instant) {
        gsap.set(glow, target);
      } else {
        gsap.to(glow, { ...target, duration: 0.9, ease: 'power3.out', overwrite: 'auto' });
        if (on) {
          gsap.fromTo(
            ring,
            { scale: 0.7, opacity: 0.8 },
            { scale: 1.6, opacity: 0, duration: 1.2, ease: 'power2.out', overwrite: true }
          );
        }
      }
      setChip(on ? 'Connected · 240W' : 'Not connected', instant);
    };

    const render = (force = false) => {
      layout(force);
      const p = state.p;

      trackedPaths.forEach((el) => {
        el.style.strokeDasharray = `${len}`;
        el.style.strokeDashoffset = `${len * (1 - p)}`;
      });
      group.style.opacity = p > 0.003 ? '1' : '0';

      // راس الفيشة بيمشي على طرف الكابل وبيلف مع اتجاهه
      const at = len * p;
      const pt = body.getPointAtLength(at);
      const p1 = body.getPointAtLength(Math.max(0, at - 3));
      const p2 = body.getPointAtLength(Math.min(len, at + 3));
      const ang = (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;
      plug.setAttribute(
        'transform',
        `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${ang.toFixed(1)})`
      );

      // عنصر الكابل بينوّر لما الفيشة تتوصّل بيه
      cableItem.dataset.active = p >= 0.985 ? 'true' : 'false';

      if (p >= 0.985) setLive(true, reduceMotion);
      else if (p < 0.96) setLive(false, reduceMotion);
    };

    /* ── حركة مخفّضة: الكابل متوصّل من الأول بدون سكرول ── */
    if (reduceMotion) {
      state.p = 1;
      const run = () => render(true);
      run();
      const raf = requestAnimationFrame(run);
      window.addEventListener('resize', run);
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', run);
        container.dataset.live = 'false';
      };
    }

    const tick = () => {
      if (active) render();
    };

    const ctx = gsap.context(() => {
      // تقدّم الكابل مربوط بالسكرول
      gsap.to(state, {
        p: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: frame,
          start: 'top 72%',
          end: 'center 42%',
          scrub: 0.6,
        },
      });

      // مانعمل حسابات غير لما السيكشن ظاهر
      ScrollTrigger.create({
        trigger: container,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => {
          active = self.isActive;
          if (active) render(true);
        },
      });
    }, container);

    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      ctx.revert();
      gsap.killTweensOf(chipText);
      container.dataset.live = 'false';
      liveRef.current = false;
    };
  }, []);

  return (
    <section
      ref={containerRef}
      data-live="false"
      className={`${fontDisplay.variable} ${fontSans.variable} ${styles.container} section`}
    >
      {/* الكابل فوق المشهد والنص، وطبقة المنتج نفسها فوقه */}
      <svg className={styles.cableLayer} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="wib-metal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f4f8fa" />
            <stop offset="0.55" stopColor="#b9c4ca" />
            <stop offset="1" stopColor="#8d9aa1" />
          </linearGradient>
        </defs>

        <circle ref={originRef} className={styles.cableOrigin} r="4" />

        <g ref={cableGroupRef} className={styles.cableGroup}>
          <path ref={haloRef} className={styles.cableHalo} />
          <path ref={cableShadowRef} className={styles.cableShadow} />
          <path ref={cableBodyRef} className={styles.cableBody} />
          <path ref={cableHiRef} className={styles.cableHi} transform="translate(-1 -1.4)" />
          <path ref={energyRef} className={styles.cableEnergy} />

          {/* فيشة USB-C: الطرف المعدني عند نقطة الصفر، وبيتجه ناحية حركة الكابل */}
          <g ref={plugRef} className={styles.plug}>
            <path className={styles.plugRelief} d="M-32 -4.5 L-39 -3 L-39 3 L-32 4.5Z" />
            <rect className={styles.plugBody} x="-33" y="-8" width="25" height="16" rx="5" />
            <circle className={styles.plugLed} cx="-20" cy="0" r="1.8" />
            <rect x="-10" y="-5" width="10" height="10" rx="5" fill="url(#wib-metal)" />
            <rect x="-6.5" y="-1" width="5.5" height="2" rx="1" fill="#46545b" />
          </g>
        </g>
      </svg>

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
          </div>

          <div ref={productStageRef} className={styles.productStage}>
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
                {/* نقطة بورت الشاحن اللي الكابل بيخرج منها (ظبّطها من --port-x / --port-y في الـ CSS) */}
                <span ref={portRef} className={styles.portAnchor} aria-hidden="true" />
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
          <div className={styles.statusChip} role="status">
            <span className={styles.chipDot} aria-hidden="true" />
            <span className={styles.chipMask}>
              <span ref={chipTextRef} className={styles.chipText}>
                Not connected
              </span>
            </span>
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
          <li ref={cableItemRef} className={styles.itemCable} data-active="false">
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