import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

function isTouchOnlyDevice(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(pointer: coarse) and (not (pointer: fine))').matches;
}

/**
 * Applies damped cursor pull (±maxPull px) via gsap.quickTo on desktop pointers.
 * Disabled automatically on coarse-touch devices and prefers-reduced-motion.
 */
export function useMagneticDraft<T extends HTMLElement>(
  ref: React.RefObject<T | null>,
  maxPull = 5,
  disabled = false
): void {
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (disabled || prefersReducedMotion || isTouchOnlyDevice()) {
      gsap.set(el, { x: 0, y: 0 });
      return;
    }

    const qx = gsap.quickTo(el, 'x', { duration: 0.34, ease: 'power3.out' });
    const qy = gsap.quickTo(el, 'y', { duration: 0.34, ease: 'power3.out' });

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
      qx(nx * maxPull);
      qy(ny * maxPull);
    };

    const onPointerLeave = () => {
      qx(0);
      qy(0);
    };

    el.addEventListener('pointermove', onPointerMove, { passive: true });
    el.addEventListener('pointerleave', onPointerLeave, { passive: true });
    el.addEventListener('blur', onPointerLeave, { passive: true });

    return () => {
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', onPointerLeave);
      el.removeEventListener('blur', onPointerLeave);
      gsap.set(el, { clearProps: 'x,y' });
    };
  }, [ref, maxPull, disabled, prefersReducedMotion]);
}

interface SplitCoordinateHeadlineProps {
  coordinate: string;
  eyebrow: string;
  lines: readonly (string | undefined)[];
  immediateReady?: boolean;
  as?: 'h1' | 'h2';
  className?: string;
  eyebrowClassName?: string;
  headingClassName?: string;
  lineClassNames?: readonly string[];
}

/**
 * Coordinate section header with monochrome ink index tick snapping from the left
 * and masked headline lines gliding up (yPercent: 100 -> 0) over 0.35s on entry.
 */
export const SplitCoordinateHeadline: React.FC<SplitCoordinateHeadlineProps> = ({
  coordinate,
  eyebrow,
  lines,
  immediateReady,
  as = 'h2',
  className = '',
  eyebrowClassName = '',
  headingClassName = '',
  lineClassNames = [],
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const tickRef = useRef<HTMLSpanElement | null>(null);
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const validLines = lines.filter((l): l is string => Boolean(l));
  const HeadingTag = as;
  const lineSignature = `${coordinate}|${validLines.join('|')}`;

  useEffect(() => {
    const root = rootRef.current;
    const tick = tickRef.current;
    const targets = lineRefs.current.filter((el): el is HTMLSpanElement => Boolean(el));
    if (!root || targets.length === 0) return;

    if (prefersReducedMotion) {
      if (tick) gsap.set(tick, { clearProps: 'transform,opacity' });
      gsap.set(targets, { clearProps: 'transform,opacity' });
      return;
    }

    if (immediateReady === false) {
      return;
    }

    let triggered = false;
    let st: ScrollTrigger | null = null;
    let tl: gsap.core.Timeline | null = null;

    const play = () => {
      if (triggered) return;
      triggered = true;
      tl?.kill();
      tl = gsap.timeline({
        onComplete: () => {
          if (tick) gsap.set(tick, { clearProps: 'transform' });
          gsap.set(targets, { clearProps: 'transform' });
        },
      });
      if (tick) {
        tl.fromTo(
          tick,
          { scaleX: 0, x: -8 },
          { scaleX: 1, x: 0, duration: 0.28, ease: 'power3.out' },
          0
        );
      }
      tl.fromTo(
        targets,
        { yPercent: 100 },
        {
          yPercent: 0,
          duration: 0.36,
          stagger: 0.06,
          ease: 'power3.out',
        },
        0.04
      );
    };

    if (immediateReady === true) {
      play();
    } else {
      const rect = root.getBoundingClientRect();
      if (rect.top <= (window.innerHeight || 900) * 0.94) {
        play();
      } else {
        st = ScrollTrigger.create({
          trigger: root,
          start: 'top 92%',
          once: true,
          onEnter: play,
          onEnterBack: play,
        });
      }
    }

    return () => {
      st?.kill();
      tl?.kill();
      if (tick) gsap.set(tick, { clearProps: 'transform' });
      gsap.set(targets, { clearProps: 'transform' });
    };
  }, [prefersReducedMotion, immediateReady, lineSignature]);

  return (
    <div ref={rootRef} className={className} data-coordinate-header={coordinate}>
      {eyebrow && (
        <p
          className={`inline-flex items-center gap-2 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.18em] ${eyebrowClassName}`}
        >
          <span
            ref={tickRef}
            aria-hidden="true"
            className="inline-block h-[2px] w-3 origin-left bg-[var(--ink)]"
          />
          <span className="text-[var(--ink)]">{coordinate} //</span>
          <span>{eyebrow}</span>
        </p>
      )}

      <HeadingTag className={headingClassName}>
        {validLines.map((line, idx) => (
          <span key={idx} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
            <span
              ref={(el) => {
                lineRefs.current[idx] = el;
              }}
              className={`block will-change-transform ${lineClassNames[idx] ?? ''}`}
            >
              {line}
            </span>
          </span>
        ))}
      </HeadingTag>
    </div>
  );
};

/**
 * Plain numeric proxy odometer driven by a single gsap.to() tween once per reveal.
 */
export const MonospaceOdometer: React.FC<{
  target: number;
  suffix?: string;
  prefix?: string;
  active: boolean;
  className?: string;
}> = ({ target, suffix = '', prefix = '', active, className = '' }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const numRef = useRef<HTMLSpanElement | null>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const hasPlayedRef = useRef(false);

  useEffect(() => {
    const el = numRef.current;
    if (!el) return;

    if (prefersReducedMotion) {
      el.textContent = `${prefix}${target}${suffix}`;
      return;
    }

    if (!active) {
      hasPlayedRef.current = false;
      return;
    }

    if (hasPlayedRef.current) return;
    hasPlayedRef.current = true;

    tweenRef.current?.kill();
    const proxy = { val: 0 };
    el.textContent = `${prefix}0${suffix}`;
    tweenRef.current = gsap.to(proxy, {
      val: target,
      duration: 0.55,
      ease: 'power2.out',
      onUpdate: () => {
        if (numRef.current) {
          numRef.current.textContent = `${prefix}${Math.round(proxy.val)}${suffix}`;
        }
      },
      onComplete: () => {
        if (numRef.current) {
          numRef.current.textContent = `${prefix}${target}${suffix}`;
        }
      },
    });

    return () => {
      tweenRef.current?.kill();
    };
  }, [active, target, prefix, suffix, prefersReducedMotion]);

  return (
    <span ref={numRef} className={`font-mono-tech tabular-nums ${className}`}>
      {prefix}
      {target}
      {suffix}
    </span>
  );
};
