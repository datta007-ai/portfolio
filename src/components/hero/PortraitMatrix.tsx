import React, { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface PortraitMatrixProps {
  src: string;
  active: boolean;
  isDark?: boolean;
  paused?: boolean;
}

interface Tile {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
}

const BASE_STEP_PX = 5;
const REPEL_RADIUS = 95;
const MAX_OFFSET = 18;
const SPRING_K = 0.09;
const DAMPING = 0.82;

/**
 * Pure HTML5 2D Canvas monochrome pixel-mosaic portrait.
 * Samples the transparent cutout onto an offscreen canvas, ignoring transparent pixels,
 * and scatters luminance-weighted micro-squares cleanly away from the cursor with damped spring return.
 * Auto-sleeps rAF when settled, paused, or document.hidden.
 */
export const PortraitMatrix: React.FC<PortraitMatrixProps> = ({
  src,
  active,
  isDark = false,
  paused = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isFinePointer =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: fine)').matches;

    let destroyed = false;
    let rafId = 0;
    let tiles: Tile[] = [];
    let w = 0;
    let h = 0;
    const pointer = { x: -9999, y: -9999, inside: false };

    const sampleImage = (img: HTMLImageElement) => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Fit portrait using object-contain + object-bottom math
      const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
      const boxRatio = w / Math.max(1, h);
      let dw = w;
      let dh = h;
      if (imgRatio > boxRatio) {
        dh = w / imgRatio;
      } else {
        dw = h * imgRatio;
      }
      const dx = (w - dw) / 2;
      const dy = h - dh;

      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d', { willReadFrequently: true });
      if (!octx) return;
      octx.drawImage(img, dx, dy, dw, dh);
      const data = octx.getImageData(0, 0, w, h).data;

      const nextTiles: Tile[] = [];
      const step = dw >= 540 ? 6 : BASE_STEP_PX;
      const sizeScale = step / BASE_STEP_PX;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const i = (y * w + x) * 4;
          const a = data[i + 3];
          if (a < 110) continue;

          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

          let color: string;
          let size: number;
          if (isDark) {
            if (lum < 0.25) {
              color = '#52524E';
              size = 2.6 * sizeScale;
            } else if (lum < 0.55) {
              color = '#A8A8A3';
              size = 3.2 * sizeScale;
            } else {
              color = '#F4F4F2';
              size = 3.8 * sizeScale;
            }
          } else {
            if (lum < 0.25) {
              color = '#0D0D0D';
              size = 3.8 * sizeScale;
            } else if (lum < 0.55) {
              color = '#2E2E2B';
              size = 3.2 * sizeScale;
            } else if (lum < 0.85) {
              color = '#6E6E6A';
              size = 2.4 * sizeScale;
            } else {
              color = '#9A9A95';
              size = 1.8 * sizeScale;
            }
          }

          nextTiles.push({ ox: x, oy: y, x, y, vx: 0, vy: 0, size, color });
        }
      }
      tiles = nextTiles;
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < tiles.length; i++) {
        const t = tiles[i];
        ctx.fillStyle = t.color;
        ctx.fillRect(t.x - t.size / 2, t.y - t.size / 2, t.size, t.size);
      }
    };

    const tick = () => {
      rafId = 0;
      if (destroyed || document.hidden || paused) return;

      let moving = false;
      for (let i = 0; i < tiles.length; i++) {
        const t = tiles[i];
        let tx = t.ox;
        let ty = t.oy;

        if (pointer.inside && isFinePointer && !prefersReducedMotion) {
          const vx = t.ox - pointer.x;
          const vy = t.oy - pointer.y;
          const dist = Math.hypot(vx, vy);
          if (dist < REPEL_RADIUS && dist > 0.001) {
            const strength = (1 - dist / REPEL_RADIUS) ** 2;
            const push = strength * MAX_OFFSET;
            tx = t.ox + (vx / dist) * push;
            ty = t.oy + (vy / dist) * push;
          }
        }

        t.vx = (t.vx + (tx - t.x) * SPRING_K) * DAMPING;
        t.vy = (t.vy + (ty - t.y) * SPRING_K) * DAMPING;
        t.x += t.vx;
        t.y += t.vy;

        if (
          Math.abs(t.vx) > 0.05 ||
          Math.abs(t.vy) > 0.05 ||
          Math.abs(tx - t.x) > 0.2 ||
          Math.abs(ty - t.y) > 0.2
        ) {
          moving = true;
        }
      }

      draw();
      if (moving) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (destroyed || document.hidden || paused || prefersReducedMotion) return;
      if (rafId === 0) rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || !isFinePointer) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.inside =
        pointer.x >= -40 &&
        pointer.x <= rect.width + 40 &&
        pointer.y >= -40 &&
        pointer.y <= rect.height + 40;
      wake();
    };

    const onLeave = () => {
      pointer.inside = false;
      wake();
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!destroyed) sampleImage(img);
    };
    img.src = src;

    const onResize = () => {
      if (img.complete && img.naturalWidth > 0) sampleImage(img);
    };

    window.addEventListener('resize', onResize, { passive: true });
    if (isFinePointer && !prefersReducedMotion && !paused) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('mouseleave', onLeave);
    }

    return () => {
      destroyed = true;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [src, active, isDark, paused, prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-portrait-matrix=""
      style={{ transformOrigin: '50% 100%' }}
      className={`pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 lg:left-[47%] h-[112%] w-[112%] lg:h-[118%] lg:w-[118%] max-h-[calc(100dvh-7.5rem)] transition-opacity duration-300 ${
        active ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );
};
