import React, { useEffect, useRef } from 'react';

interface AgentCursorsProps {
  active: boolean; // Begins flying at 1600ms
  isExiting: boolean;
  cardRef: React.RefObject<HTMLDivElement | null>;
  autoPullActive: boolean;
  autoPullDomRef: React.RefObject<HTMLDivElement | null>;
  registerTicker: (fn: (dt: number) => void) => () => void;
}

interface CursorMotionState {
  id: 'design' | 'data' | 'ai';
  sx: number;
  sy: number;
  cx: number;
  cy: number;
  tx: number;
  ty: number;
  t: number;
  duration: number;
  phase: number;
}

const AGENTS: { id: 'design' | 'data' | 'ai'; label: string; bg: string; homeXRatio: number; homeYRatio: number }[] = [
  { id: 'design', label: 'Design', bg: '#111111', homeXRatio: 0.24, homeYRatio: 0.34 },
  { id: 'data', label: 'Data', bg: '#C81E2E', homeXRatio: 0.74, homeYRatio: 0.38 },
  { id: 'ai', label: 'AI', bg: '#111111', homeXRatio: 0.28, homeYRatio: 0.72 },
];

const CursorArrowSvg: React.FC<{ fill: string }> = ({ fill }) => (
  <svg width="16" height="18" viewBox="0 0 16 18" fill="none" aria-hidden="true">
    <path
      d="M1.5 1.5L6.2 15.6L8.7 10.1L14.3 7.8L1.5 1.5Z"
      fill={fill}
      stroke="#FFFFFF"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);

export const AgentCursors: React.FC<AgentCursorsProps> = ({
  active,
  isExiting,
  cardRef,
  autoPullActive,
  autoPullDomRef,
  registerTicker,
}) => {
  const cursorDomRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!active) return;

    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 800;
    const cachedCardRect = {
      left: w * 0.5 - 135,
      right: w * 0.5 + 135,
      top: h * 0.22,
      bottom: h * 0.22 + 390,
    };

    // Pick next Bezier leg avoiding the ID card center box without forcing per-tick reflows
    const pickSafeTarget = (idx: number): { tx: number; ty: number } => {
      const cardRect = cachedCardRect;
      const agent = AGENTS[idx];
      for (let attempt = 0; attempt < 8; attempt++) {
        const tx = clamp(
          w * agent.homeXRatio + (Math.random() - 0.5) * Math.min(200, w * 0.18),
          56,
          w - 110
        );
        const ty = clamp(
          h * agent.homeYRatio + (Math.random() - 0.5) * Math.min(140, h * 0.16),
          72,
          h - 80
        );
        if (!cardRect) return { tx, ty };
        const pad = 44;
        const hitsCard =
          tx >= cardRect.left - pad &&
          tx <= cardRect.right + pad &&
          ty >= cardRect.top - pad &&
          ty <= cardRect.bottom + pad;
        if (!hitsCard) return { tx, ty };
      }
      return {
        tx: agent.homeXRatio < 0.5 ? Math.max(40, w * 0.14) : Math.min(w - 110, w * 0.84),
        ty: h * agent.homeYRatio,
      };
    };

    const cursors: CursorMotionState[] = AGENTS.map((agent, idx) => {
      const startX = idx % 2 === 0 ? -40 : w + 40;
      const startY = idx === 2 ? h + 30 : h * (0.2 + idx * 0.18);
      const { tx, ty } = pickSafeTarget(idx);
      return {
        id: agent.id,
        sx: startX,
        sy: startY,
        cx: (startX + tx) / 2 + (idx - 1) * 60,
        cy: (startY + ty) / 2 - 40,
        tx,
        ty,
        t: 0,
        duration: 0.55 + idx * 0.14,
        phase: idx * 2.1,
      };
    });

    const unregister = registerTicker((dtSec) => {
      if (document.hidden) return;
      const nowPerf = performance.now() * 0.001;

      for (let i = 0; i < cursors.length; i++) {
        const c = cursors[i];
        c.t += dtSec / c.duration;

        if (c.t >= 1) {
          c.sx = c.tx;
          c.sy = c.ty;
          const nextTarget = pickSafeTarget(i);
          c.tx = nextTarget.tx;
          c.ty = nextTarget.ty;
          c.cx = (c.sx + c.tx) / 2 + (Math.random() - 0.5) * 90;
          c.cy = (c.sy + c.ty) / 2 + (Math.random() - 0.5) * 70;
          c.t = 0;
          c.duration = 0.35 + Math.random() * 0.55; // 0.3–0.9s curved legs
        }

        // Smooth ease in-out quadratic Bezier interpolation + loose idle drift
        const u = easeInOutCubic(Math.min(1, c.t));
        const inv = 1 - u;
        const bx = inv * inv * c.sx + 2 * inv * u * c.cx + u * u * c.tx;
        const by = inv * inv * c.sy + 2 * inv * u * c.cy + u * u * c.ty;

        const driftX = Math.sin(nowPerf * 1.4 + c.phase) * 4;
        const driftY = Math.cos(nowPerf * 1.2 + c.phase) * 4;

        const el = cursorDomRefs.current[c.id];
        if (el) {
          el.style.transform = `translate3d(${(bx + driftX).toFixed(1)}px, ${(by + driftY).toFixed(1)}px, 0)`;
        }
      }
    });

    return unregister;
  }, [active, cardRef, registerTicker]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[25] transition-opacity duration-500 ${
        active && !isExiting ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {AGENTS.map((agent) => (
        <div
          key={agent.id}
          ref={(el) => {
            cursorDomRefs.current[agent.id] = el;
          }}
          className="absolute top-0 left-0 flex items-start gap-1 will-change-transform"
          style={{ transform: 'translate3d(-100px, -100px, 0)' }}
        >
          <CursorArrowSvg fill={agent.bg} />
          <span
            style={{ backgroundColor: agent.bg }}
            className="mt-3 rounded-full px-2 py-0.5 font-mono-tech text-[10px] font-medium text-white shadow-sm"
          >
            {agent.label}
          </span>
        </div>
      ))}

      {/* Auto-Pull "Datta" Labelled Cursor (activates at 5000ms if untouched, positioned via DOM ref) */}
      <div
        ref={autoPullDomRef}
        className={`absolute top-0 left-0 flex items-start gap-1 will-change-transform z-40 transition-opacity duration-150 ${
          autoPullActive ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          transform: 'translate3d(-120px, -120px, 0)',
        }}
      >
        <CursorArrowSvg fill="#111111" />
        <span className="mt-3 rounded-full bg-[var(--ink)] px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-white shadow-md">
          Datta
        </span>
      </div>
    </div>
  );
};

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
