import React, { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

interface HeroDotMatrixProps {
  revealKey?: number;
  stagedDim?: boolean;
  paused?: boolean;
  theme?: 'light' | 'dark';
}

/**
 * Hero Architectural Backdrop: Dot Matrix Reveal (#04) + Warped Grid (#08)
 * Harmonized dynamically to light (#111111) / dark (#F5F4F0) theme ink + #E63946 vermilion glow.
 */
export const HeroDotMatrix: React.FC<HeroDotMatrixProps> = ({
  revealKey = 0,
  stagedDim = false,
  paused = false,
  theme = 'light',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const revealAgeRef = useRef<number>(0);
  const pausedRef = useRef<boolean>(paused);
  const themeRef = useRef<'light' | 'dark'>(theme);
  const inViewRef = useRef<boolean>(true);
  const wakeRef = useRef<() => void>(() => {});
  pausedRef.current = paused;
  themeRef.current = theme;

  useEffect(() => {
    revealAgeRef.current = 0;
    wakeRef.current();
  }, [revealKey]);

  useEffect(() => {
    if (!paused) {
      wakeRef.current();
    }
  }, [paused, theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const pointer = {
      targetX: -9999,
      targetY: -9999,
      x: -9999,
      y: -9999,
      energy: 0,
      targetEnergy: 0,
    };

    const ripple = {
      x: 0,
      y: 0,
      age: 99,
    };

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.parentElement?.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!pausedRef.current) {
        drawFrame(0);
      }
    };

    const drawFrame = (dtSec: number) => {
      ctx.clearRect(0, 0, width, height);

      const pitch = width < 640 ? 30 : 25;
      const cols = Math.floor(width / pitch) + 1;
      const rows = Math.floor(height / pitch) + 1;
      const offsetX = (width - (cols - 1) * pitch) * 0.5;
      const offsetY = (height - (rows - 1) * pitch) * 0.5;
      const centerX = width * 0.5;
      const centerY = height * 0.52;

      if (!prefersReducedMotion) {
        const smooth = 1 - Math.exp(-dtSec * 14);
        pointer.x += (pointer.targetX - pointer.x) * smooth;
        pointer.y += (pointer.targetY - pointer.y) * smooth;
        pointer.energy += (pointer.targetEnergy - pointer.energy) * (1 - Math.exp(-dtSec * 6.5));
        if (ripple.age < 2.2) ripple.age += dtSec;
        if (revealAgeRef.current < 2.4) revealAgeRef.current += dtSec;
      }

      const revealAge = revealAgeRef.current;
      const revealFront = revealAge * 920;
      const revealActive = !prefersReducedMotion && revealAge < 1.8;

      if (!prefersReducedMotion && pointer.energy > 0.015) {
        const auraRadius = 175;
        const glow = ctx.createRadialGradient(pointer.x, pointer.y, 4, pointer.x, pointer.y, auraRadius);
        glow.addColorStop(0, `rgba(230, 57, 70, ${(0.08 * pointer.energy).toFixed(3)})`);
        glow.addColorStop(0.55, `rgba(230, 57, 70, ${(0.03 * pointer.energy).toFixed(3)})`);
        glow.addColorStop(1, 'rgba(230, 57, 70, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, auraRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      const influenceRadius = width < 640 ? 120 : 162;
      const rippleRadius = ripple.age * 460;
      const rippleActive = ripple.age < 1.3;
      const excitedGrid: { row: number; col: number; x: number; y: number; heat: number }[] = [];

      for (let r = 0; r < rows; r++) {
        const baseY = offsetY + r * pitch;
        for (let c = 0; c < cols; c++) {
          const baseX = offsetX + c * pitch;

          let dx = baseX;
          let dy = baseY;
          let dotRadius = 1.0;
          let heat = 0;
          let revealScale = 1;

          if (revealActive) {
            const distC = Math.hypot(baseX - centerX, baseY - centerY);
            if (distC > revealFront) {
              revealScale = 0.25;
            } else {
              const band = Math.max(0, 1 - (revealFront - distC) / 130);
              revealScale = 1 + band * 0.9;
              heat = Math.max(heat, band * 0.65);
            }
          }

          if (!prefersReducedMotion && pointer.energy > 0.005) {
            const vx = baseX - pointer.x;
            const vy = baseY - pointer.y;
            const distSq = vx * vx + vy * vy;

            if (distSq < influenceRadius * influenceRadius) {
              const dist = Math.sqrt(distSq) || 0.001;
              const linear = 1 - dist / influenceRadius;
              const eased = linear * linear * (3 - 2 * linear);
              const active = eased * pointer.energy;

              dotRadius += active * 2.2;
              const bend = Math.sin(eased * Math.PI) * 5.8 * pointer.energy;
              dx += (vx / dist) * bend;
              dy += (vy / dist) * bend;
              heat = Math.max(heat, active);
            }
          }

          if (!prefersReducedMotion && rippleActive) {
            const rx = baseX - ripple.x;
            const ry = baseY - ripple.y;
            const rDist = Math.hypot(rx, ry);
            const band = Math.max(0, 1 - Math.abs(rDist - rippleRadius) / 56);
            if (band > 0) {
              const fade = 1 - ripple.age / 1.3;
              const wave = band * band * fade;
              dotRadius += wave * 1.8;
              heat = Math.max(heat, wave * 0.8);
            }
          }

          const finalR = dotRadius * revealScale;
          if (heat > 0.3) {
            excitedGrid.push({ row: r, col: c, x: dx, y: dy, heat });
          }

          const isDark = themeRef.current === 'dark';
          const baseR = isDark ? 245 : 17;
          const baseG = isDark ? 244 : 17;
          const baseB = isDark ? 240 : 17;

          if (heat > 0.02) {
            const red = Math.round(baseR + (230 - baseR) * heat);
            const green = Math.round(baseG + (57 - baseG) * heat);
            const blue = Math.round(baseB + (70 - baseB) * heat);
            const alpha = Math.min(0.88, (isDark ? 0.14 : 0.09) + heat * 0.72);
            ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha.toFixed(3)})`;
          } else {
            ctx.fillStyle = isDark
              ? revealScale < 0.5
                ? 'rgba(245, 244, 240, 0.05)'
                : 'rgba(245, 244, 240, 0.14)'
              : revealScale < 0.5
              ? 'rgba(17, 17, 17, 0.03)'
              : 'rgba(17, 17, 17, 0.08)';
          }

          ctx.beginPath();
          ctx.arc(dx, dy, finalR, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!prefersReducedMotion && excitedGrid.length > 1) {
        const lookup = new Map<string, { x: number; y: number; heat: number }>();
        for (const node of excitedGrid) {
          lookup.set(`${node.row}:${node.col}`, node);
        }
        ctx.lineWidth = 0.8;
        for (const node of excitedGrid) {
          const right = lookup.get(`${node.row}:${node.col + 1}`);
          const down = lookup.get(`${node.row + 1}:${node.col}`);
          if (right) {
            const alpha = Math.min(node.heat, right.heat) * 0.18;
            ctx.strokeStyle = `rgba(230, 57, 70, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(right.x, right.y);
            ctx.stroke();
          }
          if (down) {
            const alpha = Math.min(node.heat, down.heat) * 0.18;
            ctx.strokeStyle = `rgba(230, 57, 70, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(down.x, down.y);
            ctx.stroke();
          }
        }
      }
    };

    let lastTime = performance.now();

    const needsAnimationFrame = () =>
      !prefersReducedMotion &&
      inViewRef.current &&
      !pausedRef.current &&
      !document.hidden &&
      (revealAgeRef.current < 1.85 ||
        pointer.energy > 0.008 ||
        pointer.targetEnergy > 0.005 ||
        ripple.age < 1.35);

    const scheduleTick = () => {
      if (width === 0) {
        resizeCanvas();
      }
      if (rafId !== 0) return;
      if (!needsAnimationFrame()) {
        if (inViewRef.current && !pausedRef.current && !document.hidden) {
          drawFrame(0);
        }
        return;
      }
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };
    wakeRef.current = scheduleTick;

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!inViewRef.current || pausedRef.current || document.hidden || prefersReducedMotion) {
        return;
      }

      const dtSec = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;
      drawFrame(dtSec);

      if (
        revealAgeRef.current < 1.85 ||
        pointer.energy > 0.008 ||
        pointer.targetEnergy > 0.005 ||
        ripple.age < 1.35
      ) {
        rafId = window.requestAnimationFrame(tick);
      } else if (pointer.energy > 0) {
        // Settle cleanly to a crisp static resting frame with zero ongoing rAF
        pointer.energy = 0;
        drawFrame(0);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion || pausedRef.current || !inViewRef.current || document.hidden) return;
      if (pointer.targetX < -1000) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      }
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.targetEnergy = 1;
      scheduleTick();
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (prefersReducedMotion || pausedRef.current || !inViewRef.current) return;
      ripple.x = e.clientX;
      ripple.y = e.clientY;
      ripple.age = 0;
      scheduleTick();
    };

    const handleReset = () => {
      pointer.targetEnergy = 0;
      scheduleTick();
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        scheduleTick();
      }
    };

    const ioTarget = canvas.parentElement || canvas;
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              inViewRef.current = Boolean(entry?.isIntersecting);
              if (inViewRef.current && !pausedRef.current) {
                scheduleTick();
              } else {
                stopLoop();
              }
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(ioTarget);

    const initRaf = pausedRef.current
      ? 0
      : window.requestAnimationFrame(() => {
          resizeCanvas();
          if (!prefersReducedMotion && !pausedRef.current) {
            scheduleTick();
          }
        });

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('mouseleave', handleReset);
    window.addEventListener('blur', handleReset);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      wakeRef.current = () => {};
      if (initRaf !== 0) window.cancelAnimationFrame(initRaf);
      stopLoop();
      io?.disconnect();
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('mouseleave', handleReset);
      window.removeEventListener('blur', handleReset);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 select-none transition-all duration-300 ${
        stagedDim ? 'opacity-55 blur-[2px]' : 'opacity-100 blur-0'
      }`}
    />
  );
};
