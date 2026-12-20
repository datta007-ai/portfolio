'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export interface PortraitReactionProps {
  src?: string;
  alt?: string;
  reactionActive?: boolean;
  paused?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export function PortraitReactionRig({
  src = '/images/datta-cutout.png',
  alt = 'Datta Ayyagari portrait',
  reactionActive = false,
  paused = false,
  className = '',
  children,
}: PortraitReactionProps) {
  const rigRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [blink, setBlink] = useState(false);

  // Subtle interval blink micro-swap (pauses when off-screen, modal-locked, or under reduced motion)
  useEffect(() => {
    if (prefersReducedMotion || paused) {
      setBlink(false);
      return;
    }

    let timeoutId = 0;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setBlink(true);
      timeoutId = window.setTimeout(() => setBlink(false), 140);
    }, 4200);

    return () => {
      window.clearInterval(timer);
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, [prefersReducedMotion, paused]);

  // Subtle 2-3px spring nod triggered when Hire Me is hovered or Web3Forms submits
  useEffect(() => {
    const el = rigRef.current;
    if (!el || prefersReducedMotion || !reactionActive) return;

    const tween = gsap.fromTo(
      el,
      { y: 0, scaleY: 1 },
      {
        y: -3,
        scaleY: 1.012,
        duration: 0.22,
        yoyo: true,
        repeat: 1,
        ease: 'power2.out',
        clearProps: 'transform',
      }
    );

    return () => {
      tween.kill();
    };
  }, [reactionActive, prefersReducedMotion]);

  const blinkFilter = prefersReducedMotion
    ? undefined
    : blink
    ? 'brightness(0.97) contrast(1.08)'
    : 'contrast(1.05)';

  return (
    <div
      ref={rigRef}
      className={`portrait-rig ${className}`.trim()}
      data-reacting={reactionActive ? 'true' : 'false'}
      data-blink={blink ? 'true' : 'false'}
    >
      {children ? (
        <div
          className="relative h-full w-full"
          style={{
            filter: blinkFilter,
            transition: prefersReducedMotion ? undefined : 'filter 120ms ease',
          }}
        >
          {children}
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          draggable={false}
          className="portrait-rig__img"
          style={{
            filter: blinkFilter,
            transition: prefersReducedMotion ? undefined : 'filter 120ms ease',
          }}
        />
      )}
    </div>
  );
}

const RULER_STOPS = [
  { id: 'hero', label: '01 / HERO' },
  { id: 'work', label: '02 / WORK' },
  { id: 'proof', label: '03 / PROOF' },
  { id: 'contact', label: '04 / CONTACT' },
] as const;

export function ScrollProgressHairline() {
  const barRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = barRef.current;
    if (!el || prefersReducedMotion) return;

    const st = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        el.style.transform = `scaleX(${self.progress.toFixed(4)})`;
      },
    });
    return () => {
      st.kill();
    };
  }, [prefersReducedMotion]);

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      data-scroll-progress-hairline=""
      style={{ transform: 'scaleX(0)' }}
      className="no-print pointer-events-none fixed left-0 right-0 top-0 z-50 h-[1.5px] origin-left bg-[#0D0D0D] will-change-transform"
    />
  );
}

export function BlueprintRuler() {
  const [activeId, setActiveId] = useState<string>('hero');
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const gliderRef = useRef<HTMLSpanElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) {
      if (typeof IntersectionObserver === 'undefined') return;
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && entry.target.id) {
              setActiveId(entry.target.id);
            }
          });
        },
        { rootMargin: '-35% 0px -45% 0px', threshold: 0.05 }
      );
      RULER_STOPS.forEach((stop) => {
        const el = document.getElementById(stop.id);
        if (el) io.observe(el);
      });
      return () => io.disconnect();
    }

    // Reuses App's single master Lenis -> ScrollTrigger.update bridge without spawning duplicate smooth scrollers
    const triggers = RULER_STOPS.map((stop, idx) => {
      const section = document.getElementById(stop.id);
      const tickEl = itemRefs.current[idx];
      if (!section || !tickEl) return null;

      return ScrollTrigger.create({
        trigger: section,
        start: 'top center',
        end: 'bottom center',
        invalidateOnRefresh: true,
        onEnter: () => setActiveId(stop.id),
        onEnterBack: () => setActiveId(stop.id),
        onUpdate: (self) => {
          const scale = 0.35 + self.progress * 0.65;
          tickEl.style.setProperty('--tick-scale', scale.toFixed(2));
        },
      });
    });

    const raf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(raf);
      triggers.forEach((t) => t?.kill());
    };
  }, [prefersReducedMotion]);

  // Glide single monochrome indicator cleanly along the rail on section boundary changes
  useLayoutEffect(() => {
    const glider = gliderRef.current;
    const idx = RULER_STOPS.findIndex((s) => s.id === activeId);
    const activeEl = itemRefs.current[idx >= 0 ? idx : 0];
    if (!glider || !activeEl) return;

    const targetY =
      activeEl.offsetTop + Math.max(0, (activeEl.offsetHeight - glider.offsetHeight) / 2);

    if (prefersReducedMotion) {
      gsap.set(glider, { y: targetY });
      return;
    }

    gsap.to(glider, {
      y: targetY,
      duration: 0.34,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }, [activeId, prefersReducedMotion]);

  return (
    <aside
      className="blueprint-ruler no-print"
      data-blueprint-ruler=""
      data-over-dark={activeId === 'contact' || activeId === 'work' ? 'true' : 'false'}
      aria-hidden="true"
    >
      <div className="relative flex flex-col gap-[14px]">
        <span
          ref={gliderRef}
          data-ruler-glider=""
          aria-hidden="true"
          className="blueprint-ruler__glider"
        />
        {RULER_STOPS.map((stop, idx) => (
          <div
            key={stop.id}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            data-ruler-stop={stop.id}
            className="blueprint-ruler__item"
            data-active={activeId === stop.id ? 'true' : 'false'}
          >
            <span className="blueprint-ruler__label">{stop.label}</span>
            <span className="blueprint-ruler__tick" />
          </div>
        ))}
      </div>
    </aside>
  );
}

export function ReplayIntroTrigger({
  onReplay,
  label = 'Replay Intro',
  ariaLabel = 'Replay ID card intro',
}: {
  onReplay: () => void;
  label?: string;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      onClick={onReplay}
      aria-label={ariaLabel}
      data-replay-intro-trigger=""
      className="rounded-full border border-[var(--bp-line)] bg-[var(--surface-card)] px-3.5 py-1.5 font-mono-tech text-xs font-medium text-[var(--ink)] transition hover:border-[var(--ink)] hover:text-[var(--ink)] cursor-pointer"
    >
      {label}
    </button>
  );
}
