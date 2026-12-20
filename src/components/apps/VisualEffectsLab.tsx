import React, { useEffect, useId, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { translations, LanguageMode } from '../../data/translations';
import { POSE_SPRING, SLOW_IN_OUT_EASE } from '../../lib/motionPrinciples';

interface VisualEffectsLabProps {
  lang: LanguageMode;
  active: boolean;
}

const EffectCardShell: React.FC<{
  num: string;
  title: string;
  hint: string;
  children: React.ReactNode;
}> = ({ num, title, hint, children }) => (
  <div className="flex flex-col justify-between border border-[var(--border)] bg-[var(--surface-card)] p-3.5 text-[var(--ink)]">
    <div className="mb-2.5 flex items-start justify-between gap-2">
      <div>
        <div className="flex items-center gap-2">
          <span className="rounded-[2px] border border-[var(--border)] bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold text-[var(--ink)]">
            {num}
          </span>
          <h4 className="text-xs font-bold tracking-tight text-[var(--ink)]">{title}</h4>
        </div>
        <p className="mt-1 font-mono-tech text-[10px] text-[var(--mute)]">{hint}</p>
      </div>
    </div>
    {children}
  </div>
);

/**
 * Reactive dark/light mode check so canvas 2D effects stay visible across theme toggles.
 */
function useDocIsDark(): boolean {
  const [isDark, setIsDark] = useState(
    () => typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark'
  );
  useEffect(() => {
    const el = document.documentElement;
    const sync = () => setIsDark(el.dataset.theme === 'dark');
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(el, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);
  return isDark;
}

/**
 * Shared IntersectionObserver visibility hook so mini-canvases pause
 * their RAF loops when scrolled out of sight or when UI Lab closes.
 */
function useCanvasVisibility(
  ref: React.RefObject<HTMLCanvasElement | null>,
  tabActive: boolean
): boolean {
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref]);

  return tabActive && inView;
}

// ----------------------------------------------------------------------------
// 01. Liquid Distortion (SVG feTurbulence + feDisplacementMap)
// ----------------------------------------------------------------------------
const LiquidDistortionDemo: React.FC = () => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const rawId = useId().replace(/:/g, '');
  const filterId = `liquid-filter-${rawId}`;
  const turbRef = useRef<SVGFETurbulenceElement | null>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement | null>(null);
  const rafRef = useRef<number>(0);
  const pendingRef = useRef<{ scale: number; freq: string }>({ scale: 0, freq: '0.022 0.036' });
  const toggledRef = useRef<boolean>(false);

  const flushFilterAttrs = () => {
    rafRef.current = 0;
    const { scale, freq } = pendingRef.current;
    turbRef.current?.setAttribute('baseFrequency', freq);
    dispRef.current?.setAttribute('scale', String(prefersReducedMotion ? 0 : scale));
  };

  const scheduleAttrs = (scale: number, freq?: string) => {
    pendingRef.current.scale = scale;
    if (freq) pendingRef.current.freq = freq;
    if (rafRef.current !== 0) return;
    rafRef.current = window.requestAnimationFrame(flushFilterAttrs);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== 0) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div
      onPointerMove={(e) => {
        if (prefersReducedMotion) return;
        const r = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - r.left) / Math.max(1, r.width);
        const ny = (e.clientY - r.top) / Math.max(1, r.height);
        toggledRef.current = true;
        scheduleAttrs(20, `${(0.015 + nx * 0.025).toFixed(3)} ${(0.025 + ny * 0.03).toFixed(3)}`);
      }}
      onPointerLeave={() => {
        toggledRef.current = false;
        scheduleAttrs(0);
      }}
      onClick={() => {
        if (prefersReducedMotion) return;
        toggledRef.current = !toggledRef.current;
        scheduleAttrs(toggledRef.current ? 22 : 0);
      }}
      className="relative flex h-[112px] items-center justify-center overflow-hidden border border-[var(--border)] bg-[var(--surface-subtle)] cursor-crosshair select-none"
    >
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <filter id={filterId}>
            <feTurbulence
              ref={turbRef}
              type="fractalNoise"
              baseFrequency="0.022 0.036"
              numOctaves="2"
              seed="4"
              result="noise"
            />
            <feDisplacementMap
              ref={dispRef}
              in="SourceGraphic"
              in2="noise"
              scale={0}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <div
        style={{ filter: prefersReducedMotion ? undefined : `url(#${filterId})` }}
        className="flex flex-col items-center gap-1 transition-all duration-200"
      >
        <div className="h-8 w-24 rounded-full bg-gradient-to-r from-[#111111] to-[#6E6E6A] flex items-center justify-center">
          <span className="font-mono-tech text-[11px] font-bold tracking-[0.2em] text-[#FFFFFF]">
            LIQUID
          </span>
        </div>
        <span className="font-mono-tech text-[9px] text-[var(--mute)]">feDisplacementMap</span>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 02. Record Wall (Project Sleeves Fan + Spring Lift)
