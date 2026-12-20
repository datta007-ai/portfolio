import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface ReactiveWatermarkLayerProps {
  label: string;
  containerRef: React.RefObject<HTMLElement | null>;
  variant: 'light' | 'dark';
  cssPrefix: 'story' | 'work';
}

const TRANSITION_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Reusable hover- and cursor-reactive giant background watermark.
 * - Base layer: ultra-subtle resting ink/chalk watermark.
 * - Spotlight layer: crisp radial reveal following the pointer via CSS vars (fine pointer only).
 * - Parallax: gentle ±14px X / ±8px Y GSAP quickTo drift scoped strictly to `containerRef`.
 * - Static single-layer fallback on touch devices and under prefers-reduced-motion.
 */
export const ReactiveWatermarkLayer: React.FC<ReactiveWatermarkLayerProps> = ({
  label,
  containerRef,
  variant,
  cssPrefix,
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);

  const [isFinePointer, setIsFinePointer] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: fine)');
    const sync = () => setIsFinePointer(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  const interactive = isFinePointer && !prefersReducedMotion;

  useEffect(() => {
    const container = containerRef.current;
    const parallaxEl = parallaxRef.current;
    const rootEl = rootRef.current;
    const spotlightEl = spotlightRef.current;
    if (!container || !parallaxEl || !rootEl || !spotlightEl || !interactive) return;

    const qx = gsap.quickTo(parallaxEl, 'x', { duration: 0.45, ease: 'power3.out' });
    const qy = gsap.quickTo(parallaxEl, 'y', { duration: 0.45, ease: 'power3.out' });
    const varX = `--${cssPrefix}-mx`;
    const varY = `--${cssPrefix}-my`;

    let inside = false;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = rootEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      rootEl.style.setProperty(varX, `${lx.toFixed(1)}px`);
      rootEl.style.setProperty(varY, `${ly.toFixed(1)}px`);

      const nx = Math.max(-1, Math.min(1, (lx / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, (ly / rect.height - 0.5) * 2));
      qx(nx * 14);
      qy(ny * 8);

      if (!inside) {
        inside = true;
        spotlightEl.style.opacity = '1';
      }
    };

    const onLeave = () => {
      inside = false;
      spotlightEl.style.opacity = '0';
      qx(0);
      qy(0);
    };

    container.addEventListener('pointermove', onMove, { passive: true });
    container.addEventListener('pointerleave', onLeave, { passive: true });

    return () => {
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerleave', onLeave);
    };
  }, [containerRef, cssPrefix, interactive]);

  const baseColor =
    variant === 'dark'
      ? interactive
        ? 'rgba(244, 244, 242, 0.035)'
        : 'rgba(244, 244, 242, 0.04)'
      : interactive
      ? 'rgba(13, 13, 13, 0.045)'
      : 'rgba(13, 13, 13, 0.05)';

  const spotlightColor =
    variant === 'dark' ? 'rgba(244, 244, 242, 0.11)' : 'rgba(13, 13, 13, 0.14)';

  const renderAnimatedText = (color: string) => (
    <div className="flex h-full w-full items-center justify-center px-4">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={label}
          initial={prefersReducedMotion ? { opacity: 1 } : { y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { y: -18, opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.38, ease: TRANSITION_EASE }}
          style={{ color }}
          className="block font-display text-[clamp(2.8rem,9.2vw,8.8rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.045em] whitespace-nowrap select-none"
        >
          {label}
        </motion.span>
      </AnimatePresence>
    </div>
  );

  const maskGradient = `radial-gradient(280px circle at var(--${cssPrefix}-mx, 50%) var(--${cssPrefix}-my, 50%), #000 0%, transparent 100%)`;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-reactive-watermark={cssPrefix}
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit] select-none"
    >
      <div
        ref={parallaxRef}
        className="relative h-full w-full will-change-transform"
      >
        {/* Base resting layer */}
        <div className="absolute inset-0">{renderAnimatedText(baseColor)}</div>

        {/* Radial cursor-spotlight reveal layer (desktop fine pointer only) */}
        {interactive && (
          <div
            ref={spotlightRef}
            style={{
              opacity: 0,
              maskImage: maskGradient,
              WebkitMaskImage: maskGradient,
              transition: 'opacity 0.25s ease',
            }}
            className="absolute inset-0 will-change-[opacity]"
          >
            {renderAnimatedText(spotlightColor)}
          </div>
        )}
      </div>
    </div>
  );
};
