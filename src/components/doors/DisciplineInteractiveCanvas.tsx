import React, { useEffect, useRef, useState } from 'react';
import { DisciplineDoorId } from '../../data/portfolioData';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface DisciplineInteractiveCanvasProps {
  doorId: DisciplineDoorId;
  isDark?: boolean;
}

/**
 * Lightweight, strictly monochrome discipline-specific cursor-reactive background
 * mounted ONLY while a door workspace is open and unmounted cleanly on close.
 */
export const DisciplineInteractiveCanvas: React.FC<DisciplineInteractiveCanvasProps> = ({
  doorId,
  isDark = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [coords, setCoords] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isFinePointer, setIsFinePointer] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    setIsFinePointer(window.matchMedia('(pointer: fine)').matches);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const fine =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: fine)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(2, window.devicePixelRatio || 1);
    const pointer = { x: width * 0.5, y: height * 0.5, active: false };
    const current = { x: width * 0.5, y: height * 0.5 };
    const ripples: Array<{ x: number; y: number; r: number; a: number }> = [];
    let rafId = 0;
    let destroyed = false;

    const rgb = isDark ? '244, 244, 242' : '13, 13, 13';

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

      if (doorId === 'web') {
        // Coordinate blueprint with hairline magnetic X/Y ruler lines
        ctx.strokeStyle = `rgba(${rgb}, 0.08)`;
        ctx.lineWidth = 1;
        const step = 64;
        for (let x = 0; x < width; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
        }
        for (let y = 0; y < height; y += step) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }
        if (pointer.active && fine && !prefersReducedMotion) {
          ctx.strokeStyle = `rgba(${rgb}, 0.24)`;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(current.x, 0);
          ctx.lineTo(current.x, height);
          ctx.moveTo(0, current.y);
          ctx.lineTo(width, current.y);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.arc(current.x, current.y, 4, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, 0.4)`;
          ctx.fill();
        }
      } else if (doorId === 'app') {
        // Concentric radar/ripple rings bowing toward cursor + click expanding rings
        const cx = width * 0.5 + (fine && pointer.active && !prefersReducedMotion ? (current.x - width * 0.5) * 0.06 : 0);
        const cy = height * 0.5 + (fine && pointer.active && !prefersReducedMotion ? (current.y - height * 0.5) * 0.06 : 0);
        for (let i = 1; i <= 6; i++) {
          ctx.strokeStyle = `rgba(${rgb}, ${Math.max(0.03, 0.14 - i * 0.016).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(cx, cy, i * Math.min(width, height) * 0.12, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (const rp of ripples) {
          ctx.strokeStyle = `rgba(${rgb}, ${rp.a.toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (doorId === 'uiux') {
        // Swiss column guides + subtle alignment crosshairs near pointer
        const cols = 12;
        const colW = width / cols;
        for (let i = 1; i < cols; i++) {
          const x = i * colW;
          const dist = fine && pointer.active && !prefersReducedMotion ? Math.abs(x - current.x) : 9999;
          const boost = dist < 160 ? (1 - dist / 160) * 0.18 : 0;
          ctx.strokeStyle = `rgba(${rgb}, ${(0.055 + boost).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
        }
        if (fine && pointer.active && !prefersReducedMotion) {
          ctx.strokeStyle = `rgba(${rgb}, 0.2)`;
          ctx.beginPath();
          ctx.moveTo(current.x - 16, current.y);
          ctx.lineTo(current.x + 16, current.y);
          ctx.moveTo(current.x, current.y - 16);
          ctx.lineTo(current.x, current.y + 16);
          ctx.stroke();
        }
      } else {
        // Graphic Designer: monochrome kinetic halftone dot-matrix (1px -> 2.8px radial wave)
        const step = 36;
        for (let y = step / 2; y < height; y += step) {
          for (let x = step / 2; x < width; x += step) {
            let rad = 1;
            let alpha = 0.12;
            if (fine && pointer.active && !prefersReducedMotion) {
              const dist = Math.hypot(x - current.x, y - current.y);
              if (dist < 220) {
                const t = 1 - dist / 220;
                rad = 1 + t * t * 1.8;
                alpha = 0.12 + t * 0.24;
              }
            }
            ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(x, y, rad, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    const tick = () => {
      rafId = 0;
      if (destroyed || document.hidden || prefersReducedMotion) return;

      current.x += (pointer.x - current.x) * 0.16;
      current.y += (pointer.y - current.y) * 0.16;

      for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i].r += 4.5;
        ripples[i].a -= 0.008;
        if (ripples[i].a <= 0) ripples.splice(i, 1);
      }

      draw();

      const needMore =
        ripples.length > 0 ||
        Math.abs(pointer.x - current.x) > 0.4 ||
        Math.abs(pointer.y - current.y) > 0.4;
      if (needMore) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (destroyed || document.hidden || prefersReducedMotion || !fine) return;
      if (rafId === 0) rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || !fine) return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      if (doorId === 'web') {
        setCoords({ x: Math.round(e.clientX), y: Math.round(e.clientY) });
      }
      wake();
    };

    const onClick = (e: MouseEvent) => {
      if (doorId !== 'app' || !fine || prefersReducedMotion) return;
      ripples.push({ x: e.clientX, y: e.clientY, r: 12, a: 0.28 });
      wake();
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    if (fine && !prefersReducedMotion) {
      window.addEventListener('pointermove', onMove, { passive: true });
      if (doorId === 'app') window.addEventListener('click', onClick, { passive: true });
    }

    return () => {
      destroyed = true;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('click', onClick);
    };
  }, [doorId, isDark, prefersReducedMotion]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        data-door-canvas={doorId}
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />
      {doorId === 'web' && isFinePointer && !prefersReducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed bottom-20 right-6 z-20 rounded-full border border-[var(--border)] bg-[var(--surface-card)]/75 px-3 py-1 font-mono-tech text-[10px] tracking-[0.12em] text-[var(--mute)] backdrop-blur-md tabular-nums"
        >
          X: {String(coords.x).padStart(4, '0')} · Y: {String(coords.y).padStart(4, '0')}
        </div>
      )}
    </>
  );
};
