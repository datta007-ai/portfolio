import React, { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface HeroWaveMatrixProps {
  paused?: boolean;
  isDark?: boolean;
}

interface WaveRipple {
  x: number;
  y: number;
  birth: number;
  maxRadius: number;
  speed: number;
  freq: number;
  strength: number;
  duration: number;
}

const CELL_PITCH = 16;
const REST_SIZE = 1.5;
const MAX_ADD_SIZE = 4.0; // 1.5px -> 5.5px
const REST_ALPHA = 0.07;
const MAX_ALPHA = 0.26;
const HARD_CAP_ALPHA = 0.28;
const MAX_OFFSET_PX = 2.6;
const MAX_RIPPLES = 18;
const IDLE_SLEEP_MS = 800;

/**
 * Full-Hero monochrome micro-square matrix canvas with damped sinusoidal wave ripples.
 * - Spawns fluid wave crests along pointer movement and an expanding radial ring on Hero click.
 * - Auto-sleeps rAF once waves decay & pointer is idle (~800ms), when paused, or document.hidden.
 * - Renders a static whisper-quiet grid on touch devices and under prefers-reduced-motion.
 */
export const HeroWaveMatrix: React.FC<HeroWaveMatrixProps> = ({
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

    let destroyed = false;
    let rafId = 0;
    let w = 0;
    let h = 0;
    let lastMoveTime = 0;
    let lastSpawnTime = 0;
    let lastSpawnX = -9999;
    let lastSpawnY = -9999;
    const ripples: WaveRipple[] = [];
    const inkRgb = isDark ? '244, 244, 242' : '13, 13, 13';

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawStatic();
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = `rgba(${inkRgb}, ${REST_ALPHA})`;
      const offsetX = Math.floor(((w % CELL_PITCH) + CELL_PITCH) % CELL_PITCH) / 2;
      const offsetY = Math.floor(((h % CELL_PITCH) + CELL_PITCH) % CELL_PITCH) / 2;
      const half = REST_SIZE / 2;
      for (let y = offsetY; y < h; y += CELL_PITCH) {
        for (let x = offsetX; x < w; x += CELL_PITCH) {
          ctx.fillRect(x - half, y - half, REST_SIZE, REST_SIZE);
        }
      }
    };

    const spawnRipple = (
      x: number,
      y: number,
      strength: number,
      maxRadius: number,
      duration: number,
      speed: number,
      freq: number
    ) => {
      const now = performance.now();
      ripples.push({ x, y, birth: now, maxRadius, speed, freq, strength, duration });
      if (ripples.length > MAX_RIPPLES) {
        ripples.splice(0, ripples.length - MAX_RIPPLES);
      }
      wake();
    };

    const renderFrame = (now: number) => {
      rafId = 0;
      if (destroyed || document.hidden || paused) return;

      // Prune expired ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        if (now - ripples[i].birth >= ripples[i].duration) {
          ripples.splice(i, 1);
        }
      }

      if (ripples.length === 0) {
        drawStatic();
        if (now - lastMoveTime < IDLE_SLEEP_MS && isFinePointer && !prefersReducedMotion) {
          rafId = window.requestAnimationFrame(renderFrame);
        }
        return;
      }

      ctx.clearRect(0, 0, w, h);
      const offsetX = Math.floor(((w % CELL_PITCH) + CELL_PITCH) % CELL_PITCH) / 2;
      const offsetY = Math.floor(((h % CELL_PITCH) + CELL_PITCH) % CELL_PITCH) / 2;

      for (let y = offsetY; y < h; y += CELL_PITCH) {
        for (let x = offsetX; x < w; x += CELL_PITCH) {
          let energy = 0;
          let ox = 0;
          let oy = 0;

          for (let r = 0; r < ripples.length; r++) {
            const rp = ripples[r];
            const dx = x - rp.x;
            const dy = y - rp.y;
            const distSq = dx * dx + dy * dy;
            const maxR = rp.maxRadius;
            if (distSq > maxR * maxR) continue;

            const dist = Math.sqrt(distSq);
            const ageSec = (now - rp.birth) / 1000;
            const progress = Math.min(1, (now - rp.birth) / rp.duration);
            const timeDecay = (1 - progress) * (1 - progress);
            const radialFalloff = 1 - dist / maxR;
            const waveFront = Math.sin(dist * rp.freq - ageSec * rp.speed);
            // Smooth positive crest envelope so squares pulse cleanly on wave crests
            const crest = Math.max(0, waveFront) * radialFalloff * timeDecay * rp.strength;

            if (crest > 0.004) {
              energy += crest;
              if (dist > 0.001) {
                const push = crest * MAX_OFFSET_PX;
                ox += (dx / dist) * push;
                oy += (dy / dist) * push;
              }
            }
          }

          const clamped = energy > 1 ? 1 : energy;
          const size = REST_SIZE + clamped * MAX_ADD_SIZE;
          const alpha = Math.min(
            HARD_CAP_ALPHA,
            REST_ALPHA + clamped * (MAX_ALPHA - REST_ALPHA)
          );
          const half = size / 2;

          ctx.fillStyle = `rgba(${inkRgb}, ${alpha.toFixed(3)})`;
          ctx.fillRect(x + ox - half, y + oy - half, size, size);
        }
      }

      if (ripples.length > 0 || now - lastMoveTime < IDLE_SLEEP_MS) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const wake = () => {
      if (destroyed || document.hidden || paused || prefersReducedMotion || !isFinePointer) return;
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || !isFinePointer || paused || document.hidden) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

      const now = performance.now();
      lastMoveTime = now;
      const moveDist = Math.hypot(x - lastSpawnX, y - lastSpawnY);
      if (moveDist >= 22 || now - lastSpawnTime >= 55) {
        lastSpawnX = x;
        lastSpawnY = y;
        lastSpawnTime = now;
        spawnRipple(x, y, 0.72, 185, 950, 9.5, 0.068);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || !isFinePointer || paused || document.hidden) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

      lastMoveTime = performance.now();
      spawnRipple(x, y, 1.0, 340, 1250, 11.5, 0.055);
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
      window.addEventListener('pointerdown', onPointerDown, { passive: true });
    }

    return () => {
      destroyed = true;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [paused, isDark, prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-hero-wave-matrix=""
      style={{
        maskImage: 'linear-gradient(to bottom, #000 0%, #000 84%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 84%, transparent 100%)',
      }}
      className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
    />
  );
};
