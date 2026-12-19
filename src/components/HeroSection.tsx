import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { portfolioProfile } from '../data/portfolioProfile';
import { translations, LanguageMode } from '../data/translations';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { HeroDotMatrix } from './HeroDotMatrix';
import { RoleFlipbook } from './hero/RoleFlipbook';
import { VideoBackground } from './VideoBackground';
import { PortraitReactionRig } from './PortfolioMotionPolish';

interface HeroSectionProps {
  lang: LanguageMode;
  theme?: 'light' | 'dark';
  introDismissed: boolean;
  revealKey?: number;
  paused?: boolean;
  reactionActive?: boolean;
  onHireHoverChange?: (hovered: boolean) => void;
  onOpenAbilityCard: () => void;
  onNavigateSection: (target: 'doors' | 'contact' | 'work') => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  lang,
  theme = 'light',
  introDismissed,
  revealKey = 0,
  paused = false,
  reactionActive = false,
  onHireHoverChange,
  onOpenAbilityCard,
  onNavigateSection,
}) => {
  const heroRef = useRef<HTMLElement | null>(null);
  const headlineRef = useRef<HTMLDivElement | null>(null);
  const portraitWrapRef = useRef<HTMLDivElement | null>(null);
  const portraitRevealRef = useRef<HTMLDivElement | null>(null);
  const portraitBoxRef = useRef<HTMLDivElement | null>(null);
  const headLayerRef = useRef<HTMLImageElement | null>(null);
  const torsoLayerRef = useRef<HTMLImageElement | null>(null);
  const torsoCavityRef = useRef<SVGSVGElement | null>(null);

  const prefersReducedMotion = usePrefersReducedMotion();
  const profile = portfolioProfile;
  const heroExtT = translations[lang].heroExt;

  const [isTouchOnly] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(pointer: coarse) and (not (pointer: fine))').matches;
  });
  const [heroInView, setHeroInView] = useState(true);
  const heroInViewRef = useRef<boolean>(true);
  const hoveredRef = useRef<boolean>(false);
  const nodOffsetRef = useRef<number>(0);
  const kickParallaxRef = useRef<() => void>(() => {});
  const nodTimerRef = useRef<number>(0);
  const pausedRef = useRef<boolean>(paused);
  pausedRef.current = paused;

  // Cursor-reactive layered 3D head/shoulder tracking disabled cleanly on touch & reduced motion
  const motionDisabled = prefersReducedMotion || isTouchOnly;

  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        heroInViewRef.current = visible;
        setHeroInView(visible);
      },
      { threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Cursor-reactive layered portrait tracking:
  // - Deadzone (0.06) around center + normalized [-1, 1] pointer vector
  // - Smooth 0.15 stiffness damping
  // - Head layer 1.2x (max +-12px X, +-8px Y, +-3deg rotateY, +-2deg rotateX)
  // - Torso/sweater layer 0.6x (max +-6px X, +-4px Y, +-1.5deg rotateY, +-1deg rotateX)
  // - Hover/click micro-nod + subtle 1.015 scale inside perspective(900px) anchored at bottom center
  useEffect(() => {
    const headEl = headLayerRef.current;
    const torsoEl = torsoLayerRef.current;
    const boxEl = portraitBoxRef.current;
    if (!headEl || !torsoEl || !boxEl) return;

    if (motionDisabled || paused || !heroInView) {
      headEl.style.transform = '';
      torsoEl.style.transform = '';
      boxEl.style.transform = '';
      return;
    }

    const DEADZONE = 0.06;
    const STIFFNESS = 0.15;

    let targetNx = 0;
    let targetNy = 0;
    let curNx = 0;
    let curNy = 0;
    let curScale = 1;
    let curNod = 0;
    let rafId = 0;

    const applyDeadzone = (raw: number): number => {
      const abs = Math.abs(raw);
      if (abs <= DEADZONE) return 0;
      const rescaled = (abs - DEADZONE) / (1 - DEADZONE);
      return Math.sign(raw) * Math.min(1, rescaled);
    };

    const tick = () => {
      rafId = 0;
      const targetScale = hoveredRef.current ? 1.015 : 1;
      const targetNod = nodOffsetRef.current;

      curNx += (targetNx - curNx) * STIFFNESS;
      curNy += (targetNy - curNy) * STIFFNESS;
      curScale += (targetScale - curScale) * 0.16;
      curNod += (targetNod - curNod) * 0.24;

      const settled =
        Math.abs(targetNx - curNx) < 0.004 &&
        Math.abs(targetNy - curNy) < 0.004 &&
        Math.abs(targetScale - curScale) < 0.0005 &&
        Math.abs(targetNod - curNod) < 0.05;

      if (settled) {
        curNx = targetNx;
        curNy = targetNy;
        curScale = targetScale;
        curNod = targetNod;
      }

      // Base vector gives Head 1.2x (= +-12px X, +-8px Y, +-3deg Y, +-2deg X) & Torso 0.6x (= +-6px X, +-4px Y)
      const headX = curNx * 12;
      const headY = curNy * 8 + curNod;
      const headRy = curNx * 3;
      const headRx = -curNy * 2;

      const torsoX = curNx * 6;
      const torsoY = curNy * 4;
      const torsoRy = curNx * 1.5;
      const torsoRx = -curNy * 1;

      headEl.style.transform =
        curNx === 0 && curNy === 0 && curNod === 0
          ? ''
          : `perspective(900px) translate3d(${headX.toFixed(2)}px, ${headY.toFixed(2)}px, 0) rotateY(${headRy.toFixed(2)}deg) rotateX(${headRx.toFixed(2)}deg)`;

      const torsoTransform =
        curNx === 0 && curNy === 0
          ? ''
          : `perspective(900px) translate3d(${torsoX.toFixed(2)}px, ${torsoY.toFixed(2)}px, 0) rotateY(${torsoRy.toFixed(2)}deg) rotateX(${torsoRx.toFixed(2)}deg)`;

      torsoEl.style.transform = torsoTransform;
      if (torsoCavityRef.current) torsoCavityRef.current.style.transform = torsoTransform;

      boxEl.style.transform = curScale === 1 ? '' : `scale(${curScale.toFixed(4)})`;

      if (!settled) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const kick = () => {
      if (rafId === 0) rafId = window.requestAnimationFrame(tick);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (document.hidden || pausedRef.current || !heroInViewRef.current) return;
      const rawX = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth - 0.5) * 2));
      const rawY = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight - 0.5) * 2));
      targetNx = applyDeadzone(rawX);
      targetNy = applyDeadzone(rawY);
      kick();
    };

    const handleReset = () => {
      targetNx = 0;
      targetNy = 0;
      hoveredRef.current = false;
      kick();
    };

    kickParallaxRef.current = kick;
    kick();

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handleReset);
    window.addEventListener('blur', handleReset);

    return () => {
      kickParallaxRef.current = () => {};
      if (nodTimerRef.current) window.clearTimeout(nodTimerRef.current);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handleReset);
      window.removeEventListener('blur', handleReset);
    };
  }, [motionDisabled, paused, heroInView]);

  const triggerNodReaction = () => {
    if (motionDisabled) return;
    if (nodTimerRef.current) window.clearTimeout(nodTimerRef.current);
    nodOffsetRef.current = 3.5;
    kickParallaxRef.current();
    nodTimerRef.current = window.setTimeout(() => {
      nodOffsetRef.current = 0;
      kickParallaxRef.current();
    }, 170);
  };

  // Hero portrait & headline entrance reveal after intro dismissal (0.95s, cubic-bezier(0.22, 1, 0.36, 1))
  useEffect(() => {
    const pEl = portraitRevealRef.current;
    const hEl = headlineRef.current;
    if (prefersReducedMotion) {
      if (pEl) {
        pEl.style.transition = '';
        pEl.style.opacity = '1';
        pEl.style.transform = '';
      }
      if (hEl) {
        hEl.style.transition = '';
        hEl.style.opacity = '1';
        hEl.style.transform = '';
      }
      return;
    }
    if (!introDismissed) return;

    if (pEl) {
      pEl.style.transition = 'none';
      pEl.style.opacity = '0';
      pEl.style.transform = 'translate3d(0, 28px, 0) scale(0.97)';
    }
    if (hEl) {
      hEl.style.transition = 'none';
      hEl.style.opacity = '0';
      hEl.style.transform = 'translate3d(0, 20px, 0)';
    }

    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        if (pEl) {
          pEl.style.transition =
            'transform 0.95s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.95s cubic-bezier(0.22, 1, 0.36, 1)';
          pEl.style.opacity = '1';
          pEl.style.transform = 'translate3d(0, 0, 0) scale(1)';
        }
        if (hEl) {
          hEl.style.transition =
            'transform 0.78s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.78s cubic-bezier(0.22, 1, 0.36, 1)';
          hEl.style.opacity = '1';
          hEl.style.transform = 'translate3d(0, 0, 0)';
        }
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [introDismissed, revealKey, prefersReducedMotion]);

  // Dynamically load GSAP ScrollTrigger parallax strictly after IntroGate dismisses
  useEffect(() => {
    if (prefersReducedMotion || !introDismissed || !heroRef.current || !portraitWrapRef.current) return;
    let cancelled = false;
    let revertFn: (() => void) | null = null;
    const raf = window.requestAnimationFrame(() => {
      void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(
        ([{ default: gsapMod }, { ScrollTrigger: ScrollTriggerMod }]) => {
          if (cancelled || !heroRef.current || !portraitWrapRef.current) return;
          gsapMod.registerPlugin(ScrollTriggerMod);
          const ctx = gsapMod.context(() => {
            gsapMod.to(portraitWrapRef.current, {
              x: -28,
              y: 18,
              ease: 'none',
              scrollTrigger: {
                trigger: heroRef.current,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
              },
            });
          }, heroRef);
          revertFn = () => ctx.revert();
        }
      );
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      revertFn?.();
    };
  }, [introDismissed, prefersReducedMotion]);

  return (
    <div id="hero" className="relative">
      <section
        id="home"
        ref={heroRef}
        className="hero-ref-surface relative z-20 min-h-[100dvh] lg:h-[100dvh] w-full overflow-hidden rounded-b-[2rem] text-[var(--ink)]"
      >
      {/* Ambient Full-Bleed Looping Video Background (scoped inside relative Hero behind UI) */}
      <VideoBackground
        mode="hero"
        paused={paused || !heroInView}
        videoClassName={
          theme === 'dark'
            ? 'opacity-65 transition-opacity duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)]'
            : 'opacity-32 transition-opacity duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)]'
        }
        scrimClassName={
          theme === 'dark'
            ? 'bg-gradient-to-r from-[#141413]/70 via-[#141413]/45 to-[#141413]/30 transition-colors duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)]'
            : 'bg-[#F6F7F4]/64 transition-colors duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)]'
        }
      />

      {/* Subtle 04 Dot Matrix Reveal + 08 Warped Grid Interactive Texture */}
      <div className="pointer-events-none absolute inset-0 z-[1] opacity-35" aria-hidden="true">
        <HeroDotMatrix
          revealKey={revealKey}
          stagedDim={false}
          paused={paused || !heroInView}
          theme={theme}
        />
      </div>

      {/* Vertical soft top/bottom paper glow vignette */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-[2] transition-opacity duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          theme === 'dark'
            ? 'opacity-0'
            : 'bg-gradient-to-b from-[#F0ECE8]/35 via-transparent to-[#F0ECE8]/35 opacity-100'
        }`}
      />

      {/* Main Content Container */}
      <div className="relative mx-auto flex min-h-[100dvh] lg:h-full max-w-[88rem] flex-col justify-between lg:justify-center px-5 sm:px-14 lg:px-[5.5rem] pt-24 pb-[3.5rem]">
        {/* Left Column */}
        <div ref={headlineRef} className="relative z-20 max-w-[44rem] pt-2 lg:pt-0">
          <p className="inline-flex items-center gap-2 font-mono-tech text-[11px] sm:text-xs tracking-[0.06em] text-[var(--mute)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--mute)]" aria-hidden="true" />
            <span>{heroExtT.kicker}</span>
          </p>

          <h1 className="mt-3 sm:mt-4 font-display tracking-[-0.04em] leading-[1.0]">
            <span className="hero-title-ink block text-[clamp(44px,5.6vw,84px)] font-bold text-[var(--ink)]">
              {heroExtT.hiLine}
            </span>
            <span className="block text-[clamp(40px,5.1vw,76px)] font-bold text-[var(--mute)]">
              {heroExtT.iAmALine}
            </span>
          </h1>

          {/* 09 Book Flip Spiral Pad */}
          <RoleFlipbook
            roles={heroExtT.flipbookRoles}
            paused={paused || !heroInView}
            className="mt-3 sm:mt-4 w-[285px] sm:w-[365px] lg:w-[390px]"
          />

          {/* Tactile Squash & Stretch CTAs ("Hire me ->" & "See my work") */}
          <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigateSection('contact')}
              onMouseEnter={() => onHireHoverChange?.(true)}
              onMouseLeave={() => onHireHoverChange?.(false)}
              onFocus={() => onHireHoverChange?.(true)}
              onBlur={() => onHireHoverChange?.(false)}
              data-hire-me-cta=""
              className="group inline-flex h-12 items-center gap-3 rounded-full bg-[var(--btn-primary-bg)] pl-6 pr-2.5 text-sm font-medium text-[var(--btn-primary-ink)] shadow-[0_12px_28px_-10px_rgba(17,17,17,0.35)] transition hover:bg-[#E63946] hover:text-white cursor-pointer"
            >
              <span>{heroExtT.ctaHire}</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--btn-primary-ink)] text-[var(--btn-primary-bg)] transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowRight className="h-4 w-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('doors')}
              className="inline-flex h-12 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--btn-secondary-bg)] px-6 text-sm font-medium text-[var(--btn-secondary-ink)] transition hover:border-[var(--ink)] cursor-pointer"
            >
              {heroExtT.ctaWork}
            </button>
          </div>
        </div>

        {/* Right-Anchored Layered Cutout Portrait (Head 1.2x + Shoulders 0.6x) inside perspective(900px) */}
        <div
          ref={portraitWrapRef}
          onMouseEnter={() => {
            if (motionDisabled) return;
            hoveredRef.current = true;
            triggerNodReaction();
          }}
          onMouseLeave={() => {
            hoveredRef.current = false;
            kickParallaxRef.current();
          }}
          onClick={triggerNodReaction}
          className="relative lg:absolute lg:right-[max(24px,calc((100%-88rem)/2+3.5rem))] lg:bottom-[3.5rem] z-10 mx-auto mt-6 lg:mt-0 h-[360px] sm:h-[450px] lg:h-[min(78vh,695px)] w-[285px] sm:w-[365px] lg:w-[min(42vw,540px)] flex items-end justify-center cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute bottom-2 inset-x-[12%] h-[62%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(17,17,17,0.16)_0%,transparent_72%)]"
          />
          <span
            aria-hidden="true"
            style={{ color: 'var(--hero-watermark)' }}
            className="pointer-events-none select-none absolute bottom-[22%] left-1/2 -translate-x-1/2 font-display text-[92px] sm:text-[138px] font-black tracking-[-0.06em] leading-none"
          >
            DATTA
          </span>

          <div
            ref={portraitRevealRef}
            style={{ perspective: '900px' }}
            className="relative h-full w-full flex items-end justify-center pointer-events-none"
          >
            <PortraitReactionRig
              src="/images/datta-cutout.png"
              reactionActive={reactionActive}
              paused={paused || !heroInView}
              className="h-full w-full flex items-end justify-center"
            >
              <div
                ref={portraitBoxRef}
                style={{
                  transformOrigin: 'bottom center',
                }}
                data-portrait-rig="layered"
                className="relative h-full w-full flex items-end justify-center"
              >
                {/* Dark inner crew-neck collar cavity synced with torso so diagonal head sweeps stay sealed */}
                <svg
                  ref={torsoCavityRef}
                  aria-hidden="true"
                  viewBox="0 0 765 1026"
                  preserveAspectRatio="xMidYMax meet"
                  style={{ transformOrigin: 'bottom center' }}
                  className="pointer-events-none select-none absolute inset-0 z-0 h-full w-full"
                >
                  <path
                    d="M299 401 C309 403, 345 452, 405 478 C448 474, 466 456, 474 440 L478 446 L478 490 L424 504 L348 496 L298 444 Z"
                    fill="#181818"
                  />
                </svg>

                {/* Head & Glasses Layer (1.2x parallax depth + nod, tucked behind collar lip) */}
                <img
                  ref={headLayerRef}
                  src={profile.headLayerUrl}
                  width={765}
                  height={1026}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  fetchPriority="high"
                  decoding="async"
                  style={{ transformOrigin: 'bottom center' }}
                  data-portrait-layer="head"
                  className="pointer-events-none select-none absolute inset-0 z-10 h-full w-full object-contain object-bottom drop-shadow-[0_18px_36px_rgba(7,22,43,0.18)]"
                />

                {/* Shoulders & Sweater Layer (0.6x parallax depth anchored over neck base) */}
                <img
                  ref={torsoLayerRef}
                  src={profile.torsoLayerUrl}
                  width={765}
                  height={1026}
                  alt={`${profile.name} — ${profile.roleFinalEn}`}
                  draggable={false}
                  fetchPriority="high"
                  decoding="async"
                  style={{ transformOrigin: 'bottom center' }}
                  data-portrait-layer="torso"
                  className="pointer-events-none select-none relative z-20 h-full w-full object-contain object-bottom drop-shadow-[0_18px_36px_rgba(7,22,43,0.18)]"
                />
              </div>
            </PortraitReactionRig>
          </div>

          {/* Exact "My ability card" high-contrast pill anchored over lower-left shoulder */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenAbilityCard();
            }}
            className="absolute left-[8%] bottom-[16%] z-30 inline-flex items-center justify-center rounded-full border border-[var(--border)] bg-[var(--clock-bg)] px-4 sm:px-5 py-2.5 text-xs font-medium text-[var(--clock-ink)] shadow-[0_12px_28px_rgba(17,17,17,0.3)] transition hover:bg-[#E63946] hover:text-white hover:scale-105 cursor-pointer"
          >
            {heroExtT.abilityCardPill}
          </button>
        </div>
      </div>

      {/* Full-Width Bottom Hero Status Bar */}
      <div className="pointer-events-auto absolute inset-x-0 bottom-0 z-30 h-[3.5rem] border-t border-[var(--border)] bg-transparent px-5 sm:px-14 lg:px-[5.5rem]">
        <div className="mx-auto flex h-full max-w-[88rem] items-center justify-between font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[var(--mute)]">
          <span className="truncate">{heroExtT.barLeft}</span>
          <span className="hidden sm:inline-block truncate">{heroExtT.barCenter}</span>
          <button
            type="button"
            onClick={() => onNavigateSection('doors')}
            className="shrink-0 transition hover:text-[var(--ink)] cursor-pointer"
          >
            {heroExtT.barRight}
          </button>
        </div>
      </div>
      </section>
    </div>
  );
};
