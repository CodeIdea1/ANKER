'use client';

import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { Unbounded, Instrument_Sans } from 'next/font/google';
import styles from '../styles/HeroSection.module.css';
import { createFrameRenderer, WAVE_SLOTS } from './frameRenderer';
import type { FrameParams } from './frameRenderer';

// Unbounded: حروفها دايرية وعريضة، بتتناغم مع حلقة المنتج والعدّاد الدائري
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

gsap.registerPlugin(ScrollTrigger, SplitText);
ScrollTrigger.config({ ignoreMobileResize: true });

const FRAME_COUNT = 361;
// لازم تساوي أبعاد ملفات الفريمات الفعلية
const FRAME_WIDTH = 1920;
const FRAME_HEIGHT = 1080;

// طول السكرول بعدد الشاشات (أكبر = الفيديو أبطأ وتحكمك أدق)
const SCROLL_SCREENS = 9;

// كل فريم مفكوك = ~8MB في الذاكرة (1920x1080 RGBA)، فالنافذة اتظبطت عشان تكفي السكرول السريع من غير ما تاكل رام
const AHEAD = 18;
const BEHIND = 6;
const KEEP_AHEAD = 24;
const KEEP_BEHIND = 8;

const MAX_FETCHES = 6;
const MAX_BG_FETCHES = 2;
const MAX_DECODES = 3;

// عدد الفريمات المطلوبة لفتح الهيرو بسرعة مع وجود هامش للحركة الأولى
const PRELOAD_TARGET = 12;

// كثافة البكسل للكانفاس: الفريمات أصلاً 1920 عرض، فمفيش فايدة من رسم أعلى من كده بكتير
const MAX_DPR = 1.5;
const MAX_RENDER_W = 2400;

const BRAND = 'ANKER';
const TAU = Math.PI * 2;

const LOADER_PARTICLES = 100;

const frameUrl = (index: number) =>
  `/hero-frames/hero-${String(index).padStart(3, '0')}.webp`;

/* ---------- أيقونات ---------- */

function ArrowIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 12h16" />
      <path d="m14 6 6 6-6 6" />
    </svg>
  );
}

function BoltIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13 2 4 14h7l-1 8 9-12h-7z" />
    </svg>
  );
}

/* ---------- قراءة المواصفات في الافتتاحية ---------- */

const INTRO_CHIPS = [
  { value: '165W', label: 'Total output' },
  { value: '24,000mAh', label: 'Capacity' },
  { value: '3 ports', label: 'Charge at once' },
];

/* ---------- مراحل المحتوى ---------- */

type Spec = { label: string; value: string };
type Chapter = {
  start: number;
  end: number;
  side: 'left' | 'right';
  eyebrow: string;
  figure: { value: number; unit: string; label: string };
  headline: string;
  text: string;
  specs: Spec[];
  pin: { x: number; y: number; label: string; detail: string; fill: number };
  cta?: string;
};

