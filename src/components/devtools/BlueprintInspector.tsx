import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Grid3X3, X } from 'lucide-react';

export const BLUEPRINT_INSPECTOR_EVENT = 'blueprint-inspector:toggle';

interface SectionBox {
  id: string;
  label: string;
  top: number;
  left: number;
  width: number;
  height: number;
}

interface ActiveMetrics {
  fps: number;
  lcp: string;
  cls: string;
  inp: string;
  scrollPct: string;
  velocity: string;
  viewport: string;
  cursor: string;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('[contenteditable="true"]'));
}

/**
 * Hidden-by-default engineering HUD toggled by `Shift + D` or the footer `SYS` pill.
 * Zero idle cost: mounts NO observers, rAF loops, or pointer listeners while closed.
 */
export const BlueprintInspector: React.FC = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'D' && e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (isEditableTarget(e.target)) return;
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen((prev) => (prev ? false : prev));
      }
    };

    const onCustomToggle = () => setOpen((prev) => !prev);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener(BLUEPRINT_INSPECTOR_EVENT, onCustomToggle);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener(BLUEPRINT_INSPECTOR_EVENT, onCustomToggle);
    };
  }, []);

  if (!open) return null;

  return <BlueprintInspectorPanel onClose={() => setOpen(false)} />;
};

const BlueprintInspectorPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [wireframe, setWireframe] = useState(false);
  const [sectionBoxes, setSectionBoxes] = useState<SectionBox[]>([]);
  const [metrics, setMetrics] = useState<ActiveMetrics>(() => ({
    fps: 0,
    lcp: '—',
    cls: '—',
    inp: '—',
    scrollPct: '0.0%',
    velocity: '0.0 px/s',
    viewport:
      typeof window !== 'undefined'
        ? `${window.innerWidth}×${window.innerHeight} · DPR ${Math.min(2, window.devicePixelRatio || 1)}`
        : '—',
    cursor: '— / —',
  }));

  // Live metrics, Web Vitals PerformanceObserver, rAF FPS, scroll velocity & cursor tracking
  useEffect(() => {
    let destroyed = false;
    let rafId = 0;
    let frames = 0;
    let lastFpsSample = performance.now();
    let lastScrollY = window.scrollY;
    let lastScrollTime = performance.now();
    let smoothVelocity = 0;

    let lcpVal = '—';
    let clsTotal = 0;
    let hasCls = false;
    let inpVal = '—';
    let cursorVal = '— / —';

    const observers: PerformanceObserver[] = [];

    const observe = (type: string, cb: (entries: PerformanceEntry[]) => void) => {
      if (typeof PerformanceObserver === 'undefined') return;
      try {
        const po = new PerformanceObserver((list) => cb(list.getEntries()));
        po.observe({ type, buffered: true });
        observers.push(po);
      } catch {
        // Unsupported entry type in current browser
      }
    };

    observe('largest-contentful-paint', (entries) => {
      const last = entries[entries.length - 1];
      if (last) lcpVal = `${Math.round(last.startTime)}ms`;
    });

    observe('layout-shift', (entries) => {
      for (const entry of entries) {
        const shift = entry as PerformanceEntry & { value?: number; hadRecentInput?: boolean };
        if (!shift.hadRecentInput && typeof shift.value === 'number') {
          clsTotal += shift.value;
          hasCls = true;
        }
      }
    });

    observe('event', (entries) => {
      for (const entry of entries) {
        const dur = entry.duration;
        if (dur > 0) {
          const prev = inpVal === '—' ? 0 : parseInt(inpVal, 10) || 0;
          if (dur > prev) inpVal = `${Math.round(dur)}ms`;
        }
      }
    });

    const onPointerMove = (e: PointerEvent) => {
      cursorVal = `${Math.round(e.clientX)} / ${Math.round(e.clientY)}`;
    };

    const tick = (now: number) => {
      if (destroyed) return;
      frames += 1;

      const curScrollY = window.scrollY;
      const dtScroll = Math.max(16, now - lastScrollTime);
      const instantVel = ((curScrollY - lastScrollY) / dtScroll) * 1000;
      smoothVelocity = smoothVelocity * 0.8 + instantVel * 0.2;
      lastScrollY = curScrollY;
      lastScrollTime = now;

      if (now - lastFpsSample >= 250) {
        const fps = Math.round((frames * 1000) / (now - lastFpsSample));
        frames = 0;
        lastFpsSample = now;

        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.min(100, Math.max(0, (curScrollY / maxScroll) * 100));

        setMetrics({
          fps,
          lcp: lcpVal,
          cls: hasCls ? clsTotal.toFixed(3) : '—',
          inp: inpVal,
          scrollPct: `${pct.toFixed(1)}%`,
          velocity: `${smoothVelocity.toFixed(1)} px/s`,
          viewport: `${window.innerWidth}×${window.innerHeight} · DPR ${Math.min(
            2,
            window.devicePixelRatio || 1
          )}`,
          cursor: cursorVal,
        });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      destroyed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      for (const po of observers) {
        po.disconnect();
      }
    };
  }, []);

  // Optional section wireframe overlay (computed only when toggled ON)
  useEffect(() => {
    if (!wireframe) {
      setSectionBoxes([]);
      return;
    }

    const measure = () => {
      const els = Array.from(document.querySelectorAll<HTMLElement>('main section[id], footer[id]'));
      const boxes: SectionBox[] = els.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          id: el.id,
          label: el.id.toUpperCase(),
          top: r.top,
          left: r.left,
          width: r.width,
          height: r.height,
        };
      });
      setSectionBoxes(boxes);
    };

    measure();
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, [wireframe]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <>
      {/* Optional CAD Section Wireframe Overlay */}
      {wireframe && (
        <div
          aria-hidden="true"
          data-blueprint-wireframe=""
          className="pointer-events-none fixed inset-0 z-[59] overflow-hidden"
        >
          {sectionBoxes.map((box) => (
            <div
              key={box.id}
              style={{
                top: box.top,
                left: box.left,
                width: box.width,
                height: box.height,
                border: '1px dashed rgba(13, 13, 13, 0.28)',
              }}
              className="absolute"
            >
              <span className="inline-block bg-[#0D0D0D]/80 px-1.5 py-0.5 font-mono-tech text-[9.5px] uppercase tracking-[0.12em] text-[#F4F4F2]">
                #{box.label} · {Math.round(box.width)}×{Math.round(box.height)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Compact Smoked-Glass Engineering HUD */}
      <aside
        role="region"
        aria-label="Blueprint Inspector HUD"
        data-blueprint-inspector=""
        style={{
          background: 'rgba(16, 16, 16, 0.78)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid rgba(244, 244, 242, 0.14)',
        }}
        className="fixed bottom-5 left-5 z-[60] w-[280px] rounded-[14px] p-3.5 font-mono-tech text-[11px] text-[#F4F4F2] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)] antialiased"
      >
        <div className="flex items-center justify-between gap-2 border-b border-[rgba(244,244,242,0.12)] pb-2.5">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F4F4F2]" aria-hidden="true" />
            <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#EAEAE6]">
              Blueprint Inspector
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Blueprint Inspector"
            className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-[rgba(244,244,242,0.16)] text-[#9A9A95] transition hover:border-[rgba(244,244,242,0.45)] hover:text-[#F4F4F2] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 tabular-nums">
          <div>
            <dt className="text-[9.5px] uppercase tracking-[0.12em] text-[#8A8A85]">FPS</dt>
            <dd className="text-[12.5px] font-medium text-[#F4F4F2]">{metrics.fps}</dd>
          </div>
          <div>
            <dt className="text-[9.5px] uppercase tracking-[0.12em] text-[#8A8A85]">SCROLL</dt>
            <dd className="text-[12.5px] font-medium text-[#F4F4F2]">{metrics.scrollPct}</dd>
          </div>
          <div>
            <dt className="text-[9.5px] uppercase tracking-[0.12em] text-[#8A8A85]">LCP</dt>
            <dd className="text-[#EAEAE6]">{metrics.lcp}</dd>
          </div>
          <div>
            <dt className="text-[9.5px] uppercase tracking-[0.12em] text-[#8A8A85]">CLS / INP</dt>
            <dd className="text-[#EAEAE6]">
              {metrics.cls} / {metrics.inp}
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="text-[9.5px] uppercase tracking-[0.12em] text-[#8A8A85]">VELOCITY</dt>
            <dd className="text-[#EAEAE6]">{metrics.velocity}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-[9.5px] uppercase tracking-[0.12em] text-[#8A8A85]">VIEWPORT</dt>
            <dd className="text-[#EAEAE6]">{metrics.viewport}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-[9.5px] uppercase tracking-[0.12em] text-[#8A8A85]">CURSOR (X / Y)</dt>
            <dd className="text-[#EAEAE6]">{metrics.cursor}</dd>
          </div>
        </dl>

        <div className="mt-3 flex items-center justify-between border-t border-[rgba(244,244,242,0.12)] pt-2.5">
          <button
            type="button"
            aria-pressed={wireframe}
            onClick={() => setWireframe((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-medium uppercase tracking-[0.1em] transition cursor-pointer ${
              wireframe
                ? 'border-[#F4F4F2] bg-[#F4F4F2] text-[#0D0D0D]'
                : 'border-[rgba(244,244,242,0.18)] bg-transparent text-[#EAEAE6] hover:border-[rgba(244,244,242,0.42)]'
            }`}
          >
            <Grid3X3 className="h-3 w-3" aria-hidden="true" />
            <span>Grid Wireframe</span>
          </button>
          <span className="text-[9.5px] text-[#7A7A76]">Shift+D · ESC</span>
        </div>
      </aside>
    </>,
    document.body
  );
};
