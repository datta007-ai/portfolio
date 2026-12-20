import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { portfolioProfile } from '../data/portfolioProfile';
import { translations, LanguageMode } from '../data/translations';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { HeroWaveMatrix } from './hero/HeroWaveMatrix';
import { RoleFlipbook } from './hero/RoleFlipbook';
import { PortraitMatrix } from './hero/PortraitMatrix';
import { HeroDotCursor } from './hero/HeroDotCursor';
import { VideoBackground } from './VideoBackground';
import { PortraitReactionRig } from './PortfolioMotionPolish';
import { SplitCoordinateHeadline, useMagneticDraft } from './motion/BlueprintMotionPrimitives';
import { RESUME_URL } from '../config/portfolioPolish';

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
  const portraitImgRef = useRef<HTMLImageElement | null>(null);
  const hireBtnRef = useRef<HTMLButtonElement | null>(null);

  const prefersReducedMotion = usePrefersReducedMotion();
  const profile = portfolioProfile;
  const heroExtT = translations[lang].heroExt;

  const [isTouchOnly] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(pointer: coarse) and (not (pointer: fine))').matches;
  });
  const [portraitMode, setPortraitMode] = useState<'matrix' | 'photo'>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'photo';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;
    return !reduced && fine ? 'matrix' : 'photo';
  });
  const [heroInView, setHeroInView] = useState(true);
  const heroTagWords = ['datta', 'systems', 'interfaces'] as const;
  const [heroTagIdx, setHeroTagIdx] = useState(0);
  const heroInViewRef = useRef<boolean>(true);
  const hoveredRef = useRef<boolean>(false);
  const nodOffsetRef = useRef<number>(0);
  const kickParallaxRef = useRef<() => void>(() => {});
  const nodTimerRef = useRef<number>(0);
  const pausedRef = useRef<boolean>(paused);
  pausedRef.current = paused;

  // Subtle typewriter tag cycle ({{ datta | }} -> {{ systems | }} -> {{ interfaces | }})
  useEffect(() => {
    if (prefersReducedMotion || paused || !heroInView) return;
    const id = window.setInterval(() => {
      setHeroTagIdx((prev) => (prev + 1) % 3);
    }, 3200);
    return () => window.clearInterval(id);
  }, [prefersReducedMotion, paused, heroInView]);

  // Cursor-reactive layered 3D head/shoulder tracking disabled cleanly on touch & reduced motion
  const motionDisabled = prefersReducedMotion || isTouchOnly;
  useMagneticDraft(hireBtnRef, 5, motionDisabled || paused);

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

  // Cursor-reactive 3D portrait parallax & tilt:
  // - Deadzone (0.06) around center + normalized [-1, 1] pointer vector
  // - Smooth 0.15 stiffness damping
  // - Translates & lightly tilts in cursor direction (max +-12px X, +-8px Y, +-3deg rotateY, +-2deg rotateX)
  // - Anchored at 50% 100% inside perspective(900px); disabled on touch & reduced motion
  useEffect(() => {
    const imgEl = portraitImgRef.current;
    const boxEl = portraitBoxRef.current;
    if (!imgEl || !boxEl) return;

    if (motionDisabled || paused || !heroInView) {
      imgEl.style.transform = '';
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

      const moveX = curNx * 12;
      const moveY = curNy * 8 + curNod;
      const rotY = curNx * 3;
      const rotX = -curNy * 2;

      imgEl.style.transform =
        curNx === 0 && curNy === 0 && curNod === 0
          ? ''
          : `perspective(900px) translate3d(${moveX.toFixed(2)}px, ${moveY.toFixed(2)}px, 0) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg)`;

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
        className="hero-ref-surface hero-dot-cursor-zone relative z-20 min-h-[100dvh] lg:h-[100dvh] w-full overflow-clip rounded-b-[2rem] text-[var(--ink)]"
      >
      <HeroDotCursor targetRef={heroRef} />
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

      {/* Full-Hero Cursor-Reactive Monochrome Wave Matrix Background */}
      <div className="arch-grid-overlay" aria-hidden="true" />
      <HeroWaveMatrix paused={paused || !heroInView} isDark={theme === 'dark'} />

      {/* Main Content Container (unified 1420px container alignment) */}
      <div className="polish-container relative flex min-h-[100dvh] lg:h-full flex-col justify-between lg:justify-center pt-24 pb-[3.5rem]">
        {/* Left Column */}
        <div ref={headlineRef} className="relative z-20 max-w-[40rem] pt-2 lg:pt-0">
          <div
            data-hero-template-tag=""
            className="font-typewriter-mono mb-3 inline-flex items-center gap-1.5 text-[12px] sm:text-[13px] tracking-[0.04em] text-[#6E6E6A] select-none"
          >
            <span>{'{{'}</span>
            <span className="text-[#0D0D0D]">{prefersReducedMotion ? 'datta' : heroTagWords[heroTagIdx]}</span>
            <span
              aria-hidden="true"
              className="hero-caret-blink inline-block h-[13px] w-[1.5px] bg-[#0D0D0D]"
            />
            <span>{'}}'}</span>
          </div>
          <SplitCoordinateHeadline
            coordinate="01"
            eyebrow=""
            lines={[heroExtT.hiLine, heroExtT.iAmALine]}
            immediateReady={introDismissed}
            as="h1"
            headingClassName="font-display tracking-[-0.04em] leading-[1.0]"
            lineClassNames={[
              'hero-title-ink text-[clamp(2.35rem,4.6vw,4.25rem)] font-bold text-[var(--ink)]',
              'text-[clamp(2.1rem,4vw,3.6rem)] font-bold text-[var(--mute)]',
            ]}
          />

          {/* 09 Book Flip Spiral Pad */}
          <RoleFlipbook
            roles={heroExtT.flipbookRoles}
            paused={paused || !heroInView}
            className="mt-3 sm:mt-4 w-[285px] sm:w-[365px] lg:w-[390px]"
          />

          {/* Beth Ellen Placement 01 — Architect's Margin Note (hidden on narrow mobile) */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden sm:inline-flex items-center gap-2 mt-4 ml-1 text-[rgba(13,13,13,0.72)] select-none"
            style={{
              transform: 'rotate(-3deg)',
              clipPath: introDismissed ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)',
              opacity: introDismissed ? 1 : 0,
              transition: prefersReducedMotion
                ? 'none'
                : 'clip-path 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.25s, opacity 0.6s ease 0.25s',
            }}
          >
            <svg
              viewBox="0 0 36 18"
              className="h-4 w-8 shrink-0 opacity-45"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
            >
              <path d="M2 15 C 12 4, 24 4, 33 7" />
              <path d="M28 3 L34 7 L28 11" />
            </svg>
            <span className="font-hand text-[14px] lg:text-[15px]">built from scratch.</span>
          </div>

          {/* Tactile Magnetic Drafting CTAs ("Hire me ->", "See my work", "Résumé ↓") */}
          <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-3">
            <button
              ref={hireBtnRef}
              type="button"
              onClick={() => onNavigateSection('contact')}
              onMouseEnter={() => onHireHoverChange?.(true)}
              onMouseLeave={() => onHireHoverChange?.(false)}
              onFocus={() => onHireHoverChange?.(true)}
              onBlur={() => onHireHoverChange?.(false)}
              data-hire-me-cta=""
              data-magnetic-cta=""
              className="magnetic-draft group inline-flex h-12 items-center gap-3 rounded-full bg-[var(--btn-primary-bg)] pl-6 pr-2.5 text-sm font-medium text-[var(--btn-primary-ink)] shadow-[0_12px_28px_-10px_rgba(17,17,17,0.35)] transition hover:opacity-90 cursor-pointer"
            >
              <span className="magnetic-wipe-ring" aria-hidden="true" />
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

            <a
              href={RESUME_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-hero-resume=""
              className="inline-flex h-12 items-center justify-center px-2 text-sm font-medium text-[var(--ink)] underline underline-offset-[5px] decoration-[1px] decoration-[var(--border)] transition hover:decoration-[var(--ink)]"
            >
              {heroExtT.ctaResume}
            </a>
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
                  transformOrigin: '50% 100%',
                }}
                data-portrait-rig="repaired-cutout"
                className="relative h-full w-full flex items-end justify-center bg-transparent"
              >
                <img
                  ref={portraitImgRef}
                  src="/images/datta-cutout.png"
                  width={864}
                  height={1152}
                  alt={`${profile.name} — ${profile.roleFinalEn}`}
                  draggable={false}
                  fetchPriority="high"
                  decoding="async"
                  style={{ transformOrigin: '50% 100%' }}
                  data-portrait-img=""
                  className={`portrait-edge-mask pointer-events-none select-none h-full w-full object-contain object-bottom drop-shadow-[0_18px_36px_rgba(7,22,43,0.18)] transition-opacity duration-300 ${
                    portraitMode === 'matrix' && !prefersReducedMotion && !isTouchOnly
                      ? 'opacity-0'
                      : 'opacity-100'
                  }`}
                />
                <PortraitMatrix
                  src="/images/datta-cutout.png"
                  active={portraitMode === 'matrix' && !prefersReducedMotion && !isTouchOnly}
                  isDark={theme === 'dark'}
                  paused={paused || !heroInView}
                />
              </div>
            </PortraitReactionRig>
          </div>

          {/* Solid white "My ability card" pill anchored over lower-left shoulder (never covers face) */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenAbilityCard();
            }}
            className="absolute left-[4%] bottom-[8%] z-30 inline-flex items-center justify-center rounded-full border border-black/15 bg-[#FFFFFF] px-4 sm:px-5 py-2.5 text-[13px] font-medium text-[#111111] shadow-[0_12px_28px_rgba(17,17,17,0.22)] transition hover:scale-105 cursor-pointer"
          >
            {heroExtT.abilityCardPill}
          </button>

          {/* Compact high-contrast frosted Chalk Matrix / Photo toggle pill opposite My identity card (desktop fine pointer) */}
          {!isTouchOnly && !prefersReducedMotion && (
            <div
              role="group"
              aria-label="Portrait display mode"
              onClick={(e) => e.stopPropagation()}
              style={{
                background: 'rgba(246, 247, 244, 0.90)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                border: '1px solid rgba(13, 13, 13, 0.14)',
              }}
              className="absolute right-[4%] bottom-[8%] z-30 hidden sm:inline-flex items-center rounded-full p-0.5 font-mono-tech text-[10px] uppercase tracking-[0.1em] shadow-[0_10px_24px_-12px_rgba(13,13,13,0.28)]"
            >
              {(['matrix', 'photo'] as const).map((m) => {
                const active = portraitMode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPortraitMode(m)}
                    className={`rounded-full px-2.5 py-1 font-medium transition cursor-pointer ${
                      active
                        ? 'bg-[#0D0D0D] text-[#F6F7F4]'
                        : 'text-[#0D0D0D] hover:bg-black/[0.06]'
                    }`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Full-Width Bottom Hero Status Bar */}
      <div className="pointer-events-auto absolute inset-x-0 bottom-0 z-30 h-[3.5rem] border-t border-[var(--border)] bg-transparent">
        <div className="polish-container flex h-full items-center justify-between font-mono-tech text-[13px] uppercase tracking-[0.08em] text-[var(--mute)]">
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
