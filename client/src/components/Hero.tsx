'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useI18n } from '@/i18n/context';

const BRANDS = ['Volvo', 'Hyundai', 'Doosan'] as const;
const MODEL_DIRS = [1, -1, 1]; // Hyundai comes from left

const TIRE: Record<number, [number, number][]> = {
  0: [[45, 97], [70, 97], [92, 97]],
};

function letters(text: string, lineIdx: number) {
  return text.split('').map((c, i) => (
    <span key={i} className="ch" style={{ '--c': i, '--l': lineIdx } as React.CSSProperties}>
      {c === ' ' ? ' ' : c}
    </span>
  ));
}

export default function Hero() {
  const { t, hero } = useI18n();
  const [mdl, setMdl] = useState(0);
  const [oldMdl, setOldMdl] = useState<number | null>(null);
  const [driving, setDriving] = useState(true);
  const [rolling, setRolling] = useState(false);
  const [giantKey, setGiantKey] = useState(0);
  const [activeHs, setActiveHs] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const giantRef = useRef<HTMLHeadingElement>(null);
  const modelsRef = useRef<HTMLDivElement>(null);
  const hxRef = useRef<HTMLElement>(null);
  const sparksRef = useRef<HTMLDivElement>(null);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const mdlRef = useRef(0);
  const drivingRef = useRef(false);
  const pausedRef = useRef(false);
  const reduceRef = useRef(false);

  useEffect(() => {
    reduceRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  useEffect(() => { mdlRef.current = mdl; }, [mdl]);

  const spawnDust = useCallback(() => {
    if (reduceRef.current) return;
    const sp = sparksRef.current;
    if (!sp) return;
    sp.innerHTML = '';
    setTimeout(() => {
      for (let k = 0; k < 14; k++) {
        const d = document.createElement('i');
        d.className = 'dust';
        const left = Math.random() < 0.5;
        d.style.left = (left ? 20 + Math.random() * 25 : 55 + Math.random() * 25) + '%';
        d.style.setProperty('--dx', ((left ? -1 : 1) * (40 + Math.random() * 120)) + 'px');
        d.style.setProperty('--dy', (-10 - Math.random() * 50) + 'px');
        d.style.setProperty('--sc', (2 + Math.random() * 3).toFixed(2));
        d.style.animationDelay = (Math.random() * 0.15) + 's';
        sp.appendChild(d);
      }
    }, 1250);
  }, []);

  const setDrivingState = useCallback((ms: number) => {
    drivingRef.current = true;
    setDriving(true);
    const timer = setTimeout(() => {
      drivingRef.current = false;
      setDriving(false);
    }, ms);
    if (!reduceRef.current) {
      setTimeout(() => {
        tireDust(3);
      }, 1150);
    }
    return () => clearTimeout(timer);
  }, []);

  function tireDust(strength: number) {
    const stage = stageRef.current;
    if (!stage) return;
    const vis = stage.querySelector('.vis') as HTMLElement;
    if (!vis) return;
    (TIRE[0] || []).forEach(([px, py]) => {
      for (let k = 0; k < strength; k++) {
        const d = document.createElement('i');
        d.className = 'smoke tire';
        d.style.left = (px + (Math.random() * 4 - 2)) + '%';
        d.style.top = py + '%';
        d.style.setProperty('--sx', (60 + Math.random() * 150) + 'px');
        d.style.setProperty('--sy', (-8 - Math.random() * 45) + 'px');
        d.style.setProperty('--sc', (3 + Math.random() * 3.5).toFixed(2));
        d.style.setProperty('--t', (1.2 + Math.random() * 0.8).toFixed(2) + 's');
        vis.appendChild(d);
        setTimeout(() => d.remove(), 2200);
      }
    });
  }

  const pickModel = useCallback((n: number, auto?: boolean) => {
    if (n === mdlRef.current) return;
    const old = mdlRef.current;
    setOldMdl(old);
    setTimeout(() => setOldMdl(om => om === old ? null : om), 1050);
    mdlRef.current = n;
    setMdl(n);
    setGiantKey(k => k + 1);
    setActiveHs(null);

    if (!reduceRef.current) {
      setRolling(true);
      let k = 0;
      const iv = setInterval(() => {
        tireDust(1);
        if (++k > 8) {
          clearInterval(iv);
          setRolling(false);
          tireDust(3);
        }
      }, 140);
    }
    if (!auto) play();
  }, []);

  function play() {
    if (timerRef.current) clearInterval(timerRef.current);
    if (reduceRef.current) return;
    timerRef.current = setInterval(() => {
      if (pausedRef.current) return;
      pickModel((mdlRef.current + 1) % 3, true);
    }, 3000);
  }

  // Start timer on mount
  useEffect(() => {
    setDrivingState(1500);
    spawnDust();
    play();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Giant headline fitting
  useEffect(() => {
    function fitGiant() {
      const g = giantRef.current;
      if (!g) return;
      if (window.innerWidth < 901) {
        g.style.removeProperty('--gfs');
        return;
      }
      const gLeft = g.getBoundingClientRect().left;
      const avail = window.innerWidth - gLeft - 80;
      g.style.setProperty('--gfs', '200px');
      const gl1 = g.querySelector('.g1') as HTMLElement;
      const gl2 = g.querySelector('.g2') as HTMLElement;
      const w = Math.max(gl1?.scrollWidth || 1, gl2?.scrollWidth || 1) || 1;
      const size = Math.max(70, Math.min(140, 200 * avail / w * 0.78, (window.innerHeight - 200) * 0.3));
      g.style.setProperty('--gfs', size.toFixed(1) + 'px');
    }
    fitGiant();
    window.addEventListener('resize', fitGiant);
    if (document.fonts?.ready) document.fonts.ready.then(fitGiant);
    return () => window.removeEventListener('resize', fitGiant);
  }, [giantKey, hero]);

  // Scroll exit parallax (desktop only)
  useEffect(() => {
    if (reduceRef.current) return;
    const hx = hxRef.current;
    const st = stageRef.current;
    const gi = giantRef.current;
    if (!hx || !st || !gi) return;

    const wide = window.matchMedia('(min-width:901px)');
    const fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    let pmx = 0, pmy = 0, heroP = 0;

    function apply() {
      if (!st || !gi) return;
      const p = heroP;
      const e = p * p * (3 - 2 * p);
      const fade = Math.max(0, 1 - Math.max(0, (p - 0.45) / 0.5));
      st.style.transform = `translate(${pmx * 22 + e * 120}px,${pmy * 12 - e * window.innerHeight * 0.75}px) rotate(${-e * 9}deg) scale(${1 - e * 0.32})`;
      st.style.opacity = String(fade);
      gi.style.transform = `translate(${-pmx * 26 - e * 60}px,${-pmy * 14 + e * 140}px)`;
      gi.style.opacity = String(Math.max(0, 1 - p * 1.3));
    }

    let heroTick = false;
    function onScroll() {
      if (heroTick) return;
      heroTick = true;
      requestAnimationFrame(() => {
        heroTick = false;
        const h = hx!.offsetHeight || 1;
        heroP = wide.matches ? Math.min(1, Math.max(0, window.scrollY / (h * 0.8))) : 0;
        apply();
      });
    }

    function onPointerMove(e: PointerEvent) {
      const r = hx!.getBoundingClientRect();
      pmx = (e.clientX - r.left) / r.width - 0.5;
      pmy = (e.clientY - r.top) / r.height - 0.5;
      apply();
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    if (fine) hx.addEventListener('pointermove', onPointerMove as EventListener);

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (fine) hx.removeEventListener('pointermove', onPointerMove as EventListener);
      if (st) { st.style.transform = ''; st.style.opacity = ''; }
      if (gi) { gi.style.transform = ''; gi.style.opacity = ''; }
    };
  }, []);

  const slideData = hero;
  const gLines = slideData[0]?.g || ['', ''];
  const hotspots = slideData[0]?.h || [];

  const stageClasses = [
    'stage',
    driving ? 'driving' : '',
    rolling ? 'roll' : '',
  ].filter(Boolean).join(' ');

  return (
    <section className="hx on-ex" id="hx" ref={hxRef}>
      <div className="wrap hx-in">
        {/* Giant headline */}
        <h1 className="giant swap" id="giant" ref={giantRef} aria-live="polite" key={`g-${giantKey}`}>
          <span className="g g1" id="gl1">{letters(gLines[0], 0)}</span>
          <span className="g g2" id="gl2">{letters(gLines[1], 1)}</span>
        </h1>

        {/* Model picker */}
        <div className="routes" id="routes" ref={modelsRef}>
          <div className="models" id="models">
            <span className="mtitle">{t('mdl')}</span>
            <div className="mlist" role="group" aria-label={t('mdl')}>
              {BRANDS.map((brand, i) => (
                <button
                  key={i}
                  type="button"
                  className="mbtn"
                  aria-pressed={i === mdl}
                  onClick={() => pickModel(i)}
                >
                  <img src={`/img/th-${brand.toLowerCase()}.webp`} alt="" width={140} height={93} />
                  <span>
                    <b>{brand}</b>
                    <small>{t('mExc')}</small>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Stage — excavators only */}
        <div
          className={stageClasses}
          id="stage"
          ref={stageRef}
          onMouseEnter={() => { pausedRef.current = true; }}
          onMouseLeave={() => { pausedRef.current = false; }}
        >
          <span className="road" aria-hidden="true" />
          <div className="sparks" ref={sparksRef} aria-hidden="true" />

          <div
            className={`slide on${mdl !== 0 ? ' alt' : ''}`}
            style={{ '--dir': 1 } as React.CSSProperties}
          >
            <div className="vis vis-ex">
              <span className="shadow" aria-hidden="true" />
              {BRANDS.map((brand, i) => (
                <img
                  key={brand}
                  className={`exm${i === mdl ? ' on' : ''}${i === mdl && oldMdl === null ? ' still' : ''}${i === oldMdl ? ' out' : ''}`}
                  style={{ '--md': MODEL_DIRS[i] } as React.CSSProperties}
                  src={`/img/ex-${brand.toLowerCase()}.webp`}
                  alt={`${brand} excavator`}
                  width={826}
                  height={548}
                  loading={i === 0 ? undefined : 'lazy'}
                />
              ))}
              <span className="mbadge" id="mbadge" aria-live="polite">
                <b>{BRANDS[mdl].toUpperCase()}</b>
              </span>
              {mdl === 0 && hotspots.map(([x, y, title, text], j) => (
                <HotspotPair key={`hs0-${j}`} x={x} y={y} title={title} text={text} j={j}
                  slideIdx={0} active={activeHs === `0-${j}`}
                  onToggle={(id) => setActiveHs(activeHs === id ? null : id)} />
              ))}
            </div>
          </div>
        </div>

        {/* Hero copy */}
        <div className="hx-copy swap">
          <p className="thin">
            <span>{t('b1')}</span>
            <span>{t('b2')}</span>
            <span>{t('b3')}</span>
          </p>
          <p className="hx-lead" dangerouslySetInnerHTML={{ __html: t('hLead') }} />
          <div className="hx-cta">
            <a className="btn btn-navy" href="#fleet">
              <span>{t('hBtn3')}</span>
              <span className="dot" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M7 17L17 7M8 7h9v9" />
                </svg>
              </span>
            </a>
            <a className="txtlink" href="#companies">{t('hBtn')}</a>
          </div>
        </div>
      </div>
    </section>
  );
}

function HotspotPair({
  x, y, title, text, j, slideIdx, active, onToggle,
}: {
  x: number; y: number; title: string; text: string; j: number;
  slideIdx: number; active: boolean;
  onToggle: (id: string) => void;
}) {
  const id = `${slideIdx}-${j}`;
  const tipId = `tip${slideIdx}_${j}`;
  const isLeft = x > 60;

  return (
    <>
      <button
        type="button"
        className={`hs${active ? ' on' : ''}`}
        style={{ left: x + '%', top: y + '%', '--j': j } as React.CSSProperties}
        aria-describedby={tipId}
        onMouseEnter={() => onToggle(id)}
        onFocus={() => onToggle(id)}
        onClick={() => onToggle(id)}
        onMouseLeave={() => onToggle(id)}
        onBlur={() => onToggle(id)}
      >
        <span>{j + 1}</span>
      </button>
      <div
        className={`tip${isLeft ? ' tip-l' : ''}${active ? ' show' : ''}`}
        id={tipId}
        role="tooltip"
        style={{ left: x + '%', top: y + '%' }}
      >
        <b>{title}</b>
        <span>{text}</span>
      </div>
    </>
  );
}
