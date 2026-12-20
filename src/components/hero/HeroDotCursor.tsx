import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface HeroDotCursorProps {
  targetRef: React.RefObject<HTMLElement | null>;
}

/**
 * Crisp 12px solid dot cursor scoped strictly to `#hero` on fine-pointer desktop devices.
 * Uses `#F6F7F4` + `mix-blend-mode: difference` so it flips cleanly between Ink on Chalk
 * and Chalk over dark PortraitMatrix / Hire Me button.
 */
export const HeroDotCursor: React.FC<HeroDotCursorProps> = ({ targetRef }) => {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const dot = dotRef.current;
    const zone = targetRef.current;
    if (!dot || !zone || prefersReducedMotion) return;

    const isFinePointer =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: fine)').matches;

    if (!isFinePointer) return;

    gsap.set(dot, { xPercent: -50, yPercent: -50, scale: 0, opacity: 0 });

    const xTo = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3.out' });
    const yTo = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3.out' });

    let inside = false;
    let hoveringInteractive = false;

    const isInteractive = (el: EventTarget | null): boolean => {
      if (!(el instanceof Element)) return false;
      return Boolean(el.closest('a, button, [role="button"], input, textarea, [data-flipbook-trigger]'));
    };

    const setScale = () => {
      gsap.to(dot, {
        scale: inside ? (hoveringInteractive ? 1.85 : 1) : 0,
        opacity: inside ? 1 : 0,
        duration: 0.18,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      inside = true;
      gsap.set(dot, { x: e.clientX, y: e.clientY });
      hoveringInteractive = isInteractive(e.target);
      setScale();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      if (!inside) {
        inside = true;
        gsap.set(dot, { x: e.clientX, y: e.clientY });
      }
      xTo(e.clientX);
      yTo(e.clientY);
      const nextInteractive = isInteractive(e.target);
      if (nextInteractive !== hoveringInteractive) {
        hoveringInteractive = nextInteractive;
        setScale();
      }
    };

    const onLeave = () => {
      inside = false;
      hoveringInteractive = false;
      setScale();
    };

    zone.addEventListener('pointerenter', onEnter);
    zone.addEventListener('pointermove', onMove, { passive: true });
    zone.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);

    return () => {
      zone.removeEventListener('pointerenter', onEnter);
      zone.removeEventListener('pointermove', onMove);
      zone.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
    };
  }, [targetRef, prefersReducedMotion]);

  if (prefersReducedMotion) return null;

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      data-hero-dot-cursor=""
      className="pointer-events-none fixed left-0 top-0 z-50 hidden h-3 w-3 rounded-full bg-[#F6F7F4] mix-blend-difference md:block will-change-transform"
    />
  );
};