// ----------------------------------------------------------------------------
const RecordWallDemo: React.FC = () => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const sleeves = [
    { num: '01', name: 'INVESTMENT CASE', accent: '#6E6E6A' },
    { num: '02', name: 'KRISHNA CORRIDOR', accent: '#6E6E6A' },
    { num: '03', name: 'SWISS UI LAB', accent: '#111111' },
  ];

  return (
    <div
      onMouseLeave={() => setHoveredIdx(null)}
      className="flex h-[112px] items-end justify-center overflow-hidden border border-[var(--border)] bg-[var(--surface-subtle)] px-3 pb-2.5"
    >
      <div className="flex items-end -space-x-4">
        {sleeves.map((item, idx) => {
          const active = hoveredIdx === idx;
          const neighborShift =
            hoveredIdx === null ? 0 : idx < hoveredIdx ? -10 : idx > hoveredIdx ? 10 : 0;
          return (
            <motion.button
              key={item.num}
              type="button"
              onMouseEnter={() => setHoveredIdx(idx)}
              onClick={() => setHoveredIdx((p) => (p === idx ? null : idx))}
              animate={
                prefersReducedMotion
                  ? undefined
                  : {
                      y: active ? -16 : 0,
                      x: neighborShift,
                      rotate: active ? 0 : (idx - 1) * 4,
                      scale: active ? 1.06 : 1,
                    }
              }
              transition={POSE_SPRING}
              style={{ zIndex: active ? 20 : 10 + idx }}
              className="relative h-[78px] w-[76px] border border-[var(--border)] bg-[var(--surface-card)] p-2 text-left shadow-sm cursor-pointer"
            >
              <span
                className="block h-1.5 w-6"
                style={{ backgroundColor: item.accent }}
              />
              <span className="mt-2 block font-mono-tech text-[9px] font-bold text-[var(--ink)] leading-tight">
                {item.name}
              </span>
              <span className="mt-1 block font-mono-tech text-[8px] text-[var(--mute)]">
                #{item.num}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 03. Particle Morph (Circle -> Grid -> "DA" Monogram)
// ----------------------------------------------------------------------------
const ParticleMorphDemo: React.FC<{ tabActive: boolean }> = ({ tabActive }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const visible = useCanvasVisibility(canvasRef, tabActive);
  const isDark = useDocIsDark();
  const [shapeIdx, setShapeIdx] = useState<0 | 1 | 2>(0);
  const shapeRef = useRef<number>(0);

  useEffect(() => {
    shapeRef.current = shapeIdx;
  }, [shapeIdx]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 280;
    const h = 112;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const COUNT = 64;
    const targets: { x: number; y: number }[][] = [[], [], []];

    // 0: Circle
    for (let i = 0; i < COUNT; i++) {
      const a = (i / COUNT) * Math.PI * 2;
      targets[0].push({ x: w * 0.5 + Math.cos(a) * 34, y: h * 0.5 + Math.sin(a) * 34 });
    }
    // 1: 16x4 Grid
    for (let i = 0; i < COUNT; i++) {
      const col = i % 16;
      const row = Math.floor(i / 16);
      targets[1].push({ x: 34 + col * 14, y: 26 + row * 20 });
    }
    // 2: "DA" Geometric Monogram Points
    const daCoords: [number, number][] = [];
    for (let y = 26; y <= 86; y += 7.5) {
      daCoords.push([74, y], [156 + ((86 - y) / 60) * 18, y], [192 - ((86 - y) / 60) * 18, y]);
    }
    for (let a = -Math.PI / 2; a <= Math.PI / 2; a += Math.PI / 10) {
      daCoords.push([74 + Math.cos(a) * 32, 56 + Math.sin(a) * 30]);
    }
    for (let x = 162; x <= 186; x += 6) {
      daCoords.push([x, 64]);
    }
    for (let i = 0; i < COUNT; i++) {
      const pt = daCoords[i % daCoords.length];
      targets[2].push({ x: pt[0], y: pt[1] });
    }

    const cur = targets[0].map((p) => ({ ...p }));

    const drawOnce = (snap = false) => {
      ctx.clearRect(0, 0, w, h);
      const tgt = targets[shapeRef.current];
      for (let i = 0; i < COUNT; i++) {
        if (snap) {
          cur[i].x = tgt[i].x;
          cur[i].y = tgt[i].y;
        } else {
          cur[i].x += (tgt[i].x - cur[i].x) * 0.14;
          cur[i].y += (tgt[i].y - cur[i].y) * 0.14;
        }
        ctx.fillStyle = shapeRef.current === 2 ? '#6E6E6A' : isDark ? '#F5F4F0' : '#111111';
        ctx.beginPath();
        ctx.arc(cur[i].x, cur[i].y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    drawOnce(true);
    if (prefersReducedMotion || !visible) {
      drawOnce(true);
      return;
    }

    let rafId = 0;
    const loop = () => {
      if (!document.hidden) drawOnce(false);
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReducedMotion, visible, shapeIdx, isDark]);

  const shapeNames = ['CIRCLE', 'GRID', 'DA MONOGRAM'];

  return (
    <button
      type="button"
      onClick={() => setShapeIdx((s) => ((s + 1) % 3) as 0 | 1 | 2)}
      className="relative h-[112px] w-full overflow-hidden border border-[var(--border)] bg-[var(--surface-subtle)] cursor-pointer"
    >
      <canvas ref={canvasRef} className="h-full w-full block" />
      <span className="pointer-events-none absolute bottom-1.5 right-2 rounded-[2px] bg-[var(--surface-card)]/90 px-1.5 py-0.5 font-mono-tech text-[9px] font-semibold text-[var(--ink)]">
        {shapeNames[shapeIdx]}
      </span>
    </button>
  );
};

// ----------------------------------------------------------------------------
// 04. Dot Matrix Reveal (Miniature Radial Hero Wave)
// ----------------------------------------------------------------------------
const DotMatrixRevealDemo: React.FC<{ tabActive: boolean }> = ({ tabActive }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const visible = useCanvasVisibility(canvasRef, tabActive);
  const isDark = useDocIsDark();
  const waveAgeRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 280;
    const h = 112;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const drawWave = (dt: number) => {
      ctx.clearRect(0, 0, w, h);
      if (!prefersReducedMotion) waveAgeRef.current += dt;
      const front = prefersReducedMotion ? 999 : waveAgeRef.current * 190;

      for (let y = 12; y <= h - 10; y += 14) {
        for (let x = 14; x <= w - 14; x += 16) {
          const dist = Math.hypot(x - w * 0.5, y - h * 0.5);
          const band = prefersReducedMotion ? 0 : Math.max(0, 1 - Math.abs(dist - front) / 36);
          const revealed = dist <= front;
          const rad = revealed ? 1.3 + band * 2.2 : 0.6;
          ctx.fillStyle =
            band > 0.25
              ? '#6E6E6A'
              : revealed
              ? isDark
                ? 'rgba(245, 244, 240, 0.5)'
                : 'rgba(15, 23, 42, 0.45)'
              : isDark
              ? 'rgba(245, 244, 240, 0.14)'
              : 'rgba(15, 23, 42, 0.1)';
          ctx.beginPath();
          ctx.arc(x, y, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (front > 260) waveAgeRef.current = 0;
    };

    if (prefersReducedMotion || !visible) {
      drawWave(0);
      return;
    }

    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) * 0.001, 0.05);
      last = now;
      if (!document.hidden) drawWave(dt);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReducedMotion, visible, isDark]);

  return (
    <button
      type="button"
      onClick={() => {
        waveAgeRef.current = 0;
      }}
      className="relative h-[112px] w-full overflow-hidden border border-[var(--border)] bg-[var(--surface-subtle)] cursor-pointer"
    >
      <canvas ref={canvasRef} className="h-full w-full block" />
      <span className="pointer-events-none absolute bottom-1.5 right-2 rounded-[2px] bg-[var(--surface-card)]/90 px-1.5 py-0.5 font-mono-tech text-[9px] text-[var(--ink)]">
        REPLAY WAVE
      </span>
    </button>
  );
};

// ----------------------------------------------------------------------------
// 05. Floral Scramble (Vector Petals Scatter & Reassemble)
// ----------------------------------------------------------------------------
const FloralScrambleDemo: React.FC = () => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [scattered, setScattered] = useState(false);

  const offsets = [
    { x: -34, y: -18, rot: -42 },
    { x: 28, y: -22, rot: 54 },
    { x: 42, y: 12, rot: -65 },
    { x: -38, y: 20, rot: 48 },
    { x: 14, y: 26, rot: -35 },
    { x: -16, y: -26, rot: 62 },
  ];

  return (
    <div
      onMouseEnter={() => setScattered(true)}
      onMouseLeave={() => setScattered(false)}
      onClick={() => setScattered((s) => !s)}
      className="relative flex h-[112px] items-center justify-center overflow-hidden border border-[var(--border)] bg-[var(--surface-subtle)] cursor-pointer"
    >
      <div className="relative h-14 w-14 flex items-center justify-center">
        <span className="z-10 h-2.5 w-2.5 rounded-full bg-[var(--ink)]" />
        {offsets.map((off, idx) => {
          const baseAngle = idx * 60;
          return (
            <motion.div
              key={idx}
              animate={
                prefersReducedMotion
                  ? { rotate: baseAngle }
                  : scattered
                  ? { x: off.x, y: off.y, rotate: baseAngle + off.rot, scale: 0.9 }
                  : { x: 0, y: 0, rotate: baseAngle, scale: 1 }
              }
              transition={POSE_SPRING}
              style={{ transformOrigin: '50% 100%' }}
              className="absolute bottom-1/2 h-6 w-3 rounded-full border border-[var(--border)] bg-[var(--surface-card)]"
            />
          );
        })}
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 06. Rift Transition (Parting Seam Preview)
// ----------------------------------------------------------------------------
const RiftTransitionDemo: React.FC = () => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [open, setOpen] = useState(false);

  return (
    <div
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onClick={() => setOpen((v) => !v)}
      className="relative flex h-[112px] items-center justify-center overflow-hidden border border-[rgba(15,23,42,0.1)] bg-[var(--ink)] cursor-pointer select-none"
    >
      <div className="text-center font-mono-tech text-[10px] font-semibold tracking-widest text-[#FFFFFF]">
        UNDERLYING // LAYER
      </div>

      <motion.div
        animate={{ x: open ? (prefersReducedMotion ? -20 : -34) : 0 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.36, ease: SLOW_IN_OUT_EASE }}
        className="absolute inset-y-0 left-0 w-1/2 border-r border-[var(--border)] bg-[var(--surface-subtle)] flex items-center justify-end pr-2"
      >
        <span className="font-mono-tech text-[9px] font-bold text-[var(--ink)]">SPLIT</span>
      </motion.div>

      <motion.div
        animate={{ x: open ? (prefersReducedMotion ? 20 : 34) : 0 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.36, ease: SLOW_IN_OUT_EASE }}
        className="absolute inset-y-0 right-0 w-1/2 border-l border-[var(--border)] bg-[var(--surface-card)] flex items-center justify-start pl-2"
      >
        <span className="font-mono-tech text-[9px] font-bold text-[var(--ink)]">SEAM</span>
      </motion.div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 07. Grid Collage (Smooth Bento Layout Reorder)
// ----------------------------------------------------------------------------
const GridCollageDemo: React.FC = () => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [order, setOrder] = useState(['A', 'B', 'C', 'D']);

  const cycleOrder = () => {
    setOrder((prev) => [prev[3], prev[0], prev[2], prev[1]]);
  };

  return (
    <button
      type="button"
      onClick={cycleOrder}
      className="grid h-[112px] w-full grid-cols-3 grid-rows-2 gap-1.5 border border-[var(--border)] bg-[var(--surface-subtle)] p-2 cursor-pointer"
    >
      {order.map((id) => {
        const wide = id === 'A';
        return (
          <motion.div
            key={id}
            layout={!prefersReducedMotion}
            transition={POSE_SPRING}
            className={`flex items-center justify-center rounded-[2px] border font-mono-tech text-[10px] font-semibold ${
              wide
                ? 'col-span-2 border-[var(--ink)] bg-[var(--ink)] text-[#FFFFFF]'
                : 'border-[var(--border)] bg-[var(--surface-card)] text-[var(--ink)]'
            }`}
          >
            {id}
          </motion.div>
        );
      })}
    </button>
  );
};

// ----------------------------------------------------------------------------
// 08. Warped Grid (Mini Canvas Intersection Warp + Glow)
// ----------------------------------------------------------------------------
const WarpedGridDemo: React.FC<{ tabActive: boolean }> = ({ tabActive }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const visible = useCanvasVisibility(canvasRef, tabActive);
  const isDark = useDocIsDark();
  const ptrRef = useRef<{ x: number; y: number; active: boolean }>({ x: 140, y: 56, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 280;
    const h = 112;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const pts: { x: number; y: number; heat: number }[][] = [];
      const rows = 5;
      const cols = 10;

      for (let r = 0; r < rows; r++) {
        pts[r] = [];
        for (let c = 0; c < cols; c++) {
          let x = 22 + c * 26;
          let y = 16 + r * 20;
          let heat = 0;
          if (!prefersReducedMotion && ptrRef.current.active) {
            const vx = x - ptrRef.current.x;
            const vy = y - ptrRef.current.y;
            const d = Math.hypot(vx, vy) || 0.01;
            const rad = 72;
            if (d < rad) {
              const f = 1 - d / rad;
              const bend = Math.sin(f * Math.PI) * 9;
              x += (vx / d) * bend;
              y += (vy / d) * bend;
              heat = f;
            }
          }
          pts[r][c] = { x, y, heat };
        }
      }

      ctx.lineWidth = 0.8;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cur = pts[r][c];
          if (c + 1 < cols) {
            const nxt = pts[r][c + 1];
            const hAvg = (cur.heat + nxt.heat) * 0.5;
            ctx.strokeStyle =
              hAvg > 0.1
                ? `rgba(230, 57, 70,${0.2 + hAvg * 0.6})`
                : isDark
                ? 'rgba(245,244,240,0.18)'
                : 'rgba(15,23,42,0.16)';
            ctx.beginPath();
            ctx.moveTo(cur.x, cur.y);
            ctx.lineTo(nxt.x, nxt.y);
            ctx.stroke();
          }
          if (r + 1 < rows) {
            const nxt = pts[r + 1][c];
            const hAvg = (cur.heat + nxt.heat) * 0.5;
            ctx.strokeStyle =
              hAvg > 0.1
                ? `rgba(230, 57, 70,${0.2 + hAvg * 0.6})`
                : isDark
                ? 'rgba(245,244,240,0.18)'
                : 'rgba(15,23,42,0.16)';
            ctx.beginPath();
            ctx.moveTo(cur.x, cur.y);
            ctx.lineTo(nxt.x, nxt.y);
            ctx.stroke();
          }
          ctx.fillStyle = cur.heat > 0.1 ? '#6E6E6A' : isDark ? '#F5F4F0' : '#111111';
          ctx.beginPath();
          ctx.arc(cur.x, cur.y, 1.3 + cur.heat * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    draw();
    if (prefersReducedMotion || !visible) return;

    let rafId = 0;
    const loop = () => {
      if (!document.hidden) draw();
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReducedMotion, visible, isDark]);

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        ptrRef.current = {
          x: ((e.clientX - r.left) / r.width) * 280,
          y: ((e.clientY - r.top) / r.height) * 112,
          active: true,
        };
      }}
      onPointerLeave={() => {
        ptrRef.current.active = false;
      }}
      className="h-[112px] w-full block border border-[var(--border)] bg-[var(--surface-subtle)] cursor-crosshair"
    />
  );
};

// ----------------------------------------------------------------------------
// 09. Book Flip (CSS 3D -180deg)
// ----------------------------------------------------------------------------
const BookFlipDemo: React.FC = () => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [flipped, setFlipped] = useState(false);

  return (
    <div
      style={{ perspective: '1000px' }}
      className="flex h-[112px] items-center justify-center border border-[var(--border)] bg-[var(--surface-subtle)] p-2"
    >
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        style={{
          transformStyle: 'preserve-3d',
          transform: flipped ? 'rotateY(-180deg)' : 'rotateY(0deg)',
          transition: prefersReducedMotion ? 'none' : 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="relative h-[86px] w-[144px] cursor-pointer"
      >
        <div
          style={{ backfaceVisibility: 'hidden' }}
          className="absolute inset-0 flex flex-col justify-between border border-[var(--border)] bg-[var(--surface-card)] p-2.5 text-left"
        >
          <span className="font-mono-tech text-[9px] font-semibold text-[var(--ink)]">FRONT PAGE</span>
          <span className="font-mono-tech text-[10px] font-bold text-[var(--ink)]">FOLIO // 01</span>
        </div>

        <div
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          className="absolute inset-0 flex flex-col justify-between border border-[var(--ink)] bg-[var(--ink)] p-2.5 text-left text-[#FFFFFF]"
        >
          <span className="font-mono-tech text-[9px] opacity-85">BACK SPEC</span>
          <span className="font-mono-tech text-[10px] font-bold">ROTATEY(-180)</span>
        </div>
      </button>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 10. Walkthrough Zoom (Slider-Controlled Multi-Plane Depth)
// ----------------------------------------------------------------------------
const WalkthroughZoomDemo: React.FC<{ zoomLabel: string }> = ({ zoomLabel }) => {
  const [zoom, setZoom] = useState(1.0);

  return (
    <div className="flex h-[112px] flex-col justify-between border border-[var(--border)] bg-[var(--surface-subtle)] p-2">
      <div className="relative flex-1 overflow-hidden bg-[var(--surface-card)] border border-[var(--border)] flex items-center justify-center">
        {[0.82, 1, 1.2].map((mult, idx) => {
          const s = zoom * mult;
          return (
            <div
              key={idx}
              style={{
                transform: `scale(${s.toFixed(2)})`,
                opacity: idx === 1 ? 1 : 0.45,
              }}
              className={`absolute flex items-center justify-center border font-mono-tech text-[9px] transition-transform duration-75 ${
                idx === 0
                  ? 'h-14 w-32 border-[var(--border)] bg-[var(--surface-subtle)]'
                  : idx === 1
                  ? 'h-11 w-24 border-[var(--ink)] bg-[var(--surface-card)] font-semibold text-[var(--ink)]'
                  : 'h-7 w-14 border-[var(--btn-primary-bg)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)]'
              }`}
            >
              {idx === 1 ? `Z ${zoom.toFixed(2)}x` : ''}
            </div>
          );
        })}
      </div>

      <label className="mt-1.5 flex items-center gap-2 font-mono-tech text-[9px] text-[var(--mute)]">
        <span>{zoomLabel}</span>
        <input
          type="range"
          min="0.75"
          max="1.35"
          step="0.02"
          value={zoom}
          onChange={(e) => setZoom(Number.parseFloat(e.target.value))}
          className="h-1 flex-1 accent-[#111111] cursor-pointer"
        />
        <span className="w-8 text-right font-semibold text-[var(--ink)]">{zoom.toFixed(2)}</span>
      </label>
    </div>
  );
};

// ----------------------------------------------------------------------------
// Main Export Grid: Visual Effects 01–10
// ----------------------------------------------------------------------------
export const VisualEffectsLab: React.FC<VisualEffectsLabProps> = ({ lang, active }) => {
  const t = translations[lang].apps.uiLab;
  const cards = t.effectCards;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      <EffectCardShell num={cards[0].num} title={cards[0].title} hint={cards[0].hint}>
        <LiquidDistortionDemo />
      </EffectCardShell>

      <EffectCardShell num={cards[1].num} title={cards[1].title} hint={cards[1].hint}>
        <RecordWallDemo />
      </EffectCardShell>

      <EffectCardShell num={cards[2].num} title={cards[2].title} hint={cards[2].hint}>
        <ParticleMorphDemo tabActive={active} />
      </EffectCardShell>

      <EffectCardShell num={cards[3].num} title={cards[3].title} hint={cards[3].hint}>
        <DotMatrixRevealDemo tabActive={active} />
      </EffectCardShell>

      <EffectCardShell num={cards[4].num} title={cards[4].title} hint={cards[4].hint}>
        <FloralScrambleDemo />
      </EffectCardShell>

      <EffectCardShell num={cards[5].num} title={cards[5].title} hint={cards[5].hint}>
        <RiftTransitionDemo />
      </EffectCardShell>

      <EffectCardShell num={cards[6].num} title={cards[6].title} hint={cards[6].hint}>
        <GridCollageDemo />
      </EffectCardShell>

      <EffectCardShell num={cards[7].num} title={cards[7].title} hint={cards[7].hint}>
        <WarpedGridDemo tabActive={active} />
      </EffectCardShell>

      <EffectCardShell num={cards[8].num} title={cards[8].title} hint={cards[8].hint}>
        <BookFlipDemo />
      </EffectCardShell>

      <EffectCardShell num={cards[9].num} title={cards[9].title} hint={cards[9].hint}>
        <WalkthroughZoomDemo zoomLabel={t.demoZoomLabel} />
      </EffectCardShell>
    </div>
  );
};
