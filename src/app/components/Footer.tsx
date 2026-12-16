'use client';

import { useEffect, useRef, useState } from 'react';
import { Instrument_Sans, Unbounded } from 'next/font/google';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import styles from '../styles/Footer.module.css';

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

gsap.registerPlugin(ScrollTrigger);

type Status = 'idle' | 'loading' | 'success';

const COLUMNS = [
  {
    title: 'Shop',
    links: ['Power Banks', 'Chargers', 'Cables', 'Accessories'],
  },
  {
    title: 'Support',
    links: ['Tech Support', '18-Month Warranty', 'Returns', 'Free Shipping Over $99'],
  },
  {
    title: 'Follow',
    links: ['Instagram', 'Facebook', 'Twitter', 'LinkedIn'],
    external: true,
  },
];

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const cableRef = useRef<HTMLDivElement>(null);
  const portRef = useRef<HTMLButtonElement>(null);

  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    const ctx = gsap.context(() => {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Headline lines slide up out of a mask
      gsap.from(`.${styles.lineInner}`, {
        yPercent: 110,
        duration: 1,
        stagger: 0.12,
        ease: 'power4.out',
        scrollTrigger: { trigger: footer, start: 'top 75%', once: true },
      });

      gsap.from(`.${styles.fade}`, {
        opacity: 0,
        y: 20,
        duration: 0.8,
        stagger: 0.06,
        ease: 'power3.out',
        scrollTrigger: { trigger: footer, start: 'top 60%', once: true },
      });

      // The cable plugs into the port as you scroll
      if (reduceMotion) {
        gsap.set(cableRef.current, { width: '100%' });
        if (portRef.current) portRef.current.dataset.live = 'true';
        return;
      }

      gsap.fromTo(
        cableRef.current,
        { width: '0%' },
        {
          width: '100%',
          ease: 'none',
          scrollTrigger: {
            trigger: formRef.current,
            start: 'top 95%',
            end: 'top 55%',
            scrub: 0.5,
            onUpdate: (self) => {
              if (portRef.current) {
                portRef.current.dataset.live = self.progress > 0.99 ? 'true' : 'false';
              }
            },
          },
        }
      );
    }, footerRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'loading') return;
    setStatus('loading');

    // TODO: replace with your real newsletter API call
    setTimeout(() => {
      console.log('Newsletter submitted:', email);
      setStatus('success');
      setEmail('');
    }, 900);
  };

  const label =
    status === 'loading' ? 'Connecting…' : status === 'success' ? 'Connected' : 'Plug in';

  return (
    <footer ref={footerRef} className={`${fontDisplay.variable} ${fontSans.variable} ${styles.footer}`}>
      <div className={styles.inner}>
        {/* Statement + newsletter */}
        <div className={styles.top}>
          <h2 className={styles.headline}>
            <span className={styles.line}>
              <span className={styles.lineInner}>Stay</span>
            </span>
            <span className={styles.line}>
              <span className={styles.lineInner}>plugged in.</span>
            </span>
          </h2>
          <p className={`${styles.lead} ${styles.fade}`}>
            Join our newsletter and grab your welcome reward.
          </p>
        </div>

        <form
          ref={formRef}
          className={`${styles.form} ${styles.fade}`}
          onSubmit={handleSubmit}
        >
          <div className={styles.field}>
            {status === 'success' ? (
              <p className={styles.thanks}>Your reward is on its way.</p>
            ) : (
              <input
                type="email"
                placeholder="you@email.com"
                aria-label="Email address"
                className={styles.input}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            )}
            <div className={styles.track}>
              <div ref={cableRef} className={styles.cable}>
                <span className={styles.plug} />
              </div>
            </div>
          </div>

          <button
            ref={portRef}
            type="submit"
            className={styles.port}
            data-live="false"
            disabled={status !== 'idle'}
          >
            <span className={styles.slot} />
            <span>{label}</span>
            <span className={styles.led} />
          </button>
        </form>

        {/* Links */}
        <div className={styles.links}>
          <div className={`${styles.brand} ${styles.fade}`}>
            <h3 className={styles.logo}>⚡ Anker</h3>
            <p>Premium charging technology engineered for performance and reliability.</p>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title} className={`${styles.column} ${styles.fade}`}>
              <h4>{col.title}</h4>
              <ul>
                {col.links.map((link) => (
                  <li key={link}>
                    <a href="#">
                      {link}
                      {col.external && <span aria-hidden="true"> ↗</span>}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className={styles.bottom}>
          <p>© 2024 Anker Innovations. All rights reserved</p>
          <button
            type="button"
            className={styles.topBtn}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}