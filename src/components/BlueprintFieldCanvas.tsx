import React, { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

interface BlueprintFieldCanvasProps {
  paused?: boolean;
  isDark?: boolean;
}

const GRID_STEP = 56;
const INFLUENCE_RADIUS = 220;
const MAX_DISPLACEMENT = 4;
const IDLE_SLEEP_MS = 600;

/**
 * Whole-site cursor-reactive monochrome architectural field.
 * - Fixed, pointer-events: none, aria-hidden="true", DPR capped at 2.
 * - Desktop fine-pointer inertia deflects nearby marks (<= 4px) & lifts opacity (0.10 -> 0.34).
 * - Auto-sleeps rAF loop after ~600ms idle, when document.hidden, or under prefers-reduced-motion.
 */
export const BlueprintFieldCanvas: React.FC<BlueprintFieldCanvasProps> = ({
  paused = false,
  isDark = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isFinePointer =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: fine)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(2, window.devicePixelRatio || 1);

    const target = { x: -9999, y: -9999, active: false };
    const current = { x: -9999, y: -9999 };
    let rafId = 0;
    let lastMoveTs = 0;
    let destroyed = false;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const baseRgb = isDark ? '246, 247, 244' : '13, 13, 13';

      // Ultra-subtle ambient light wash around active pointer
      if (target.active && isFinePointer && !prefersReducedMotion && !paused) {
        const grad = ctx.createRadialGradient(
          current.x,
          current.y,
          0,
          current.x,
          current.y,
          INFLUENCE_RADIUS
        );
        grad.addColorStop(0, `rgba(${baseRgb}, ${isDark ? 0.045 : 0.03})`);
        grad.addColorStop(1, `rgba(${baseRgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(
          current.x - INFLUENCE_RADIUS,
          current.y - INFLUENCE_RADIUS,
          INFLUENCE_RADIUS * 2,
          INFLUENCE_RADIUS * 2
        );
      }

      const cols = Math.ceil(width / GRID_STEP) + 1;
      const rows = Math.ceil(height / GRID_STEP) + 1;
      const offsetX = Math.floor((width % GRID_STEP) / 2);
      const offsetY = Math.floor((height % GRID_STEP) / 2);

      for (let r = 0; r < rows; r++) {
        const gy = offsetY + r * GRID_STEP;
        for (let c = 0; c < cols; c++) {
          const gx = offsetX + c * GRID_STEP;
          let dx = 0;
          let dy = 0;
          let alpha = 0.1;

          if (target.active && isFinePointer && !prefersReducedMotion && !paused) {
            const vx = gx - current.x;
            const vy = gy - current.y;
            const dist = Math.hypot(vx, vy);
            if (dist < INFLUENCE_RADIUS && dist > 0.001) {
              const t = 1 - dist / INFLUENCE_RADIUS;
              const eased = t * t;
              const push = eased * MAX_DISPLACEMENT;
              dx = (vx / dist) * push;
              dy = (vy / dist) * push;
              alpha = 0.1 + eased * 0.24;
            }
          }

          const px = gx + dx;
          const py = gy + dy;
          ctx.fillStyle = `rgba(${baseRgb}, ${alpha.toFixed(3)})`;
          ctx.strokeStyle = `rgba(${baseRgb}, ${alpha.toFixed(3)})`;

          // Every 3rd intersection renders a crisp architectural '+' registration mark
          if (r % 3 === 0 && c % 3 === 0) {
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(px - 3.5, py);
            ctx.lineTo(px + 3.5, py);
            ctx.moveTo(px, py - 3.5);
            ctx.lineTo(px, py + 3.5);
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.arc(px, py, 1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    const tick = (ts: number) => {
      rafId = 0;
      if (destroyed || document.hidden || paused || prefersReducedMotion) return;

      current.x += (target.x - current.x) * 0.14;
      current.y += (target.y - current.y) * 0.14;
      draw();

      const stillMoving =
        Math.abs(target.x - current.x) > 0.35 || Math.abs(target.y - current.y) > 0.35;
      const idle = ts - lastMoveTs > IDLE_SLEEP_MS;

      if (stillMoving || !idle) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (destroyed || paused || prefersReducedMotion || !isFinePointer || document.hidden) return;
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || !isFinePointer) return;
      if (!target.active) {
        current.x = e.clientX;
        current.y = e.clientY;
      }
      target.x = e.clientX;
      target.y = e.clientY;
      target.active = true;
      lastMoveTs = performance.now();
      wake();
    };

    const onPointerLeave = () => {
      target.active = false;
      target.x = -9999;
      target.y = -9999;
      draw();
    };

    const onVisibility = () => {
      if (document.hidden && rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    if (isFinePointer && !prefersReducedMotion && !paused) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('mouseleave', onPointerLeave);
    }

    return () => {
      destroyed = true;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, [paused, isDark, prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-blueprint-field-canvas=""
      className="no-print pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
};
