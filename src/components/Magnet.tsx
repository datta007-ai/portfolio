import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

interface MagnetProps {
  children: React.ReactNode;
  padding?: number;
  strength?: number;
  disabled?: boolean;
  className?: string;
}

/**
 * On-demand damped spring magnetic cursor follower.
 * Sleeps completely (zero active rAF callbacks) once settled near target or when tab is hidden.
 */
export const Magnet: React.FC<MagnetProps> = ({
  children,
  padding = 220,
  strength = 3,
  disabled = false,
  className = '',
}) => {
  const magnetRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [isTouchOnly, setIsTouchOnly] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;
    setIsTouchOnly(coarse && !fine);
  }, []);

  const isDisabled = disabled || prefersReducedMotion || isTouchOnly;

  useEffect(() => {
    const inner = innerRef.current;
    if (!inner) return;

    if (isDisabled) {
      inner.style.transform = 'translate3d(0px, 0px, 0)';
      return;
    }

    let curX = 0;
    let curY = 0;
    let velX = 0;
    let velY = 0;
    let targetX = 0;
    let targetY = 0;
    let rafId: number | null = null;
    let lastTs = 0;

    const STIFFNESS = 0.095;
    const DAMPING = 0.78;
    const EPSILON = 0.025;

    const step = (ts: number) => {
      if (document.hidden) {
        rafId = null;
        return;
      }

      const dtScale = lastTs ? Math.min(2, Math.max(0.5, (ts - lastTs) / 16.67)) : 1;
      lastTs = ts;

      const forceX = (targetX - curX) * STIFFNESS * dtScale;
      const forceY = (targetY - curY) * STIFFNESS * dtScale;

      velX = (velX + forceX) * Math.pow(DAMPING, dtScale);
      velY = (velY + forceY) * Math.pow(DAMPING, dtScale);

      curX += velX;
      curY += velY;

      const settled =
        Math.abs(targetX - curX) < EPSILON &&
        Math.abs(targetY - curY) < EPSILON &&
        Math.abs(velX) < EPSILON &&
        Math.abs(velY) < EPSILON;

      if (settled) {
        curX = targetX;
        curY = targetY;
        velX = 0;
        velY = 0;
        inner.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0)`;
        rafId = null;
        lastTs = 0;
        return;
      }

      inner.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0)`;
      rafId = window.requestAnimationFrame(step);
    };

    const kick = () => {
      if (document.hidden) return;
      if (rafId === null) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(step);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const el = magnetRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const distX = Math.abs(e.clientX - centerX);
      const distY = Math.abs(e.clientY - centerY);

      if (distX < rect.width / 2 + padding && distY < rect.height / 2 + padding) {
        targetX = Math.max(-42, Math.min(42, (e.clientX - centerX) / strength));
        targetY = Math.max(-22, Math.min(22, (e.clientY - centerY) / strength));
      } else {
        targetX = 0;
        targetY = 0;
      }
      kick();
    };

    const handleReset = () => {
      targetX = 0;
      targetY = 0;
      kick();
    };

    const handleVisibility = () => {
      if (document.hidden && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
        lastTs = 0;
      } else if (!document.hidden && (curX !== targetX || curY !== targetY)) {
        kick();
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handleReset);
    window.addEventListener('blur', handleReset);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handleReset);
      window.removeEventListener('blur', handleReset);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isDisabled, padding, strength]);

  return (
    <div ref={magnetRef} className={className}>
      <div ref={innerRef} style={{ willChange: isDisabled ? 'auto' : 'transform' }}>
        {children}
      </div>
    </div>
  );
};
