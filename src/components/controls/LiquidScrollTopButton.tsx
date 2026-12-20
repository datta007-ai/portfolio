import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { MetalFx, useMetalBend } from 'metal-fx';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

const SUBSTACK_URL = 'https://haridatta.substack.com/';
const LINKEDIN_URL = 'https://www.linkedin.com/in/datta-ayyagari-6823022b7/';
const INSTAGRAM_URL = 'https://www.instagram.com/datta_ayyagari/';

interface LiquidScrollTopButtonProps {
  onClick: () => void;
  ariaLabel?: string;
  title?: string;
}

const CIRCLE_CLASS =
  'relative flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#0D0D0D] text-[#F4F4F2] shadow-[0_12px_28px_rgba(0,0,0,0.34)] transition-transform duration-200 motion-reduce:transition-none hover:scale-[1.04] cursor-pointer';

/**
 * Floating bottom-right horizontal cluster: Substack, LinkedIn, Instagram, and scroll-to-top (↑).
 * All four share the identical circular `metal-fx` WebGL liquid-metal treatment
 * (`variant="circle"`, `preset="silver"`, `theme="dark"`, `strength={0.75}`),
 * separate `useMetalBend` refs, clean WebGL2 fallback, and reduced-motion pause.
 */
export const LiquidScrollTopButton: React.FC<LiquidScrollTopButtonProps> = ({
  onClick,
  ariaLabel = 'Back to top',
  title = 'Back to top',
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isMounted, setIsMounted] = useState(false);
  const [isObstructed, setIsObstructed] = useState(false);

  const substackMetalRef = useRef<HTMLDivElement | null>(null);
  const linkedInMetalRef = useRef<HTMLDivElement | null>(null);
  const instagramMetalRef = useRef<HTMLDivElement | null>(null);
  const scrollTopMetalRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Fade out & disable pointer events when footer bottom bar or form action row nears bottom-right
  useEffect(() => {
    let rafId = 0;
    const checkObstruction = () => {
      rafId = 0;
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const targets = document.querySelectorAll<HTMLElement>(
        '[data-footer-bottom-bar], [data-form-actions]'
      );
      let blocked = false;
      targets.forEach((el) => {
        if (blocked) return;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const withinVertical = rect.top <= vh && rect.bottom >= vh - 120;
        const withinHorizontal = rect.right >= vw - 260;
        if (withinVertical && withinHorizontal) {
          blocked = true;
        }
      });
      setIsObstructed(blocked);
    };

    const scheduleCheck = () => {
      if (rafId === 0) rafId = window.requestAnimationFrame(checkObstruction);
    };

    checkObstruction();
    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('resize', scheduleCheck);
    };
  }, []);

  useMetalBend(substackMetalRef);
  useMetalBend(linkedInMetalRef);
  useMetalBend(instagramMetalRef);
  useMetalBend(scrollTopMetalRef);

  const paused = !isMounted || prefersReducedMotion || isObstructed;

  return (
    <div
      data-liquid-scroll-top=""
      data-obstructed={isObstructed ? 'true' : 'false'}
      aria-hidden={isObstructed}
      inert={isObstructed || undefined}
      className={`no-print fixed bottom-6 right-6 z-40 flex items-center gap-2.5 transition-opacity duration-200 motion-reduce:transition-none ${
        isObstructed ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <MetalFx
        ref={substackMetalRef}
        variant="circle"
        preset="silver"
        theme="dark"
        innerShadow
        strength={0.75}
        paused={paused}
        className="rounded-full"
      >
        <a
          href={SUBSTACK_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Substack writing"
          title="Substack"
          data-floating-social="substack"
          className={CIRCLE_CLASS}
        >
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-[14px] w-[14px]"
            aria-hidden="true"
          >
            <path d="M22.539 8.242H1.46V5.406h21.08v2.836zM1.46 10.812V24L12 18.11 22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.08V0z" />
          </svg>
        </a>
      </MetalFx>

      <MetalFx
        ref={linkedInMetalRef}
        variant="circle"
        preset="silver"
        theme="dark"
        innerShadow
        strength={0.75}
        paused={paused}
        className="rounded-full"
      >
        <a
          href={LINKEDIN_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn profile"
          title="LinkedIn"
          data-floating-social="linkedin"
          className={CIRCLE_CLASS}
        >
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-[15px] w-[15px]"
            aria-hidden="true"
          >
            <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.06 8.22C14.27 8.22 13.26 9.2 12.76 9.98V8.5H9.4C9.44 9.48 9.4 19.5 9.4 19.5H12.76V13.36C12.76 13.02 12.79 12.69 12.89 12.45C13.16 11.78 13.77 11.09 14.81 11.09C16.17 11.09 17.07 12.12 17.07 13.64V19.5H20.44V13.02Z" />
          </svg>
        </a>
      </MetalFx>

      <MetalFx
        ref={instagramMetalRef}
        variant="circle"
        preset="silver"
        theme="dark"
        innerShadow
        strength={0.75}
        paused={paused}
        className="rounded-full"
      >
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram profile"
          title="Instagram"
          data-floating-social="instagram"
          className={CIRCLE_CLASS}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-[15px] w-[15px]"
            aria-hidden="true"
          >
            <rect x="3" y="3" width="18" height="18" rx="5" ry="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
          </svg>
        </a>
      </MetalFx>

      <MetalFx
        ref={scrollTopMetalRef}
        variant="circle"
        preset="silver"
        theme="dark"
        innerShadow
        strength={0.75}
        paused={paused}
        className="rounded-full"
      >
        <button
          type="button"
          onClick={onClick}
          aria-label={ariaLabel}
          title={title}
          data-floating-scroll-top=""
          className={CIRCLE_CLASS}
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>
      </MetalFx>
    </div>
  );
};