const CHAPTERS: Chapter[] = [
  {
    start: 0.08,
    end: 0.29,
    side: 'left',
    eyebrow: 'Power',
    figure: { value: 165, unit: 'W', label: 'Total output across three ports' },
    headline: 'Full speed on every port.',
    text: 'The 140W USB-C port takes a 16" MacBook Pro from 0 to 50% in under 50 minutes, while two more devices charge beside it.',
    specs: [
      { label: 'Single-port peak', value: '140 W' },
      { label: 'MacBook Pro, 0 to 50%', value: '50 min' },
      { label: 'Device detection', value: 'PowerIQ 4.0' },
    ],
    pin: { x: 52, y: 48, label: '140W USB-C', detail: 'PowerIQ 4.0 · 3 ports', fill: 0.85 },
  },
  {
    start: 0.33,
    end: 0.55,
    side: 'right',
    eyebrow: 'Capacity',
    figure: { value: 24000, unit: 'mAh', label: 'Premium lithium cells' },
    headline: 'A full day, then the next one.',
    text: 'Four iPhone 15 Pro charges, one and a half MacBook Air charges, and your AirPods on top, before you need an outlet.',
    specs: [
      { label: 'iPhone 15 Pro charges', value: '4×' },
      { label: 'Full self-recharge', value: '100 min' },
      { label: 'Rated cycle life', value: '500+' },
    ],
    pin: { x: 45, y: 60, label: '24,000mAh cells', detail: '500+ charge cycles', fill: 1 },
  },
  {
    start: 0.59,
    end: 0.8,
    side: 'left',
    eyebrow: 'Design',
    figure: { value: 667, unit: 'g', label: 'Weight, 1.47 lbs' },
    headline: 'Made to live in a bag.',
    text: 'An aluminum shell with reinforced corners and a soft-touch grip. It sits flat, packs tight and handles the daily commute.',
    specs: [
      { label: 'Body', value: 'Aluminum' },
      { label: 'ActiveShield 2.0', value: '3M temp checks/sec' },
      { label: 'Fits in', value: 'Laptop sleeve' },
    ],
    pin: { x: 50, y: 42, label: 'Aluminum shell', detail: 'Scratch-resistant, heat-safe', fill: 0.72 },
  },
  {
    start: 0.84,
    end: 1,
    side: 'right',
    eyebrow: 'Ready',
    figure: { value: 18, unit: 'months', label: 'Warranty, from day one' },
    headline: 'From the lounge to the job site.',
    text: "The Anker 165W is the last power bank you'll need to buy.",
    specs: [
      { label: 'Model', value: 'A1340' },
      { label: 'Series', value: 'Anker Prime' },
      { label: 'Peak output', value: '165 W' },
    ],
    pin: { x: 55, y: 50, label: 'Prime 165W', detail: '18-month warranty', fill: 1 },
    cta: 'Shop Anker 165W',
  },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const clampR = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIn = (t: number) => t * t * t;
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const fmt = (n: number) => n.toLocaleString('en-US');

// ترتيب ظهور الرقم الكبير داخل المرحلة
const FIGURE_K = 1;

type LoaderParticle = { a: number; r: number; v: number; s: number };

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fxRef = useRef<HTMLCanvasElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const layersRef = useRef<(HTMLDivElement | null)[]>([]);
  const shiftsRef = useRef<(HTMLDivElement | null)[]>([]);
  const cellRef = useRef<(HTMLButtonElement | null)[]>([]);
  const cellFillRef = useRef<(HTMLSpanElement | null)[]>([]);

  // اللودر
  const loaderRef = useRef<HTMLDivElement>(null);
  const loaderCanvasRef = useRef<HTMLCanvasElement>(null);
  const loaderCoreRef = useRef<HTMLDivElement>(null);
  const loaderRingRef = useRef<SVGSVGElement>(null);
  const loaderArcRef = useRef<SVGCircleElement>(null);
  const loaderCellRef = useRef<(SVGRectElement | null)[]>([]);
  const loaderLetterRef = useRef<(HTMLSpanElement | null)[]>([]);
  const loaderNumRef = useRef<HTMLSpanElement>(null);
  const loaderStatusRef = useRef<HTMLSpanElement>(null);
  const panelTopRef = useRef<HTMLDivElement>(null);
  const panelBottomRef = useRef<HTMLDivElement>(null);
  const seamRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);

  // تدريج دمج آخر الهيرو مع السيكشن اللي بعده
  const fadeRef = useRef<HTMLDivElement>(null);

  const batteryRef = useRef<HTMLElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const chargeNameRef = useRef<HTMLSpanElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const goToRef = useRef<((i: number) => void) | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!section || !stage || !canvas) return;
    const fx = fxRef.current;
    const fctx = fx?.getContext('2d') ?? null;
    const cursorEl = cursorRef.current;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine =
      window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion;

    let disposed = false;
    let progress = 0;
    let lastIndex = 0;
    let renderedFrame = -1;
    let direction = 1;
    let bgCursor = 0;
    let loaded = 0;
    let ready = false;
    let forced = false;
    let activeCell = -2;
    let lastPct = -1;
    let W = section.clientWidth;
    let H = section.clientHeight;
    let elapsed = 0;
    let fdpr = 1;

    // علامات "الرسم عند الحاجة فقط": مفيش رسم لو مفيش حاجة اتغيرت
    let renderDirty = true;
    let lastWanted = -1;
    let lastZoom = 1;
    let bitmapVersion = 0;
    let lastRenderedVersion = -1;
    let lastP = -1;
    let lastIntroF = -1;
    let lastIntroSum = -1;
    let lastHint = -1;
    const fadeEl = fadeRef.current;
    let lastFade = -1;

    const fitCanvas = () => {
      const cw = section.clientWidth;
      const ch = section.clientHeight;
      if (!cw || !ch) return;
      let dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      if (cw * dpr > MAX_RENDER_W) dpr = MAX_RENDER_W / cw;
      const w = Math.round(cw * dpr);
      const h = Math.round(ch * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      if (fx && (fx.width !== w || fx.height !== h)) {
        fx.width = w;
        fx.height = h;
      }
      fdpr = w / cw;
      renderDirty = true;
    };

    fitCanvas();

    // الفريمات تحافظ على ألوانها الأصلية؛ المؤثرات هندسية + إضاءة سيان خفيفة.
    const renderer = createFrameRenderer(canvas, {
      srcW: FRAME_WIDTH,
      srcH: FRAME_HEIGHT,
    });
    if (!renderer) return;

    const P: FrameParams = {
      zoom: 1,
      shiftX: 0,
      shiftY: 0,
      waves: new Float32Array(WAVE_SLOTS * 4),
    };
    for (let i = 0; i < WAVE_SLOTS; i += 1) P.waves[i * 4 + 2] = -1;

    /* ---------- موجات الصدمة (حتى 3 في نفس الوقت) ---------- */

    const waves = Array.from({ length: WAVE_SLOTS }, () => ({ t: -1, amp: 1, x: 0.5, y: 0.5 }));
    const clickRipples: { x: number; y: number; startedAt: number }[] = [];
    const triggerWave = (x: number, y: number, amp: number) => {
      if (reduceMotion) return;
      let slot = waves.find((w) => w.t < 0);
      if (!slot) slot = waves.reduce((a, b) => (b.t > a.t ? b : a));
      slot.t = 0;
      slot.x = x;
      slot.y = y;
      slot.amp = amp;
    };

    let vel = 0; // سرعة السكرول المنعّمة
    const launch = { v: 0 }; // دفعة الإطلاق بعد اللودر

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
    const lenisRaf = (time_: number) => lenis.raf(time_ * 1000);
    gsap.ticker.add(lenisRaf);
    gsap.ticker.lagSmoothing(0);

    /* ---------- عناصر ---------- */

    const layers = layersRef.current;
    const shifts = shiftsRef.current;

    const introEl = introRef.current;
    const introItems = introEl ? Array.from(introEl.querySelectorAll<HTMLElement>('[data-ix]')) : [];
    const introIn = introItems.map(() => ({ v: 0 }));
    const introVeil = introEl?.querySelector<HTMLElement>('[data-veil]') ?? null;

    const hintIn = { v: 0 };

    gsap.set(stage, { scale: 1.06 });
    gsap.set(batteryRef.current, { y: 140 });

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
      flow: layer?.querySelector<SVGPathElement>('[data-lflow]') ?? null,
      start: layer?.querySelector<SVGCircleElement>('[data-lstart]') ?? null,
      len: 0,
    }));

    const veils = layers.map((layer) => layer?.querySelector<HTMLElement>('[data-veil]') ?? null);
    const pinEls = layers.map((layer) => layer?.querySelector<HTMLElement>('[data-pin]') ?? null);
    const arcEls = layers.map((layer) => layer?.querySelector<SVGCircleElement>('[data-garc]') ?? null);
    const pinPos = CHAPTERS.map(() => ({ x: 0, y: 0 }));
    const near = CHAPTERS.map(() => 0);

    const chState = CHAPTERS.map(() => ({ vis: false, inV: -1, outV: -1 }));

    const setLineY = (line: Element, y: number) => {
      if (line instanceof HTMLElement) {
        line.style.transform = `translate3d(0, ${y.toFixed(2)}%, 0)`;
      }
    };

    const lineSplit = (element: HTMLElement, getY: () => number) =>
      SplitText.create(element, {
        type: 'lines',
        linesClass: 'splitLine',
        mask: 'lines',
        autoSplit: true,
        onSplit: (self) => {
          self.lines.forEach((line) => setLineY(line, getY()));
        },
      });

    const introSplits = introItems.map((element, i) =>
      lineSplit(element, () => {
        if (reduceMotion) return 0;
        const enterY = 120 * (1 - introIn[i].v);
        const exitY = -120 * easeInOut(clamp01(progress / 0.06));
        return introIn[i].v < 1 ? enterY : exitY;
      })
    );

    const chapterLineY = (i: number) => {
      if (reduceMotion) return 0;
      const state = chState[i];
      return state.outV > 0
        ? -120 * easeInOut(clamp01(state.outV))
        : 120 * (1 - easeOut(clamp01(state.inV)));
    };

    const chapterSplits = layers.map((layer, i) =>
      Array.from(layer?.querySelectorAll<HTMLElement>('[data-reveal-lines]') ?? []).map(
        (element) => lineSplit(element, () => chapterLineY(i))
      )
    );
    const chapterMovingItems = layers.map((layer) =>
      Array.from(layer?.querySelectorAll<HTMLElement>('[data-reveal-item]') ?? [])
    );

    const writeChapterLines = (i: number) => {
      const y = chapterLineY(i);
      chapterSplits[i].forEach((split) => {
        split.lines.forEach((line) => setLineY(line, y));
      });
      chapterMovingItems[i].forEach((item) => {
        item.style.transform = `translate3d(0, ${y.toFixed(2)}%, 0)`;
      });
    };

    layers.forEach((layer) => {
      if (layer) layer.style.visibility = 'hidden';
    });

    /* =====================================================================
       اللودر: "شحن الباور بانك"
       - حلقة تقدّم + باور بانك بـ 4 خلايا بتتعبّى من تحت لفوق
       - جسيمات طاقة بتنجذب للحلقة وبتسرّع مع التقدّم (مرسومة على دفعات بدل خط خط)
       - حروف ANKER بتنوّر واحد واحد
       - عند 100%: وميض → الباور بانك بيتكبّر → خط ضوء أفقي → الشاشة بتنفتح نصفين
       ===================================================================== */

    const loaderEl = loaderRef.current;
    const lCanvas = loaderCanvasRef.current;
    const lctx = lCanvas ? lCanvas.getContext('2d') : null;
    const ringEl = loaderRingRef.current;
    let LW = 0;
    let LH = 0;
    let ldpr = 1;
    let lcx = 0;
    let lcy = 0;
    let ringPx = 120;
    let lshown = 0;
    let lastLoaderPct = -1;
    let lastLetters = -1;
    let lastStatus = '';
    let ringGlow = 0;
    let lastGlowWritten = -1;
    const finishing = { v: 0 };

    const fitLoader = () => {
      if (!loaderEl || !lCanvas || ready) return;
      ldpr = Math.min(window.devicePixelRatio || 1, 1.5);
      LW = loaderEl.clientWidth;
      LH = loaderEl.clientHeight;
      const w = Math.round(LW * ldpr);
      const h = Math.round(LH * ldpr);
      if (lCanvas.width !== w || lCanvas.height !== h) {
        lCanvas.width = w;
        lCanvas.height = h;
      }
      lcx = LW / 2;
      lcy = LH / 2;
      if (ringEl) {
        const rr = ringEl.getBoundingClientRect();
        const lr = loaderEl.getBoundingClientRect();
        // ملاحظة: بنقيس قبل أي scale على اللودر
        lcx = rr.left - lr.left + rr.width / 2;
        lcy = rr.top - lr.top + rr.height / 2;
        ringPx = rr.width * 0.5 * (92 / 120);
      }
    };

    const lps: LoaderParticle[] = Array.from({ length: LOADER_PARTICLES }, () => ({
      a: 0,
      r: 0,
      v: 0,
      s: 0,
    }));
    const respawn = (p: LoaderParticle, initial: boolean) => {
      const R0 = ringPx * 1.1;
      const Rmax = Math.max(R0 + 50, Math.hypot(LW, LH) * 0.55);
      p.a = Math.random() * TAU;
      p.r = initial ? R0 + Math.random() * (Rmax - R0) : Rmax * (0.75 + Math.random() * 0.25);
      p.v = 110 + Math.random() * 260;
      p.s = (Math.random() - 0.5) * 0.6;
    };

    // 4 درجات شفافية: كل درجة بتترسم بـ stroke واحد بدل 150 stroke منفصلين
    const BUCKETS = 4;
    const BUCKET_ALPHA = ['0.10', '0.28', '0.50', '0.78'].map((a) => `rgba(56,207,232,${a})`);
    const BUCKET_WIDTH = [0.8, 1.1, 1.5, 1.9];
    const segs = new Float32Array(LOADER_PARTICLES * 4);
    const segBucket = new Int8Array(LOADER_PARTICLES);

    const drawLoaderFx = (dt: number) => {
      if (!lctx || !lCanvas) return;
      lctx.setTransform(ldpr, 0, 0, ldpr, 0, 0);
      lctx.clearRect(0, 0, LW, LH);
      lctx.globalCompositeOperation = 'lighter';
      lctx.lineCap = 'round';

      const boost = 1 + lshown * 2.2 + finishing.v * 7;
      const R0 = ringPx * 1.06;
      const Rmax = Math.max(R0 + 50, Math.hypot(LW, LH) * 0.55);
      let arrivals = 0;

      for (let i = 0; i < LOADER_PARTICLES; i += 1) {
        const p = lps[i];
        p.r -= p.v * boost * dt;
        p.a += p.s * dt * 0.35;
        if (p.r < R0) {
          arrivals += 1;
          respawn(p, false);
          segBucket[i] = -1;
          continue;
        }
        const len = Math.min(70, p.v * boost * 0.045);
        const ca = Math.cos(p.a);
        const sa = Math.sin(p.a);
        const nearness = 1 - clamp01((p.r - R0) / (Rmax * 0.55));
        const b = i * 4;
        segs[b] = lcx + ca * p.r;
        segs[b + 1] = lcy + sa * p.r;
        segs[b + 2] = lcx + ca * (p.r + len);
        segs[b + 3] = lcy + sa * (p.r + len);
        segBucket[i] = Math.min(BUCKETS - 1, Math.floor(nearness * BUCKETS));
      }

      for (let bk = 0; bk < BUCKETS; bk += 1) {
        let any = false;
        lctx.beginPath();
        for (let i = 0; i < LOADER_PARTICLES; i += 1) {
          if (segBucket[i] !== bk) continue;
          const b = i * 4;
          lctx.moveTo(segs[b], segs[b + 1]);
          lctx.lineTo(segs[b + 2], segs[b + 3]);
          any = true;
        }
        if (any) {
          lctx.lineWidth = BUCKET_WIDTH[bk];
          lctx.strokeStyle = BUCKET_ALPHA[bk];
          lctx.stroke();
        }
      }

      // كل جسيم بيوصل الحلقة بيضيّئها شوية
      ringGlow = Math.min(1, Math.max(0, ringGlow - dt * 2.2) + arrivals * 0.04);
      if (Math.abs(ringGlow - lastGlowWritten) > 0.02) {
        lastGlowWritten = ringGlow;
        ringEl?.style.setProperty('--glow', ringGlow.toFixed(2));
      }
    };

    const writeLoader = (p: number) => {
      const arc = loaderArcRef.current;
      if (arc) arc.style.strokeDashoffset = (100 * (1 - p)).toFixed(2);

      const pct = Math.round(p * 100);
      if (pct !== lastLoaderPct) {
        lastLoaderPct = pct;
        if (loaderNumRef.current) loaderNumRef.current.textContent = String(pct).padStart(2, '0');
      }

      // 4 خلايا: الخلية الأولى من تحت
      loaderCellRef.current.forEach((cell, j) => {
        if (cell) cell.style.opacity = clamp01(p * 4 - j).toFixed(3);
      });

      // حروف ANKER بتنوّر مع التقدّم
      const lit = Math.floor(p * BRAND.length + 0.0001);
      const litCount = p >= 0.999 ? BRAND.length : lit;
      if (litCount !== lastLetters) {
        lastLetters = litCount;
        loaderLetterRef.current.forEach((el, i) => {
          if (el) el.dataset.on = String(i < litCount);
        });
      }

      const status = p >= 0.999 ? 'Fully charged' : p > 0.3 ? 'Charging' : 'Initializing';
      if (status !== lastStatus) {
        lastStatus = status;
        if (loaderStatusRef.current) loaderStatusRef.current.textContent = status;
      }
    };

    /* ---------- الافتتاحية (مرة واحدة بالوقت) ---------- */

    let revealTl: gsap.core.Timeline | null = null;

    const loaderTick = (_time: number, deltaMs: number) => {
      const dt = Math.min(deltaMs / 1000, 0.05) || 0.016;

      if (!ready) {
        const target = forced ? 1 : Math.min(1, loaded / PRELOAD_TARGET);
        if (target > lshown) {
          // سرعة قصوى تضمن إن الأنيميشن ياخد ~1.25 ثانية على الأقل
          const step = Math.min((target - lshown) * 4 * dt + 0.0006, dt * 0.8);
          lshown = Math.min(target, lshown + step);
        }
        writeLoader(lshown);

        const dataReady = loaded >= PRELOAD_TARGET && renderedFrame >= 0;
        if (lshown >= 0.995 && (dataReady || forced)) {
          ready = true;
          lshown = 1;
          writeLoader(1);
          reveal();
        }
      }

      drawLoaderFx(dt);
    };

    function reveal() {
      lenis.start();
      const core = loaderCoreRef.current;
      revealTl = gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        // الجسيمات تسرّع + الباور بانك "يتشحن" بالكامل
        .to(finishing, { v: 1, duration: 0.55, ease: 'power2.in' }, 0)
        .to(loaderRingRef.current, { scale: 1.12, duration: 0.4, ease: 'power2.in' }, 0)
        // وميض
        .fromTo(flashRef.current, { opacity: 0 }, { opacity: 1, duration: 0.12, ease: 'power2.out' }, 0.25)
        .to(flashRef.current, { opacity: 0, duration: 0.45, ease: 'power2.out' }, 0.4)
        // الباور بانك يتكبّر ويختفي
        .to(core, { scale: 3, opacity: 0, duration: 0.6, ease: 'power3.in' }, 0.25)
        .to(lCanvas, { opacity: 0, duration: 0.35 }, 0.35)
        // خط الضوء الأفقي ثم فتح الشاشة نصفين
        .fromTo(
          seamRef.current,
          { scaleX: 0, opacity: 1 },
          { scaleX: 1, duration: 0.4, ease: 'power3.inOut' },
          0.65
        )
        .to(panelTopRef.current, { yPercent: -100, duration: 0.9, ease: 'power4.inOut' }, 0.95)
        .to(panelBottomRef.current, { yPercent: 100, duration: 0.9, ease: 'power4.inOut' }, 0.95)
        .to(seamRef.current, { opacity: 0, duration: 0.35 }, 1.2)
        .set(loaderRef.current, { display: 'none' }, 1.9)
        .call(() => gsap.ticker.remove(loaderTick), [], 1.9)
        // المشهد
        .to(stage, { scale: 1, duration: 2.2, ease: 'power2.out' }, 1.1)
        .set(stage, { clearProps: 'transform' }, 3.4)
        // لحظة الإطلاق: تأثير warp قوي من مركز المنتج وبعدين تهدى + موجة صدمة
        .fromTo(launch, { v: 3.2 }, { v: 0, duration: 2.8, ease: 'power3.out' }, 1.25)
        .call(() => triggerWave(0.5, 0.5, 1.2), [], 1.3)
        .to(introIn, { v: 1, duration: 1.4, ease: 'power4.out' }, 1.8)
        .to(batteryRef.current, { y: 0, duration: 1.1, ease: 'power4.out' }, 2.2)
        .to(hintIn, { v: 1, duration: 0.8 }, 2.6);
    }

    // احتياطي لو التحميل اتأخر: نكمّل الشحن لحد 100% ونفتح
    const fallback = window.setTimeout(() => {
      forced = true;
    }, 7000);

    fitLoader();
    lps.forEach((p) => respawn(p, true));
    writeLoader(0);

    /* ---------- مؤشر صغير وقوس طاقة عند الاقتراب من نقاط المنتج ---------- */

    let mx = -9999;
    let my = -9999;
    let cx = -9999;
    let cy = -9999;
    let glowTarget = 0;
    let glowV = 0;
    let speedN = 0;
    let arcStrength = 0;
    let arcX = 0;
    let arcY = 0;
    let cursorShown = false;
    let lastNear = false;
    let fxDrawn = false;

    const onMove = (event: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      mx = event.clientX - rect.left;
      my = event.clientY - rect.top;
      glowTarget = 1;
      if (cx < -5000) {
        cx = mx;
        cy = my;
      }
    };
    const onLeave = () => {
      glowTarget = 0;
      mx = -9999;
      my = -9999;
    };
    const onPress = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const rect = section.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (!reduceMotion) {
        if (clickRipples.length === 3) clickRipples.shift();
        clickRipples.push({ x, y, startedAt: performance.now() });
      }
      triggerWave(
        clamp01(x / Math.max(1, rect.width)),
        clamp01(y / Math.max(1, rect.height)),
        0.8
      );
    };

    section.addEventListener('pointerdown', onPress, { passive: true });
    if (fine) {
      section.dataset.fx = 'on';
      section.addEventListener('pointermove', onMove, { passive: true });
      section.addEventListener('pointerleave', onLeave);
    }

    /* ---------- الرسم ---------- */

    const renderFrame = (wanted: number): boolean => {
      let idx = wanted;
      if (!bitmaps.has(idx)) {
        // الفريم المطلوب مش جاهز: نعرض أقرب فريم جاهز
        idx = -1;
        let best = Infinity;
        bitmaps.forEach((_, i) => {
          const d = Math.abs(i - wanted);
          if (d < best) {
            best = d;
            idx = i;
          }
        });
      }
      const bitmap = idx >= 0 ? bitmaps.get(idx) : undefined;
      if (!bitmap) return false;

      renderer.render(bitmap, P);
      renderedFrame = idx;
      return true;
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

    const startFetch = async (index: number) => {
      fetching.add(index);
      try {
        const response = await fetch(frameUrl(index), { signal: abort.signal });
        if (!response.ok) {
          throw new Error(`Frame request failed with status ${response.status}`);
        }
        blobs[index] = await response.blob();
        loaded += 1;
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
        bitmapVersion += 1;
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

    /* ---------- خطوط التوجيه (بالبكسل الحقيقي) ---------- */

    const buildLeaders = () => {
      W = section.clientWidth;
      H = section.clientHeight;

      CHAPTERS.forEach((c, i) => {
        pinPos[i] = { x: (c.pin.x / 100) * W, y: (c.pin.y / 100) * H };

        const layer = layers[i];
        const shift = shifts[i];
        const { path, head, flow, start } = leaderEls[i];
        if (!layer || !shift || !path || !head || !flow || !start) return;

        const svg = layer.querySelector<SVGSVGElement>('[data-leader]');
        if (!svg) return;
        svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        svg.setAttribute('preserveAspectRatio', 'none');

        const right = c.side === 'right';
        const sx = right ? shift.offsetLeft : shift.offsetLeft + shift.offsetWidth;
        const sy = shift.offsetTop + 12;
        const ex = pinPos[i].x;
        const ey = pinPos[i].y;

        const dx = ex - sx;
        const dy = ey - sy;
        let bx = ex - Math.sign(dx) * Math.abs(dy);
        if (Math.sign(dx) * (bx - sx) < 0) bx = sx + dx * 0.4;

        const ang = Math.atan2(ey - sy, ex - bx);
        const gap = 42;
        const tx = ex - Math.cos(ang) * gap;
        const ty = ey - Math.sin(ang) * gap;

        const d = `M ${sx} ${sy} L ${bx} ${sy} L ${tx} ${ty}`;
        path.setAttribute('d', d);
        flow.setAttribute('d', d);

        const ph = 6;
        head.setAttribute(
          'd',
          `M ${tx - Math.sin(ang) * ph} ${ty + Math.cos(ang) * ph} L ${tx + Math.sin(ang) * ph} ${
            ty - Math.cos(ang) * ph
          }`
        );

        start.setAttribute('cx', String(sx));
        start.setAttribute('cy', String(sy));
        start.setAttribute('r', '3.5');

        const len = path.getTotalLength();
        leaderEls[i].len = len;
        path.style.strokeDasharray = `${len} ${len}`;
        chState[i].inV = -1;
      });
      lastP = -1; // يجبر إعادة كتابة المراحل بعد أي تغيير في المقاسات
    };

    buildLeaders();

    // إعادة الحساب بتتجمّع في فريم واحد بدل ما تتكرر مع كل تغيير في المقاس
    let roRaf = 0;
    const resizeObserver = new ResizeObserver(() => {
      if (roRaf) return;
      roRaf = requestAnimationFrame(() => {
        roRaf = 0;
        if (disposed) return;
        fitCanvas();
        fitLoader();
        buildLeaders();
      });
    });
    resizeObserver.observe(section);
    void document.fonts?.ready.then(() => {
      if (disposed) return;
      buildLeaders();
      fitLoader();
    });

    /* ---------- المراحل: كل حاجة مربوطة بالسكرول (scrub) ---------- */

    const writeLeader = (i: number) => {
      const st = chState[i];
      const { path, head, flow, start, len } = leaderEls[i];
      if (!path || !head || !flow || !start || !len) return;

      const drawP = easeInOut(clamp01((st.inV - 0.2) / 0.6));
      const exitP = st.outV > 0 ? easeIn(clamp01(st.outV * 1.25)) : 0;

      path.style.strokeDashoffset = String(exitP > 0 ? -len * exitP : len * (1 - drawP));
      path.style.opacity = drawP > 0.004 ? '1' : '0';
      start.style.opacity = drawP > 0.004 && exitP < 0.9 ? '1' : '0';
      head.style.opacity = exitP > 0.02 ? '0' : String(clamp01((drawP - 0.92) / 0.08));
      flow.style.visibility = drawP > 0.999 && exitP === 0 ? 'visible' : 'hidden';
    };

    // قوس العدّاد: الأساس من المرحلة + الباقي بيتعبّى لما المؤشر يقرّب ("شحن" النقطة)
    const writeArc = (i: number) => {
      const el = arcEls[i];
      if (!el) return;
      const base = CHAPTERS[i].pin.fill * easeOut(clamp01((chState[i].inV - 0.35) / 0.5));
      const val = base + (1 - base) * near[i];
      el.style.strokeDashoffset = (100 * (1 - val)).toFixed(2);
    };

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
        layer.dataset.on = String(visible);
        st.vis = visible;
      }
      if (!visible) {
        if (st.inV !== -1 || st.outV !== -1) {
          st.inV = -1;
          st.outV = -1;
          writeChapterLines(i);
          writeArc(i);
        }
        return;
      }

      const tin = Math.round(clamp01(t / 0.3) * 1000) / 1000;
      const tout = last ? 0 : Math.round(clamp01((t - 0.86) / 0.14) * 1000) / 1000;
      let dirty = false;

      if (tin !== st.inV) {
        st.inV = tin;

        const pFigure = easeOut(clamp01((tin - FIGURE_K * 0.06) * 2));
        counters[i].forEach(({ el, target }) => {
          const text = fmt(Math.round(target * pFigure));
          if (el.textContent !== text) el.textContent = text;
        });
        writeArc(i);
        dirty = true;
      }

      if (tout !== st.outV) {
        st.outV = tout;
        dirty = true;
      }

      if (dirty) {
        const veil = veils[i];
        // بنكتب قيمة المرحلة في --v، والـ CSS بيضربها في (1 - --end)
        // فالستارة تختفي تمامًا مع نهاية الهيرو وتتطابق مع لون السيكشن اللي بعده
        if (veil) veil.style.setProperty('--v', (easeOut(tin) * (1 - easeInOut(tout))).toFixed(3));
        writeLeader(i);
        writeChapterLines(i);
      }
    };

    /* ---------- البطارية: السكرول = نسبة الشحن ---------- */

    const updateBattery = (p: number) => {
      let active = -1;
      let total = 0;

      CHAPTERS.forEach((c, i) => {
        const from = c.start;
        const to = i < CHAPTERS.length - 1 ? CHAPTERS[i + 1].start : 1;
        const fill = clamp01((p - from) / (to - from));
        total += fill;
        const el = cellFillRef.current[i];
        if (el) el.style.transform = `scaleX(${fill})`;
        if (p >= from && p < to) active = i;
      });

      const pct = Math.round((total / CHAPTERS.length) * 100);
      if (pct !== lastPct) {
        lastPct = pct;
        if (pctRef.current) pctRef.current.textContent = String(pct);
      }

      if (active !== activeCell) {
        // دخول المرحلة يطلق نبضة ضوئية خفيفة عند نقطة المنتج.
        if (active >= 0 && activeCell !== -2) {
          const pin = pinPos[active];
          triggerWave(pin.x / Math.max(1, W), pin.y / Math.max(1, H), 0.5);
        }
        activeCell = active;
        cellRef.current.forEach((btn, i) => {
          if (btn) btn.dataset.active = String(i === active);
        });
      }

      if (chargeNameRef.current) {
        const name =
          active >= 0
            ? CHAPTERS[active].eyebrow
            : pct >= 100
              ? 'Fully charged'
              : pct > 0
                ? 'Charging'
                : 'Plugged in';
        if (chargeNameRef.current.textContent !== name) chargeNameRef.current.textContent = name;
      }
    };

    /* ---------- الماوس كل فريم ---------- */

    const updatePointer = () => {
      if (!fine) return;

      let strongest = 0;
      CHAPTERS.forEach((_, i) => {
        const pinEl = pinEls[i];
        if (!pinEl) return;

        let target = 0;
        if (chState[i].vis && glowTarget > 0) {
          const d = Math.hypot(cx - pinPos[i].x, cy - pinPos[i].y);
          const raw = clamp01(1 - (d - 36) / 150);
          target = raw * raw * (3 - 2 * raw);
          if (target > strongest) {
            strongest = target;
            arcX = pinPos[i].x;
            arcY = pinPos[i].y;
          }
        }

        const next = near[i] + (target - near[i]) * 0.14;
        if (Math.abs(next - near[i]) > 0.0005) {
          near[i] = next;
          pinEl.style.setProperty('--near', next.toFixed(3));
          writeArc(i);
        }
      });

      glowV += (glowTarget - glowV) * 0.08;
      arcStrength += (strongest - arcStrength) * 0.18;
    };

    const drawPointerFx = () => {
      if (!fx || !fctx) return;

      // المؤشر: بنكتب الـ style بس لو ظاهر أو لسه لازم يختفي
      if (cursorEl) {
        const shown = glowV > 0.004;
        if (shown || cursorShown) {
          cursorEl.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
          cursorEl.style.opacity = shown ? glowV.toFixed(2) : '0';
          cursorShown = shown;
        }
        const isNear = arcStrength > 0.32;
        if (isNear !== lastNear) {
          lastNear = isNear;
          cursorEl.dataset.near = String(isNear);
        }
      }

      const intensity = arcStrength * glowV;
      const hasArc = fine && intensity >= 0.08;
      const hasRipples = clickRipples.length > 0;

      // مفيش حاجة تترسم: ننضّف مرة واحدة بس وبعدين نسيب الكانفاس في حاله
      if (!hasArc && !hasRipples) {
        if (fxDrawn) {
          fctx.setTransform(fdpr, 0, 0, fdpr, 0, 0);
          fctx.clearRect(0, 0, W, H);
          fxDrawn = false;
        }
        return;
      }

      fxDrawn = true;
      fctx.setTransform(fdpr, 0, 0, fdpr, 0, 0);
      fctx.clearRect(0, 0, W, H);

      const now = performance.now();
      for (let i = clickRipples.length - 1; i >= 0; i -= 1) {
        const ripple = clickRipples[i];
        const age = (now - ripple.startedAt) / 520;
        if (age >= 1) {
          clickRipples.splice(i, 1);
          continue;
        }

        const fade = Math.pow(1 - age, 1.5);
        const expansion = 1 - Math.pow(1 - age, 2);
        const radius = 6 + expansion * 30;
        fctx.globalCompositeOperation = 'lighter';
        fctx.beginPath();
        fctx.arc(ripple.x, ripple.y, radius, 0, Math.PI * 2);
        fctx.strokeStyle = `rgba(56, 207, 232, ${(fade * 0.4).toFixed(3)})`;
        fctx.lineWidth = 1 + fade * 0.8;
        fctx.shadowColor = 'rgba(56, 207, 232, 0.6)';
        fctx.shadowBlur = 6 * fade;
        fctx.stroke();
      }
      fctx.shadowBlur = 0;
      fctx.globalCompositeOperation = 'source-over';

      if (!hasArc) return;

      const dx = arcX - cx;
      const dy = arcY - cy;
      const length = Math.hypot(dx, dy);
      if (length < 1) return;

      const nx = -dy / length;
      const ny = dx / length;
      const segments = 12;
      const points = Array.from({ length: segments + 1 }, (_, i) => {
        const t = i / segments;
        const envelope = Math.sin(t * Math.PI);
        const flicker = Math.sin(elapsed * 19 + i * 2.45);
        const offset = flicker * envelope * (3 + speedN * 7) * intensity;
        return {
          x: cx + dx * t + nx * offset,
          y: cy + dy * t + ny * offset,
        };
      });

      const strokeArc = () => {
        fctx.beginPath();
        fctx.moveTo(points[0].x, points[0].y);
        points.slice(1).forEach(({ x, y }) => fctx.lineTo(x, y));
        fctx.stroke();
      };

      fctx.globalCompositeOperation = 'lighter';
      fctx.lineCap = 'round';
      fctx.lineJoin = 'round';
      fctx.shadowColor = 'rgba(56, 207, 232, 0.8)';
      fctx.shadowBlur = 12 * intensity;
      fctx.strokeStyle = `rgba(56, 207, 232, ${(0.2 + intensity * 0.38).toFixed(3)})`;
      fctx.lineWidth = 2.8 * intensity;
      strokeArc();

      fctx.shadowBlur = 4 * intensity;
      fctx.strokeStyle = `rgba(230, 252, 255, ${(0.32 + intensity * 0.6).toFixed(3)})`;
      fctx.lineWidth = 0.8 + intensity * 0.8;
      strokeArc();

      if (intensity > 0.42) {
        const branch = points[Math.floor(segments * 0.62)];
        const branchSize = 10 * intensity;
        fctx.shadowBlur = 3;
        fctx.strokeStyle = `rgba(160, 240, 250, ${(intensity * 0.5).toFixed(3)})`;
        fctx.lineWidth = 0.7;
        fctx.beginPath();
        fctx.moveTo(branch.x, branch.y);
        fctx.lineTo(branch.x + nx * branchSize, branch.y + ny * branchSize);
        fctx.stroke();
      }

      fctx.shadowBlur = 0;
      fctx.globalCompositeOperation = 'source-over';
    };

    /* ---------- الافتتاحية: بتتحدّث بس وقت ما يكون فيه تغيير ---------- */

    const updateIntro = (p: number) => {
      if (!introEl) return;
      const f = clamp01(p / 0.06);
      let sum = 0;
      for (let i = 0; i < introIn.length; i += 1) sum += introIn[i].v;
      if (f === lastIntroF && sum === lastIntroSum) return;
      lastIntroF = f;
      lastIntroSum = sum;

      if (introVeil) {
        introVeil.style.opacity = ((sum / Math.max(1, introIn.length)) * (1 - f)).toFixed(3);
      }

      const allIn = introIn.every(({ v: iv }) => iv >= 1);
      const onStr = String(allIn);
      if (introEl.dataset.on !== onStr) introEl.dataset.on = onStr;

      if (f >= 1 && allIn) {
        if (introEl.style.visibility !== 'hidden') introEl.style.visibility = 'hidden';
        // آخر كتابة قبل الإخفاء عشان لو رجع السكرول لفوق يبقى الوضع سليم
      } else if (introEl.style.visibility !== 'visible') {
        introEl.style.visibility = 'visible';
      }

      introSplits.forEach((split, i) => {
        const enterY = 120 * (1 - introIn[i].v);
        const exitY = -120 * easeInOut(f);
        const y = reduceMotion ? 0 : introIn[i].v < 1 ? enterY : exitY;
        split.lines.forEach((line) => setLineY(line, y));
      });
    };

    /* ---------- اللوب الرئيسي: الفريم = السكرول مباشرة ---------- */

    let prevTickX = -9999;
    let prevTickY = -9999;

    const tick = (_time: number, deltaTime: number) => {
      const dt = Math.min(deltaTime / 1000, 0.05) || 0.016;
      elapsed += dt;

      const p = progress;
      const index = clampIndex(Math.round(p * (FRAME_COUNT - 1)));

      if (index !== lastIndex) {
        direction = index > lastIndex ? 1 : -1;
        lastIndex = index;
        pump();
      }

      // سرعة السكرول (بإشارة) + دفعة الإطلاق
      const rawV = clampR(lenis.velocity / 35, -3, 3);
      vel += (rawV - vel) * 0.1;
      const v = reduceMotion ? 0 : vel + launch.v;
      const speed = Math.min(Math.abs(v), 3);

      // المراحل والبطارية: مفيش داعي نلمسها لو السكرول ثابت
      if (p !== lastP) {
        lastP = p;
        for (let i = 0; i < CHAPTERS.length; i += 1) writeChapter(i, p);
        updateBattery(p);
      }

      // سرعة المؤشر لتغذية شدة الأثر الضوئي.
      if (fine && glowTarget > 0) {
        const sp =
          prevTickX > -5000
            ? Math.min(1, Math.hypot(mx - prevTickX, my - prevTickY) / Math.max(dt, 0.001) / 2200)
            : 0;
        speedN += (sp - speedN) * (sp > speedN ? 0.2 : 0.035);
        prevTickX = mx;
        prevTickY = my;
      } else {
        speedN += (0 - speedN) * 0.12;
        prevTickX = -9999;
      }

      // تنعيم موضع المؤشر وإخفاء أثره تدريجيًا عند مغادرة القسم.
      if (fine && glowTarget > 0) {
        cx += (mx - cx) * 0.18;
        cy += (my - cy) * 0.18;
      }

      updatePointer();

      let anyWave = false;
      for (let i = 0; i < waves.length; i += 1) {
        const w = waves[i];
        if (w.t >= 0) {
          w.t += dt / 1.2;
          if (w.t > 1) {
            w.t = -1;
            renderDirty = true; // آخر فريم نظيف بعد انتهاء الموجة
          }
        }
        if (w.t >= 0) anyWave = true;
        const b = i * 4;
        P.waves[b] = w.x;
        P.waves[b + 1] = w.y;
        P.waves[b + 2] = w.t;
        P.waves[b + 3] = w.amp;
      }

      // حركة بسيطة مع سرعة السكرول؛ أثر المؤشر نفسه يرسمه الشيدر.
      const geo = speed * 0.02;
      P.zoom = geo < 0.0005 ? 1 : 1 + geo;
      P.shiftX = 0;
      P.shiftY = 0;

      // نرسم الفريم بس لو فعلاً فيه حاجة اتغيّرت
      const needsRender =
        renderDirty ||
        anyWave ||
        index !== lastWanted ||
        Math.abs(P.zoom - lastZoom) > 0.0002 ||
        (renderedFrame !== index && bitmapVersion !== lastRenderedVersion);

      if (needsRender && renderFrame(index)) {
        renderDirty = false;
        lastWanted = index;
        lastZoom = P.zoom;
        lastRenderedVersion = bitmapVersion;
      }

      drawPointerFx();
      updateIntro(p);

      if (hintRef.current) {
        const o = Math.min(hintIn.v, clamp01(1 - p * 25));
        if (Math.abs(o - lastHint) > 0.004) {
          lastHint = o;
          hintRef.current.style.opacity = o.toFixed(3);
        }
      }

      // دمج آخر السيكشن مع السيكشن اللي بعده: التدريج يظهر تدريجيًا مع آخر 22% من السكرول.
      // نفس القيمة بتتكتب في --end على السيكشن، والـ CSS بيستخدمها عشان يخفي الستارات
      // الداكنة (veil + ظل البطارية) فمفيش حاجة أغمق من #0b1317 تفضل ظاهرة في الآخر.
      if (fadeEl) {
        const f = easeInOut(clamp01((p - 0.78) / 0.22));
        if (Math.abs(f - lastFade) > 0.002) {
          lastFade = f;
          fadeEl.style.opacity = f.toFixed(3);
          section.style.setProperty('--end', f.toFixed(3));
        }
      }
    };

    /* ---------- السكرول ---------- */

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: () => `+=${window.innerHeight * SCROLL_SCREENS}`,
      pin: true,
      anticipatePin: 1,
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
    gsap.ticker.add(loaderTick);

    return () => {
      disposed = true;
      window.clearTimeout(fallback);
      if (roRaf) cancelAnimationFrame(roRaf);
      resizeObserver.disconnect();
      section.removeEventListener('pointerdown', onPress);
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerleave', onLeave);
      delete section.dataset.fx;
      section.style.removeProperty('--end');
      gsap.ticker.remove(tick);
      gsap.ticker.remove(loaderTick);
      gsap.ticker.remove(lenisRaf);
      gsap.killTweensOf([stage, finishing, launch, hintIn, introIn]);
      lenis.destroy();
      trigger.kill();
      revealTl?.kill();
      goToRef.current = null;
      introSplits.forEach((split) => split.revert());
      chapterSplits.flat().forEach((split) => split.revert());
      renderer.dispose();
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
        <canvas ref={fxRef} className={styles.fx} aria-hidden="true" />
      </div>

      {/* تدريج دمج آخر الهيرو مع السيكشن التالي (تحت النصوص والبطارية) */}
      <div ref={fadeRef} className={styles.bottomFade} aria-hidden="true" style={{ opacity: 0 }} />

      <div ref={cursorRef} className={styles.cursor} aria-hidden="true">
        <svg viewBox="0 0 18 18">
          <path d="M6 2H2v4 M12 2h4v4 M16 12v4h-4 M6 16H2v-4" />
          <circle cx="9" cy="9" r="1.5" />
        </svg>
      </div>

      {/* الافتتاحية: كل سطر يظهر من أسفل ويخرج للأعلى */}
      <div ref={introRef} className={styles.intro}>
        <div data-veil className={styles.introVeil} aria-hidden="true" />
        <span className={styles.introEyebrow} data-ix>
          Anker Prime 165W Power Bank
          <span className={styles.introDot} aria-hidden="true" />
        </span>
        <h1 className={styles.introTitle}>
          <span className={styles.introLine} data-ix>
            Power without
          </span>
          <span className={styles.introLine} data-ix>
            limits.
          </span>
        </h1>
        <p className={styles.introText} data-ix>
          Scroll to see what 165W of portable power really means.
        </p>
        <div className={styles.introChips}>
          {INTRO_CHIPS.map((chip) => (
            <div key={chip.label}>
              <span className={styles.chipValue} data-ix>
                {chip.value}
              </span>
              <span className={styles.chipLabel} data-ix>
                {chip.label}
              </span>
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
              key={chapter.eyebrow}
              ref={(el) => {
                layersRef.current[i] = el;
              }}
              className={`${styles.layer} ${isRight ? styles.layerRight : styles.layerLeft}`}
            >
              <div
                data-veil
                className={`${styles.veil} ${isRight ? styles.veilRight : styles.veilLeft}`}
                aria-hidden="true"
              />

              <svg className={styles.leader} data-leader aria-hidden="true">
                <path data-lpath className={styles.leaderPath} />
                <path data-lflow className={styles.leaderFlow} />
                <path data-lhead className={styles.leaderHead} />
                <circle data-lstart className={styles.leaderStart} />
              </svg>

              <div
                data-pin
                className={`${styles.pin} ${isRight ? styles.pinRight : styles.pinLeft}`}
                style={
                  {
                    left: `${chapter.pin.x}%`,
                    top: `${chapter.pin.y}%`,
                  } as CSSProperties
                }
                aria-hidden="true"
              >
                <svg className={styles.gauge} viewBox="-40 -40 80 80">
                  <circle className={styles.gTicks} r="34" />
                  <circle className={styles.gTrack} r="26" />
                  <circle data-garc className={styles.gArc} r="26" pathLength={100} />
                  <circle className={styles.gPing} r="26" />
                  <circle className={styles.gDot} r="3" />
                </svg>
                <div className={styles.tag}>
                  <span className={styles.tagName} data-reveal-lines>
                    {chapter.pin.label}
                  </span>
                  <span className={styles.tagMore} data-reveal-lines>
                    {chapter.pin.detail}
                  </span>
                </div>
              </div>

              <div
                ref={(el) => {
                  shiftsRef.current[i] = el;
                }}
                className={styles.shift}
              >
                <div className={styles.content}>
                  <div className={`${styles.label} ${isRight ? styles.labelRight : ''}`}>
                    <span className={styles.labelNode} aria-hidden="true" />
                    <span data-reveal-lines>{chapter.eyebrow}</span>
                    <span className={styles.labelRule} aria-hidden="true" />
                  </div>

                  <div className={styles.mask}>
                    <div className={styles.figure} data-reveal-item>
                      <b data-count={chapter.figure.value}>{fmt(chapter.figure.value)}</b>
                      <small>{chapter.figure.unit}</small>
                    </div>
                  </div>

                  <p className={styles.figLabel} data-reveal-lines>
                    {chapter.figure.label}
                  </p>

                  <h2 className={styles.headline} data-reveal-lines>
                    {chapter.headline}
                  </h2>

                  <p className={styles.text} data-reveal-lines>
                    {chapter.text}
                  </p>

                  <dl className={styles.specs}>
                    {chapter.specs.map((spec) => (
                      <div key={spec.label} className={styles.spec}>
                        <dt data-reveal-lines>{spec.label}</dt>
                        <dd data-reveal-lines>{spec.value}</dd>
                      </div>
                    ))}
                  </dl>

                  {chapter.cta && (
                    <div className={styles.ctaWrap}>
                      <a href="#collection" className={styles.cta}>
                        <span data-reveal-lines>{chapter.cta}</span>
                        <ArrowIcon size={16} />
                      </a>
                    </div>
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

      {/* الشحن: البطارية بدل شريط التقدّم. السكرول = نسبة الشحن، وكل خلية = مرحلة */}
      <nav ref={batteryRef} className={styles.battery} aria-label="Chapters">
        <div className={styles.charge} aria-hidden="true">
          <BoltIcon size={16} />
          <span className={styles.pct}>
            <span ref={pctRef}>0</span>
            <i>%</i>
          </span>
        </div>

        <div className={styles.cells}>
          {CHAPTERS.map((chapter, i) => (
            <button
              key={chapter.eyebrow}
              type="button"
              ref={(el) => {
                cellRef.current[i] = el;
              }}
              className={styles.cell}
              data-active="false"
              aria-label={chapter.eyebrow}
              onClick={() => goToRef.current?.(i)}
            >
              <span className={styles.cellBody}>
                <span
                  ref={(el) => {
                    cellFillRef.current[i] = el;
                  }}
                  className={styles.cellFill}
                />
              </span>
              <span className={styles.cellTip}>{chapter.eyebrow}</span>
            </button>
          ))}
        </div>

        <span ref={chargeNameRef} className={styles.chargeName}>
          Plugged in
        </span>
      </nav>

      {/* اللودر: شحن الباور بانك ثم فتح الشاشة نصفين */}
      <div ref={loaderRef} className={styles.loader} aria-hidden="true">
        <div ref={panelTopRef} className={`${styles.panel} ${styles.panelTop}`} />
        <div ref={panelBottomRef} className={`${styles.panel} ${styles.panelBottom}`} />
        <canvas ref={loaderCanvasRef} className={styles.loaderCanvas} />

        <div ref={loaderCoreRef} className={styles.loaderCore}>
          <svg ref={loaderRingRef} className={styles.loaderRing} viewBox="-120 -120 240 240">
            <circle className={styles.lrTicks} r="108" />
            <circle className={styles.lrTrack} r="92" />
            <circle ref={loaderArcRef} className={styles.lrArc} r="92" pathLength={100} />
            <circle className={styles.lrInner} r="76" />

            {/* الباور بانك: منفذ + جسم + 4 خلايا بتتعبّى من تحت لفوق */}
            <rect className={styles.lbPort} x="-9" y="-60" width="18" height="7" rx="2.5" />
            <rect className={styles.lbBody} x="-30" y="-54" width="60" height="108" rx="14" />
            {[0, 1, 2, 3].map((j) => (
              <g key={j}>
                <rect className={styles.lbCellBase} x="-22" y={22 - j * 20} width="44" height="16" rx="4" />
                <rect
                  ref={(el) => {
                    loaderCellRef.current[j] = el;
                  }}
                  className={styles.lbCellFill}
                  x="-22"
                  y={22 - j * 20}
                  width="44"
                  height="16"
                  rx="4"
                />
              </g>
            ))}
          </svg>

          <div className={styles.loaderNum}>
            <span ref={loaderNumRef}>00</span>
            <i>%</i>
          </div>

          <div className={styles.loaderBrand}>
            {BRAND.split('').map((ch, i) => (
              <span
                key={`${ch}-${i}`}
                ref={(el) => {
                  loaderLetterRef.current[i] = el;
                }}
                className={styles.loaderLetter}
                data-on="false"
              >
                {ch}
              </span>
            ))}
          </div>

          <span ref={loaderStatusRef} className={styles.loaderStatus}>
            Initializing
          </span>
        </div>

        <div ref={seamRef} className={styles.loaderSeam} />
        <div ref={flashRef} className={styles.loaderFlash} />
      </div>
    </section>
  );
}