'use client';

import { useEffect, useRef } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Sora, Inter } from 'next/font/google';
import styles from '../styles/HeroSection.module.css';

const fontDisplay = Sora({
  subsets: ['latin'],
  weight: ['300', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});
const fontSans = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const FRAME_COUNT = 361;
// لازم تساوي أبعاد ملفات الفريمات الفعلية. لو صدّرتها بدقة أعلى (مثلاً 2560x1440) غيّر الرقمين هنا
const FRAME_WIDTH = 1920;
const FRAME_HEIGHT = 1080;

// طول السكرول بعدد الشاشات (أكبر = الفيديو أبطأ وتحكمك أدق)
const SCROLL_SCREENS = 9;

const AHEAD = 24;
const BEHIND = 10;
const KEEP_AHEAD = 30;
const KEEP_BEHIND = 12;

const MAX_FETCHES = 6;
const MAX_BG_FETCHES = 3;
const MAX_DECODES = 3;

// عدد الفريمات اللي لازم تتحمل قبل ما اللودر يفتح
const PRELOAD_TARGET = 30;

// أقصى كثافة بكسل للكانفاس
const MAX_DPR = 2;

const BRAND = 'ANKER';

const frameUrl = (index: number) =>
  `/hero-frames/hero-${String(index).padStart(3, '0')}.webp`;

/* ---------- الأيقونات ---------- */

const ICONS = {
  lock: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  feather: (
    <>
      <path d="M20 4c-7 0-12 3-12 10v3l-3 3" />
      <path d="M8 17h5c5 0 7-5 7-13" />
    </>
  ),
  wind: (
    <>
      <path d="M3 8h11a3 3 0 1 0-3-3" />
      <path d="M3 12h16a3 3 0 1 1-3 3" />
      <path d="M3 16h7a2.5 2.5 0 1 1-2.5 2.5" />
    </>
  ),
  droplet: <path d="M12 3s6 6.2 6 10.5a6 6 0 0 1-12 0C6 9.2 12 3 12 3z" />,
  bolt: <path d="M13 2 4 14h7l-1 8 9-12h-7z" />,
  shield: (
    <>
      <path d="M12 3 5 6v5c0 4.5 3 8.2 7 10 4-1.8 7-5.5 7-10V6z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 9 5-9 5-9-5z" />
      <path d="m3 13 9 5 9-5" />
    </>
  ),
  stretch: (
    <>
      <path d="M3 12h18" />
      <path d="m7 8-4 4 4 4" />
      <path d="m17 8 4 4-4 4" />
    </>
  ),
  weight: (
    <>
      <path d="M6 20h12l-2-11H8z" />
      <circle cx="12" cy="6" r="2" />
    </>
  ),
  sparkle: (
    <path d="M12 3c.6 4.6 2.4 6.4 9 9-6.6 2.6-8.4 4.4-9 9-.6-4.6-2.4-6.4-9-9 6.6-2.6 8.4-4.4 9-9z" />
  ),
  pulse: <path d="M3 12h4l2-6 4 12 2-6h6" />,
  arrowRight: (
    <>
      <path d="M4 12h16" />
      <path d="m14 6 6 6-6 6" />
    </>
  ),
} satisfies Record<string, ReactNode>;

type IconName = keyof typeof ICONS;

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

/* ---------- شريط المواصفات في الافتتاحية ---------- */

const INTRO_CHIPS = [
  { value: '165W', label: 'Total output' },
  { value: '24,000mAh', label: 'Capacity' },
  { value: '3 ports', label: 'Charge at once' },
];

/* ---------- مراحل المحتوى ---------- */
/* start / end = نسبة السكرول من 0 إلى 1
   pin  = مكان النقطة على المنتج (% من الشاشة)
   fill = امتلاء شريط المواصفة (0 إلى 100) */

type Stat = { value: number; suffix: string; label: string; fill: number };
type Feature = { icon: IconName; title: string; desc: string };
type Chapter = {
  start: number;
  end: number;
  side: 'left' | 'right';
  icon: IconName;
  eyebrow: string;
  title: string;
  accent: string;
  text: string;
  stats: Stat[];
  features: Feature[];
  pin: { x: number; y: number; label: string };
  cta?: string;
};

const CHAPTERS: Chapter[] = [
  {
    start: 0.08,
    end: 0.29,
    side: 'right',
    icon: 'bolt',
    eyebrow: 'Power',
    title: '165W.',
    accent: 'Full speed.',
    text: 'The 140W USB-C port charges a MacBook Pro 16" from 0 to 50% in under 50 minutes. Three devices, full speed, all at once.',
    stats: [
      { value: 165, suffix: 'W', label: 'Total output', fill: 100 },
      { value: 140, suffix: 'W', label: 'USB-C max', fill: 85 },
      { value: 50, suffix: 'min', label: '0 to 50% MacBook', fill: 50 },
    ],
    features: [
      { icon: 'bolt', title: '140W USB-C port', desc: 'Fastest laptop charging available' },
      { icon: 'layers', title: '3 ports simultaneously', desc: 'No throttling, no compromise' },
      { icon: 'pulse', title: 'PowerIQ 4.0', desc: 'Auto-detects every device' },
    ],
    pin: { x: 52, y: 48, label: '140W USB-C' },
  },
  {
    start: 0.33,
    end: 0.55,
    side: 'left',
    icon: 'layers',
    eyebrow: 'Capacity',
    title: '24,000mAh.',
    accent: 'All day.',
    text: 'Enough charge for 4× iPhone 15 Pro, 1.5× MacBook Air, and your AirPods, all from a single pack before your next outlet.',
    stats: [
      { value: 24000, suffix: 'mAh', label: 'Capacity', fill: 100 },
      { value: 4, suffix: '×', label: 'iPhone charges', fill: 80 },
      { value: 100, suffix: 'min', label: 'Self recharge', fill: 55 },
    ],
    features: [
      { icon: 'shield', title: 'Premium lithium cells', desc: 'Rated for 500+ charge cycles' },
      { icon: 'weight', title: '1.47 lbs', desc: 'Dense but packable' },
      { icon: 'sparkle', title: 'LED battery display', desc: 'Exact percentage at a glance' },
    ],
    pin: { x: 45, y: 60, label: '24,000mAh cells' },
  },
  {
    start: 0.59,
    end: 0.8,
    side: 'right',
    icon: 'shield',
    eyebrow: 'Design',
    title: 'Built for',
    accent: 'the bag.',
    text: 'Slim aluminum shell, reinforced corners, and a grippy soft-touch finish. It sits flat, packs tight, and survives the daily commute.',
    stats: [
      { value: 667, suffix: 'g', label: 'Weight', fill: 44 },
      { value: 500, suffix: '+', label: 'Charge cycles', fill: 100 },
      { value: 18, suffix: 'mo', label: 'Warranty', fill: 75 },
    ],
    features: [
      { icon: 'lock', title: 'Aluminum body', desc: 'Scratch-resistant & heat-safe' },
      { icon: 'feather', title: 'Compact form factor', desc: 'Fits in a laptop sleeve' },
      { icon: 'wind', title: 'ActiveShield 2.0', desc: 'Monitors temp 3M times/sec' },
    ],
    pin: { x: 50, y: 42, label: 'Aluminum shell' },
  },
  {
    start: 0.84,
    end: 1,
    side: 'left',
    icon: 'sparkle',
    eyebrow: 'Ready',
    title: 'Power your',
    accent: 'everything.',
    text: "From the airport lounge to the job site. The Anker 165W is the last power bank you'll ever need to buy.",
    stats: [
      { value: 165, suffix: 'W', label: 'Peak output', fill: 100 },
      { value: 24, suffix: 'h', label: 'Avg. device runtime', fill: 96 },
    ],
    features: [
      { icon: 'shield', title: '18-month warranty', desc: 'Covered from day one' },
      { icon: 'sparkle', title: 'Model A1340', desc: 'Anker Prime series' },
    ],
    pin: { x: 55, y: 50, label: 'Prime 165W' },
    cta: 'Shop Anker 165W',
  },
];

const k = (n: number, extra: CSSProperties = {}) =>
  ({ '--k': n, ...extra }) as CSSProperties;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const fmt = (n: number) => n.toLocaleString('en-US');

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const layersRef = useRef<(HTMLDivElement | null)[]>([]);
  const shiftsRef = useRef<(HTMLDivElement | null)[]>([]);
  const segRef = useRef<(HTMLButtonElement | null)[]>([]);
  const segFillRef = useRef<(HTMLSpanElement | null)[]>([]);

  const loaderRef = useRef<HTMLDivElement>(null);
  const loaderBarRef = useRef<HTMLDivElement>(null);
  const loaderNumRef = useRef<HTMLSpanElement>(null);
  const bottombarRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const goToRef = useRef<((i: number) => void) | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { alpha: false });
    if (!section || !stage || !canvas || !context) return;

    let disposed = false;
    let progress = 0;
    let lastIndex = 0;
    let renderedFrame = -1;
    let direction = 1;
    let bgCursor = 0;
    let loaded = 0;
    let ready = false;
    let activeSeg = -2;

    // أبعاد الكانفاس = أبعاد الـ section الفعلية × كثافة البكسل
    const fitCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const w = Math.round(section.clientWidth * dpr);
      const h = Math.round(section.clientHeight * dpr);
      if (canvas.width === w && canvas.height === h) return;
      canvas.width = w;
      canvas.height = h;
      renderedFrame = -1;
    };

    fitCanvas();

    // cover crop: نحسب src rect بحيث يملأ dst كاملاً
    const coverSrc = () => {
      const dw = canvas.width;
      const dh = canvas.height;
      const srcRatio = FRAME_WIDTH / FRAME_HEIGHT;
      const dstRatio = dw / dh;
      let sx = 0,
        sy = 0,
        sw = FRAME_WIDTH,
        sh = FRAME_HEIGHT;
      if (srcRatio > dstRatio) {
        sw = Math.round(FRAME_HEIGHT * dstRatio);
        sx = Math.round((FRAME_WIDTH - sw) / 2);
      } else {
        sh = Math.round(FRAME_WIDTH / dstRatio);
        sy = Math.round((FRAME_HEIGHT - sh) / 2);
      }
      return { sx, sy, sw, sh };
    };

    const blobs: (Blob | undefined)[] = new Array(FRAME_COUNT);
    const bitmaps = new Map<number, ImageBitmap>();
    const fetching = new Set<number>();
    const decoding = new Set<number>();
    const failed = new Set<number>();
    const abort = new AbortController();

    const clampIndex = (value: number) => Math.min(FRAME_COUNT - 1, Math.max(0, value));

    /* ---------- سكرول ناعم ---------- */

    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.stop(); // مقفول لحد ما اللودر يخلص
    lenis.on('scroll', ScrollTrigger.update);
    const lenisRaf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(lenisRaf);
    gsap.ticker.lagSmoothing(0);

    /* ---------- عناصر ---------- */

    const layers = layersRef.current;
    const shifts = shiftsRef.current;
    const introEl = introRef.current;
    const introLines = introEl ? Array.from(introEl.querySelectorAll('[data-iline]')) : [];
    const introFades = introEl ? Array.from(introEl.querySelectorAll('[data-ifade]')) : [];
    const hintIn = { v: 0 };

    gsap.set(stage, { scale: 1.06 });
    gsap.set(bottombarRef.current, { opacity: 0 });
    gsap.set(introLines, { yPercent: 110 });
    gsap.set(introFades, { opacity: 0 });

    const counters = layers.map((layer) =>
      layer
        ? Array.from(layer.querySelectorAll<HTMLElement>('[data-count]')).map((el) => ({
            el,
            target: Number(el.dataset.count ?? 0),
          }))
        : []
    );

    const leaderEls = layers.map((layer) => ({
      path: layer?.querySelector<SVGPathElement>('[data-lpath]') ?? null,
      head: layer?.querySelector<SVGPathElement>('[data-lhead]') ?? null,
      len: 0,
    }));

    const chState = CHAPTERS.map(() => ({ vis: false, inV: -1, outV: -1 }));

    layers.forEach((layer) => {
      if (layer) layer.style.visibility = 'hidden';
    });

    /* ---------- الرسم ---------- */

    const draw = (index: number) => {
      const bitmap = bitmaps.get(index);
      if (!bitmap) return false;
      const { sx, sy, sw, sh } = coverSrc();
      // لازم نعيد الضبط كل مرة لأن تغيير حجم الكانفاس بيرجّع إعدادات الـ context
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      context.drawImage(bitmap, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
      renderedFrame = index;
      checkReady();
      return true;
    };

    const renderFrame = (wanted: number) => {
      if (wanted === renderedFrame) return;
      if (draw(wanted)) return;

      // الفريم المطلوب مش جاهز: نعرض أقرب فريم جاهز بشرط يكون أقرب من المعروض
      let best = -1;
      let bestDistance = renderedFrame < 0 ? Infinity : Math.abs(renderedFrame - wanted);

      bitmaps.forEach((_, index) => {
        const distance = Math.abs(index - wanted);
        if (distance < bestDistance) {
          best = index;
          bestDistance = distance;
        }
      });

      if (best >= 0) draw(best);
    };

    /* ---------- التحميل والفك ---------- */

    const getWanted = (center: number) => {
      const list: number[] = [];
      for (let offset = 0; offset <= AHEAD; offset += 1) {
        const ahead = center + offset * direction;
        if (ahead >= 0 && ahead < FRAME_COUNT) list.push(ahead);

        if (offset >= 1 && offset <= BEHIND) {
          const behind = center - offset * direction;
          if (behind >= 0 && behind < FRAME_COUNT) list.push(behind);
        }
      }
      return list;
    };

    const updateLoader = () => {
      const pct = Math.min(1, loaded / PRELOAD_TARGET);
      if (loaderBarRef.current) loaderBarRef.current.style.transform = `scaleX(${pct})`;
      if (loaderNumRef.current) {
        loaderNumRef.current.textContent = String(Math.round(pct * 100)).padStart(2, '0');
      }
    };

    const startFetch = async (index: number) => {
      fetching.add(index);
      try {
        const response = await fetch(frameUrl(index), { signal: abort.signal });
        if (!response.ok) {
          throw new Error(`Frame request failed with status ${response.status}`);
        }
        blobs[index] = await response.blob();
        loaded += 1;
        updateLoader();
        checkReady();
      } catch (error) {
        if (!abort.signal.aborted) {
          failed.add(index);
          console.error(`Unable to load hero frame ${index}.`, error);
        }
      } finally {
        fetching.delete(index);
        pump();
      }
    };

    // فك الفريم بدقته الأصلية بدون أي resize
    const decodeBlob = async (blob: Blob) => {
      try {
        return await createImageBitmap(blob, {
          colorSpaceConversion: 'none',
          premultiplyAlpha: 'none',
        });
      } catch {
        return await createImageBitmap(blob);
      }
    };

    const startDecode = async (index: number, blob: Blob) => {
      decoding.add(index);
      try {
        const bitmap = await decodeBlob(blob);
        if (disposed) {
          bitmap.close();
          return;
        }
        bitmaps.set(index, bitmap);
        renderFrame(lastIndex);
      } catch (error) {
        failed.add(index);
        console.error(`Unable to decode hero frame ${index}.`, error);
      } finally {
        decoding.delete(index);
        pump();
      }
    };

    function pump() {
      if (disposed) return;

      const center = lastIndex;

      const min = direction > 0 ? center - KEEP_BEHIND : center - KEEP_AHEAD;
      const max = direction > 0 ? center + KEEP_AHEAD : center + KEEP_BEHIND;
      bitmaps.forEach((bitmap, index) => {
        if (index < min || index > max) {
          bitmap.close();
          bitmaps.delete(index);
        }
      });

      for (const index of getWanted(center)) {
        if (bitmaps.has(index) || decoding.has(index) || failed.has(index)) continue;

        const blob = blobs[index];
        if (blob) {
          if (decoding.size < MAX_DECODES) void startDecode(index, blob);
        } else if (!fetching.has(index) && fetching.size < MAX_FETCHES) {
          void startFetch(index);
        }
      }

      while (fetching.size < MAX_BG_FETCHES) {
        while (
          bgCursor < FRAME_COUNT &&
          (blobs[bgCursor] || fetching.has(bgCursor) || failed.has(bgCursor))
        ) {
          bgCursor += 1;
        }
        if (bgCursor >= FRAME_COUNT) break;
        void startFetch(bgCursor);
      }
    }

    /* ---------- الافتتاحية (مرة واحدة بالوقت) ---------- */

    let revealTl: gsap.core.Timeline | null = null;

    const reveal = () => {
      lenis.start();
      revealTl = gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .to(loaderRef.current, { yPercent: -100, duration: 1.1, ease: 'power4.inOut' }, 0.1)
        .set(loaderRef.current, { display: 'none' })
        .to(stage, { scale: 1, duration: 2.2, ease: 'power2.out' }, 0.1)
        // بعد ما يوصل لـ 1 نشيل الـ transform خالص عشان الصورة تتعرض بدون أي إعادة معالجة
        .set(stage, { clearProps: 'transform' }, 2.4)
        .to(introLines, { yPercent: 0, duration: 1.1, stagger: 0.12, ease: 'power4.out' }, 0.7)
        .to(introFades, { opacity: 1, duration: 0.9, stagger: 0.1 }, 1.1)
        .to(bottombarRef.current, { opacity: 1, duration: 1 }, 1.0)
        .to(hintIn, { v: 1, duration: 0.8 }, 1.6);
    };

    function checkReady() {
      if (ready) return;
      if (loaded >= PRELOAD_TARGET && renderedFrame >= 0) {
        ready = true;
        reveal();
      }
    }

    // احتياطي لو التحميل اتأخر
    const fallback = window.setTimeout(() => {
      if (!ready) {
        ready = true;
        reveal();
      }
    }, 6000);

    /* ---------- خطوط التوجيه (بالبكسل الحقيقي) ---------- */

    const buildLeaders = () => {
      const W = section.clientWidth;
      const H = section.clientHeight;

      CHAPTERS.forEach((c, i) => {
        const layer = layers[i];
        const shift = shifts[i];
        const { path, head } = leaderEls[i];
        if (!layer || !shift || !path || !head) return;

        const svg = layer.querySelector<SVGSVGElement>('[data-leader]');
        if (!svg) return;
        svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        svg.setAttribute('preserveAspectRatio', 'none');

        const right = c.side === 'right';
        const sx = right ? shift.offsetLeft - 14 : shift.offsetLeft + shift.offsetWidth + 14;
        const sy = shift.offsetTop + 36;
        const ex = (c.pin.x / 100) * W;
        const ey = (c.pin.y / 100) * H;

        const dx = ex - sx;
        const dy = ey - sy;
        let bx = ex - Math.sign(dx) * Math.abs(dy);
        if (Math.sign(dx) * (bx - sx) < 0) bx = sx + dx * 0.4;

        const ang = Math.atan2(ey - sy, ex - bx);
        const gap = 22; // مسافة بين رأس السهم ومركز الحلقة
        const tx = ex - Math.cos(ang) * gap;
        const ty = ey - Math.sin(ang) * gap;

        path.setAttribute('d', `M ${sx} ${sy} L ${bx} ${sy} L ${tx} ${ty}`);

        const size = 9;
        head.setAttribute(
          'd',
          `M ${tx - size * Math.cos(ang - 0.5)} ${ty - size * Math.sin(ang - 0.5)} L ${tx} ${ty} L ${
            tx - size * Math.cos(ang + 0.5)
          } ${ty - size * Math.sin(ang + 0.5)}`
        );

        const len = path.getTotalLength();
        leaderEls[i].len = len;
        path.style.strokeDasharray = String(len);
        chState[i].inV = -1; // نجبر إعادة رسم الخط بالأبعاد الجديدة
      });
    };

    buildLeaders();
    const resizeObserver = new ResizeObserver(() => {
      fitCanvas();
      renderFrame(lastIndex);
      buildLeaders();
    });
    resizeObserver.observe(section);
    void document.fonts?.ready.then(() => !disposed && buildLeaders());

    /* ---------- المراحل: كل حاجة مربوطة بالسكرول (scrub) ---------- */

    const writeChapter = (i: number, p: number) => {
      const layer = layers[i];
      if (!layer) return;
      const c = CHAPTERS[i];
      const st = chState[i];
      const last = i === CHAPTERS.length - 1;

      const t = (p - c.start) / (c.end - c.start);
      const visible = t > 0 && (last || t < 1);

      if (visible !== st.vis) {
        layer.style.visibility = visible ? 'visible' : 'hidden';
        st.vis = visible;
      }
      if (!visible) {
        st.inV = -1;
        st.outV = -1;
        return;
      }

      const tin = Math.round(clamp01(t / 0.3) * 1000) / 1000;
      const tout = last ? 0 : Math.round(clamp01((t - 0.86) / 0.14) * 1000) / 1000;

      if (tin !== st.inV) {
        st.inV = tin;
        layer.style.setProperty('--in', String(tin));

        // العدّادات (نفس توقيت مجموعة المواصفات في الـ CSS)
        const pStats = easeOut(clamp01((tin - 4 * 0.07) * 1.97));
        counters[i].forEach(({ el, target }) => {
          const text = fmt(Math.round(target * pStats));
          if (el.textContent !== text) el.textContent = text;
        });

        // رسم خط السهم
        const { path, head, len } = leaderEls[i];
        if (path && head && len) {
          const drawP = easeInOut(clamp01((tin - 0.2) / 0.6));
          path.style.strokeDashoffset = String(len * (1 - drawP));
          path.style.opacity = drawP > 0.004 ? '1' : '0';
          head.style.opacity = String(clamp01((drawP - 0.92) / 0.08));
        }
      }

      if (tout !== st.outV) {
        st.outV = tout;
        layer.style.setProperty('--out', String(tout));
      }
    };

    const updateSegments = (p: number) => {
      let active = -1;
      CHAPTERS.forEach((c, i) => {
        const from = c.start;
        const to = i < CHAPTERS.length - 1 ? CHAPTERS[i + 1].start : 1;
        const fill = clamp01((p - from) / (to - from));
        const el = segFillRef.current[i];
        if (el) el.style.transform = `scaleX(${fill})`;
        if (p >= from && p < to) active = i;
      });
      if (active !== activeSeg) {
        activeSeg = active;
        segRef.current.forEach((btn, i) => {
          if (btn) btn.dataset.active = String(i === active);
        });
      }
    };

    /* ---------- اللوب الرئيسي: الفريم = السكرول مباشرة ---------- */

    const tick = () => {
      const p = progress;
      const index = clampIndex(Math.round(p * (FRAME_COUNT - 1)));

      if (index !== lastIndex) {
        direction = index > lastIndex ? 1 : -1;
        lastIndex = index;
        pump();
      }
      renderFrame(index);

      CHAPTERS.forEach((_, i) => writeChapter(i, p));
      updateSegments(p);

      if (introRef.current) {
        const f = clamp01(p / 0.06);
        introRef.current.style.opacity = String(1 - f);
        introRef.current.style.transform = `translate3d(0, ${-f * 60}px, 0)`;
        introRef.current.style.visibility = f >= 1 ? 'hidden' : 'visible';
      }
      if (hintRef.current) {
        hintRef.current.style.opacity = String(Math.min(hintIn.v, clamp01(1 - p * 25)));
      }
    };

    /* ---------- السكرول ---------- */

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: () => `+=${window.innerHeight * SCROLL_SCREENS}`,
      pin: true,
      invalidateOnRefresh: true,
      onRefresh: (self) => {
        progress = self.progress;
      },
      onUpdate: (self) => {
        progress = self.progress;
      },
    });

    progress = trigger.progress;
    lastIndex = clampIndex(Math.round(progress * (FRAME_COUNT - 1)));

    goToRef.current = (i: number) => {
      const c = CHAPTERS[i];
      const target = c.start + (c.end - c.start) * 0.45;
      const y = trigger.start + target * (trigger.end - trigger.start);
      lenis.scrollTo(y, { duration: 1.6, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
    };

    pump();
    gsap.ticker.add(tick);

    return () => {
      disposed = true;
      window.clearTimeout(fallback);
      resizeObserver.disconnect();
      gsap.ticker.remove(tick);
      gsap.ticker.remove(lenisRaf);
      lenis.destroy();
      trigger.kill();
      revealTl?.kill();
      goToRef.current = null;
      abort.abort();
      bitmaps.forEach((bitmap) => bitmap.close());
      bitmaps.clear();
      fetching.clear();
      decoding.clear();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`${fontDisplay.variable} ${fontSans.variable} ${styles.heroSection} section`}
    >
      <div ref={stageRef} className={styles.stage}>
        <canvas
          ref={canvasRef}
          className={styles.heroCanvas}
          role="img"
          aria-label="Anker 165W Power Bank showcase"
        />
        <div className={styles.vignette} aria-hidden="true" />
      </div>

      {/* الافتتاحية */}
      <div ref={introRef} className={styles.intro}>
        <span className={styles.introEyebrow} data-ifade>
          <span className={styles.introDot} aria-hidden="true" />
          Anker Prime 165W Power Bank
        </span>
        <h1 className={styles.introTitle}>
          <span className={styles.mask}>
            <span className={styles.maskInner} data-iline>
              Power without
            </span>
          </span>
          <span className={styles.mask}>
            <span className={`${styles.maskInner} ${styles.light}`} data-iline>
              limits.
            </span>
          </span>
        </h1>
        <p className={styles.introText} data-ifade>
          Scroll to see what 165W of portable power really means.
        </p>
        <div className={styles.introChips} data-ifade>
          {INTRO_CHIPS.map((chip) => (
            <div key={chip.label} className={styles.chip}>
              <span className={styles.chipValue}>{chip.value}</span>
              <span className={styles.chipLabel}>{chip.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* المراحل */}
      <div className={styles.overlay}>
        {CHAPTERS.map((chapter, i) => {
          const isRight = chapter.side === 'right';

          return (
            <div
              key={chapter.title}
              ref={(el) => {
                layersRef.current[i] = el;
              }}
              className={`${styles.layer} ${isRight ? styles.layerRight : styles.layerLeft}`}
              style={{ '--dir': isRight ? 1 : -1 } as CSSProperties}
            >
              <div
                className={`${styles.shade} ${isRight ? styles.shadeRight : styles.shadeLeft}`}
                aria-hidden="true"
              />

              {/* خط التوجيه والسهم */}
              <svg className={styles.leader} data-leader aria-hidden="true">
                <path data-lpath className={styles.leaderPath} />
                <path data-lhead className={styles.leaderHead} />
              </svg>

              {/* الحلقة على المنتج + الاسم */}
              <div
                className={`${styles.pin} ${styles.rv} ${isRight ? styles.pinRight : styles.pinLeft}`}
                style={k(5, { left: `${chapter.pin.x}%`, top: `${chapter.pin.y}%` })}
                aria-hidden="true"
              >
                <span className={styles.ring} />
                <span className={styles.ringDot} />
                <span className={`${styles.pinLabel} ${styles.rv}`} style={k(6)}>
                  {chapter.pin.label}
                </span>
              </div>

              {/* اللوحة */}
              <div
                ref={(el) => {
                  shiftsRef.current[i] = el;
                }}
                className={styles.shift}
              >
                <div className={styles.content}>
                  <div className={`${styles.meta} ${styles.rv}`} style={k(0)}>
                    <span className={styles.metaIcon}>
                      <Icon name={chapter.icon} size={18} />
                    </span>
                    <span className={styles.eyebrow}>{chapter.eyebrow}</span>
                  </div>

                  <h2 className={styles.title}>
                    <span className={styles.mask}>
                      <span className={`${styles.maskInner} ${styles.rv}`} style={k(1)}>
                        {chapter.title}
                      </span>
                    </span>
                    <span className={styles.mask}>
                      <span
                        className={`${styles.maskInner} ${styles.light} ${styles.rv}`}
                        style={k(2)}
                      >
                        {chapter.accent}
                      </span>
                    </span>
                  </h2>

                  <p className={`${styles.text} ${styles.rv}`} style={k(3)}>
                    {chapter.text}
                  </p>

                  <div
                    className={`${styles.stats} ${styles.rv}`}
                    style={k(4, { gridTemplateColumns: `repeat(${chapter.stats.length}, 1fr)` })}
                  >
                    {chapter.stats.map((stat) => (
                      <div
                        key={stat.label}
                        className={styles.stat}
                        style={{ '--fill': stat.fill / 100 } as CSSProperties}
                      >
                        <span className={styles.statValue}>
                          <b data-count={stat.value}>{fmt(stat.value)}</b>
                          <small>{stat.suffix}</small>
                        </span>
                        <span className={styles.statLabel}>{stat.label}</span>
                        <span className={styles.statBar}>
                          <span />
                        </span>
                      </div>
                    ))}
                  </div>

                  <ul className={styles.features}>
                    {chapter.features.map((feature, f) => (
                      <li
                        key={feature.title}
                        className={`${styles.feature} ${styles.rv}`}
                        style={k(5 + f)}
                      >
                        <span className={styles.fIcon}>
                          <Icon name={feature.icon} size={18} />
                        </span>
                        <span className={styles.fText}>
                          <strong>{feature.title}</strong>
                          <span>{feature.desc}</span>
                        </span>
                      </li>
                    ))}
                  </ul>

                  {chapter.cta && (
                    <a href="#collection" className={`${styles.cta} ${styles.rv}`} style={k(7)}>
                      <span>{chapter.cta}</span>
                      <Icon name="arrowRight" size={16} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* تلميح السكرول */}
      <div ref={hintRef} className={styles.hint} aria-hidden="true" style={{ opacity: 0 }}>
        <span>Scroll</span>
        <span className={styles.hintLine} />
      </div>

      {/* الشريط السفلي: تقدّم + تنقل بين المراحل */}
      <nav ref={bottombarRef} className={styles.bottombar} aria-label="Chapters">
        {CHAPTERS.map((chapter, i) => (
          <button
            key={chapter.eyebrow}
            type="button"
            ref={(el) => {
              segRef.current[i] = el;
            }}
            className={styles.seg}
            data-active="false"
            onClick={() => goToRef.current?.(i)}
          >
            <span className={styles.segLabel}>
              <em>{String(i + 1).padStart(2, '0')}</em>
              <span className={styles.segName}>{chapter.eyebrow}</span>
            </span>
            <span className={styles.segTrack}>
              <span
                ref={(el) => {
                  segFillRef.current[i] = el;
                }}
                className={styles.segFill}
              />
            </span>
          </button>
        ))}
      </nav>

      {/* اللودر */}
      <div ref={loaderRef} className={styles.loader} aria-hidden="true">
        <span className={styles.loaderBrand}>{BRAND}</span>
        <div className={styles.loaderMeta}>
          <span className={styles.loaderNum}>
            <span ref={loaderNumRef}>00</span>
          </span>
          <div className={styles.loaderTrack}>
            <div ref={loaderBarRef} className={styles.loaderBar} />
          </div>
        </div>
      </div>
    </section>
  );
}