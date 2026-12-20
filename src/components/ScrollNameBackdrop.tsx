import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface ScrollNameBackdropProps {
  paused?: boolean;
}

const TRACK_TEXT = 'DATTA AYYAGARI · UI/UX DESIGNER · DATA ANALYST · AI ENGINEER · ';

export const ScrollNameBackdrop: React.FC<ScrollNameBackdropProps> = ({ paused = false }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const topTrackRef = useRef<HTMLDivElement | null>(null);
  const bottomTrackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const topEl = topTrackRef.current;
    const bottomEl = bottomTrackRef.current;
    if (!topEl || !bottomEl) return;

    if (prefersReducedMotion || paused) {
      gsap.set(topEl, { x: '-8%', y: 0 });
      gsap.set(bottomEl, { x: '-18%', y: 0 });
      return;
    }

    // Routed cleanly through App's single GSAP ticker + Lenis ScrollTrigger loop
    // Combines opposite horizontal tracks with slower ambient vertical depth parallax (Z-depth behind portrait)
    const setTopX = gsap.quickSetter(topEl, 'x', 'px');
    const setTopY = gsap.quickSetter(topEl, 'y', 'px');
    const setBottomX = gsap.quickSetter(bottomEl, 'x', 'px');
    const setBottomY = gsap.quickSetter(bottomEl, 'y', 'px');

    const st = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        const travelPx = p * 680;
        setTopX(-travelPx);
        setTopY(-p * 34);
        setBottomX(travelPx - 680);
        setBottomY(-p * 22);
      },
    });

    const p0 = st.progress;
    setTopX(-p0 * 680);
    setTopY(-p0 * 34);
    setBottomX(p0 * 680 - 680);
    setBottomY(-p0 * 22);

    return () => {
      st.kill();
    };
  }, [prefersReducedMotion, paused]);

  return (
    <div
      aria-hidden="true"
      data-scroll-name-backdrop=""
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden select-none flex flex-col justify-between py-[12vh] opacity-[0.07]"
    >
      {/* Upper Track — Slides Left + Slow Vertical Depth on Scroll */}
      <div className="w-full overflow-hidden">
        <div
          ref={topTrackRef}
          style={{ willChange: prefersReducedMotion ? undefined : 'transform' }}
          className="flex w-max font-display text-[clamp(48px,8.5vw,124px)] font-black uppercase tracking-[-0.04em] leading-none whitespace-nowrap text-[var(--ink)]"
        >
          <span>{TRACK_TEXT.repeat(3)}</span>
          <span>{TRACK_TEXT.repeat(3)}</span>
        </div>
      </div>

      {/* Lower Track — Slides Right + Slow Vertical Depth on Scroll */}
      <div className="w-full overflow-hidden">
        <div
          ref={bottomTrackRef}
          style={{ willChange: prefersReducedMotion ? undefined : 'transform' }}
          className="flex w-max font-display text-[clamp(48px,8.5vw,124px)] font-black uppercase tracking-[-0.04em] leading-none whitespace-nowrap text-[var(--ink)]"
        >
          <span>{TRACK_TEXT.repeat(3)}</span>
          <span>{TRACK_TEXT.repeat(3)}</span>
        </div>
      </div>
    </div>
  );
};
