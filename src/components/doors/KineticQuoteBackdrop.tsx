import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface KineticQuoteBackdropProps {
  containerRef: React.RefObject<HTMLElement | null>;
  hidden?: boolean;
}

const TRACK_1_TEXT = 'Complexity is easy.  ·  Making it feel obvious is the craft.  — datta.';
const TRACK_2_TEXT = 'Making it feel obvious is the craft.  ·  Complexity is easy.  — datta.';

/**
 * Rotated, scroll-reactive dual-track Beth Ellen marquee positioned strictly behind the 4 Arched Doors.
 * - Pauses automatically when offscreen (ScrollTrigger) or when document.hidden.
 * - Renders a clean static 0.14-opacity architectural backdrop under prefers-reduced-motion.
 */
export const KineticQuoteBackdrop: React.FC<KineticQuoteBackdropProps> = ({
  containerRef,
  hidden = false,
}) => {
  const track1Ref = useRef<HTMLDivElement | null>(null);
  const track2Ref = useRef<HTMLDivElement | null>(null);
  const skewWrapRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const t1 = track1Ref.current;
    const t2 = track2Ref.current;
    const triggerEl = containerRef.current;
    const skewEl = skewWrapRef.current;
    if (!t1 || !t2 || !triggerEl || prefersReducedMotion) return;

    let inView = false;
    let settleTimer = 0;

    const tween1 = gsap.to(t1, {
      xPercent: -50,
      duration: 34,
      ease: 'none',
      repeat: -1,
      paused: true,
    });

    const tween2 = gsap.fromTo(
      t2,
      { xPercent: -50 },
      {
        xPercent: 0,
        duration: 42,
        ease: 'none',
        repeat: -1,
        paused: true,
      }
    );

    const syncPlayState = () => {
      const shouldPlay = inView && !document.hidden;
      if (shouldPlay) {
        tween1.play();
        tween2.play();
      } else {
        tween1.pause();
        tween2.pause();
      }
    };

    const easeBackToRest = () => {
      gsap.to([tween1, tween2], {
        timeScale: 1,
        duration: 0.6,
        ease: 'power2.out',
        overwrite: 'auto',
      });
      if (skewEl) {
        gsap.to(skewEl, {
          skewX: 0,
          duration: 0.6,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
    };

    const st = ScrollTrigger.create({
      trigger: triggerEl,
      start: 'top bottom',
      end: 'bottom top',
      onEnter: () => {
        inView = true;
        syncPlayState();
      },
      onEnterBack: () => {
        inView = true;
        syncPlayState();
      },
      onLeave: () => {
        inView = false;
        syncPlayState();
      },
      onLeaveBack: () => {
        inView = false;
        syncPlayState();
      },
      onUpdate: (self) => {
        if (!inView || document.hidden) return;
        const vel = self.getVelocity();
        if (Math.abs(vel) < 12) return;

        // Downward scroll boosts forward timeScale (up to ~2.4); upward reverses drift cleanly
        const normalized = Math.max(-1, Math.min(1, vel / 1800));
        const targetScale = normalized >= 0 ? 1 + normalized * 1.4 : -(0.85 + Math.abs(normalized) * 1.15);
        const targetSkew = Math.max(-2, Math.min(2, normalized * -2));

        gsap.to([tween1, tween2], {
          timeScale: targetScale,
          duration: 0.18,
          ease: 'power2.out',
          overwrite: 'auto',
        });
        if (skewEl) {
          gsap.to(skewEl, {
            skewX: targetSkew,
            duration: 0.2,
            ease: 'power2.out',
            overwrite: 'auto',
          });
        }

        if (settleTimer) window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(easeBackToRest, 140);
      },
    });

    // Sync immediately if already intersecting on mount
    if (st.isActive) {
      inView = true;
      syncPlayState();
    }

    document.addEventListener('visibilitychange', syncPlayState);

    return () => {
      if (settleTimer) window.clearTimeout(settleTimer);
      document.removeEventListener('visibilitychange', syncPlayState);
      st.kill();
      tween1.kill();
      tween2.kill();
    };
  }, [containerRef, prefersReducedMotion]);

  return (
    <div
      aria-hidden="true"
      data-kinetic-quote-backdrop=""
      style={{
        maskImage: 'linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%)',
      }}
      className={`pointer-events-none absolute inset-0 z-[1] flex flex-col items-center justify-center overflow-hidden select-none transition-opacity duration-300 ${
        hidden ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div
        style={{ transform: 'rotate(-3.5deg) scale(1.08)' }}
        className="flex w-full flex-col gap-6 sm:gap-10 -translate-y-4 sm:-translate-y-6"
      >
        <div ref={skewWrapRef} className="flex flex-col gap-6 sm:gap-10 will-change-transform">
          {/* Track 1 — Primary (drifting left) */}
          <div className="w-full overflow-hidden">
            <div
              ref={track1Ref}
              className="flex w-max items-center font-hand whitespace-nowrap leading-[1.25] text-[2.1rem] sm:text-[clamp(2.6rem,6vw,5.4rem)] will-change-transform"
              style={{
                color: prefersReducedMotion ? 'rgba(13, 13, 13, 0.14)' : undefined,
              }}
            >
              {[0, 1].map((group) => (
                <div
                  key={group}
                  className={`flex shrink-0 items-center ${
                    prefersReducedMotion
                      ? ''
                      : 'text-[rgba(13,13,13,0.14)] sm:text-[rgba(13,13,13,0.18)]'
                  }`}
                >
                  <span className="pr-14 sm:pr-20">{TRACK_1_TEXT}</span>
                  <span className="pr-14 sm:pr-20">{TRACK_1_TEXT}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Track 2 — Secondary (drifting slower right, softer) */}
          <div className="w-full overflow-hidden translate-y-2 sm:translate-y-4">
            <div
              ref={track2Ref}
              className="flex w-max items-center font-hand whitespace-nowrap leading-[1.25] text-[2.1rem] sm:text-[clamp(2.6rem,6vw,5.4rem)] will-change-transform"
              style={{
                color: prefersReducedMotion ? 'rgba(13, 13, 13, 0.14)' : undefined,
              }}
            >
              {[0, 1].map((group) => (
                <div
                  key={group}
                  className={`flex shrink-0 items-center ${
                    prefersReducedMotion
                      ? ''
                      : 'text-[rgba(13,13,13,0.09)] sm:text-[rgba(13,13,13,0.11)]'
                  }`}
                >
                  <span className="pr-14 sm:pr-20">{TRACK_2_TEXT}</span>
                  <span className="pr-14 sm:pr-20">{TRACK_2_TEXT}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
