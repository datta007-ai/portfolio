import React, { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

interface ScrollNameBackdropProps {
  paused?: boolean;
}

const TRACK_TEXT = 'DATTA AYYAGARI · UI/UX DESIGNER · DATA ANALYST · AI ENGINEER · ';

export const ScrollNameBackdrop: React.FC<ScrollNameBackdropProps> = ({ paused = false }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const topTrackRef = useRef<HTMLDivElement | null>(null);
  const bottomTrackRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef<boolean>(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const topEl = topTrackRef.current;
    const bottomEl = bottomTrackRef.current;
    if (!topEl || !bottomEl) return;

    if (prefersReducedMotion) {
      topEl.style.transform = 'translate3d(-8%, 0, 0)';
      bottomEl.style.transform = 'translate3d(-18%, 0, 0)';
      return;
    }

    let rafId = 0;

    const applyTransform = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));

      // Top track slides left as user scrolls down; bottom track slides right
      const travelPx = Math.round(progress * 680);
      topEl.style.transform = `translate3d(${-travelPx}px, 0, 0)`;
      bottomEl.style.transform = `translate3d(${travelPx - 680}px, 0, 0)`;
    };

    const scheduleUpdate = () => {
      if (rafId !== 0 || pausedRef.current) return;
      rafId = window.requestAnimationFrame(applyTransform);
    };

    applyTransform();
    if (paused) return;

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [prefersReducedMotion, paused]);

  return (
    <div
      aria-hidden="true"
      data-scroll-name-backdrop=""
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden select-none flex flex-col justify-between py-[12vh] opacity-[0.07]"
    >
      {/* Upper Track — Slides Left on Scroll */}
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

      {/* Lower Track — Slides Right on Scroll */}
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
