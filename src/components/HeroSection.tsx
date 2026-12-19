import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { portfolioProfile } from '../data/portfolioProfile';
import { translations, LanguageMode } from '../data/translations';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { HeroDotMatrix } from './HeroDotMatrix';
import { RoleFlipbook } from './hero/RoleFlipbook';
import { VideoBackground } from './VideoBackground';

interface HeroSectionProps {
  lang: LanguageMode;
  theme?: 'light' | 'dark';
  introDismissed: boolean;
  revealKey?: number;
  paused?: boolean;
  onOpenAbilityCard: () => void;
  onNavigateSection: (target: 'doors' | 'contact' | 'work') => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  lang,
  theme = 'light',
  introDismissed,
  revealKey = 0,
  paused = false,
  onOpenAbilityCard,
  onNavigateSection,
}) => {
  const heroRef = useRef<HTMLElement | null>(null);
  const portraitWrapRef = useRef<HTMLDivElement | null>(null);
  const portraitRevealRef = useRef<HTMLDivElement | null>(null);
  const portraitBoxRef = useRef<HTMLDivElement | null>(null);
  const colorImgRef = useRef<HTMLImageElement | null>(null);

  const prefersReducedMotion = usePrefersReducedMotion();
  const profile = portfolioProfile;
  const heroExtT = translations[lang].heroExt;

  const [useFallbackImg, setUseFallbackImg] = useState(false);
  const [isTouchOnly] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(pointer: coarse) and (not (pointer: fine))').matches;
  });
  const [heroInView, setHeroInView] = useState(true);
  const heroInViewRef = useRef<boolean>(true);
  const pausedRef = useRef<boolean>(paused);
  pausedRef.current = paused;

  // Damped spring state for 60fps zero-re-render radial cursor color spotlight on B&W portrait
  const cursorStateRef = useRef({
    active: false,
    tx: 240,
    ty: 240,
    cx: 240,
    cy: 240,
    radius: 0,
    targetRadius: 0,
  });

  // Subtle 3deg pointer depth tilt on portrait (disabled on touch & reduced motion)
  const motionDisabled = prefersReducedMotion || isTouchOnly;

  const maskKickRef = useRef<() => void>(() => {});
  const applyMaskImmediateRef = useRef<() => void>(() => {});

  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        heroInViewRef.current = visible;
        setHeroInView(visible);
        if (visible && !pausedRef.current) {
          maskKickRef.current();
        }
      },
      { threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const box = portraitBoxRef.current;
    if (!box) return;
    if (motionDisabled || paused || !heroInView) {
      box.style.transform = '';
      return;
    }

    let targetRx = 0;
    let targetRy = 0;
    let curRx = 0;
    let curRy = 0;
    let tiltRaf = 0;

    const tickTilt = () => {
      tiltRaf = 0;
      curRx += (targetRx - curRx) * 0.14;
      curRy += (targetRy - curRy) * 0.14;
      const done = Math.abs(targetRx - curRx) < 0.02 && Math.abs(targetRy - curRy) < 0.02;
      if (done) {
        curRx = targetRx;
        curRy = targetRy;
        box.style.transform =
          curRx === 0 && curRy === 0
            ? ''
            : `rotateY(${curRy.toFixed(2)}deg) rotateX(${curRx.toFixed(2)}deg)`;
        return;
      }
      box.style.transform = `rotateY(${curRy.toFixed(2)}deg) rotateX(${curRx.toFixed(2)}deg)`;
      tiltRaf = window.requestAnimationFrame(tickTilt);
    };

    const scheduleTilt = () => {
      if (tiltRaf === 0) tiltRaf = window.requestAnimationFrame(tickTilt);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (document.hidden || pausedRef.current || !heroInViewRef.current) return;
      const nx = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight - 0.5) * 2));
      targetRy = nx * 3;
      targetRx = -ny * 3;
      scheduleTilt();
    };

    const handleReset = () => {
      targetRy = 0;
      targetRx = 0;
      scheduleTilt();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handleReset);
    window.addEventListener('blur', handleReset);

    return () => {
      if (tiltRaf !== 0) window.cancelAnimationFrame(tiltRaf);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handleReset);
      window.removeEventListener('blur', handleReset);
    };
  }, [motionDisabled, paused, heroInView]);

  // On-demand Cursor Color-Wash Radial Paint loop onto B&W Portrait Overlay (settles & stops when idle/offscreen)
  useEffect(() => {
    let rafId = 0;

    const applyMaskStyle = (x: number, y: number, r: number) => {
      const el = colorImgRef.current;
      if (!el) return;
      if (r <= 1) {
        if (el.style.opacity !== '0') {
          el.style.opacity = '0';
        }
        return;
      }
      if (el.style.opacity !== '1') {
        el.style.opacity = '1';
      }
      const grad = `radial-gradient(circle ${r.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, rgba(0,0,0,1) 0%, rgba(0,0,0,0.9) 46%, rgba(0,0,0,0.38) 76%, transparent 100%)`;
      el.style.maskImage = grad;
      el.style.webkitMaskImage = grad;
    };

    applyMaskImmediateRef.current = () => {
      const st = cursorStateRef.current;
      st.cx = st.tx;
      st.cy = st.ty;
      st.radius = st.targetRadius;
      applyMaskStyle(st.cx, st.cy, st.radius);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = () => {
      rafId = 0;
      if (prefersReducedMotion || pausedRef.current || !heroInViewRef.current || document.hidden) {
        return;
      }

      const st = cursorStateRef.current;
      st.cx += (st.tx - st.cx) * 0.18;
      st.cy += (st.ty - st.cy) * 0.18;
      st.radius += (st.targetRadius - st.radius) * 0.14;

      const settled =
        Math.abs(st.tx - st.cx) < 0.25 &&
        Math.abs(st.ty - st.cy) < 0.25 &&
        Math.abs(st.targetRadius - st.radius) < 0.35;

      if (settled) {
        st.cx = st.tx;
        st.cy = st.ty;
        st.radius = st.targetRadius;
        applyMaskStyle(st.cx, st.cy, st.radius);
        return;
      }

      applyMaskStyle(st.cx, st.cy, st.radius);
      rafId = window.requestAnimationFrame(tick);
    };

    const kick = () => {
      if (prefersReducedMotion) {
        applyMaskImmediateRef.current();
        return;
      }
      if (rafId !== 0 || pausedRef.current || !heroInViewRef.current || document.hidden) return;
      const st = cursorStateRef.current;
      if (
        st.radius <= 1 &&
        st.targetRadius <= 1 &&
        Math.abs(st.tx - st.cx) < 0.25 &&
        Math.abs(st.ty - st.cy) < 0.25
      ) {
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    maskKickRef.current = kick;

    const handleVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        kick();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      maskKickRef.current = () => {};
      applyMaskImmediateRef.current = () => {};
      stopLoop();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [prefersReducedMotion]);

  const handlePortraitPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = portraitBoxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const st = cursorStateRef.current;
    st.tx = e.clientX - rect.left;
    st.ty = e.clientY - rect.top;
    if (!st.active) {
      st.active = true;
      st.cx = st.tx;
      st.cy = st.ty;
    }
    st.targetRadius = 155;
    maskKickRef.current();
  };

  const handlePortraitPointerLeave = () => {
    const st = cursorStateRef.current;
    st.active = false;
    st.targetRadius = 0;
    maskKickRef.current();
  };

  // Portrait reveal entrance after IntroGate dismissal (compositor CSS transition, zero boot GSAP cost)
  useEffect(() => {
    if (prefersReducedMotion || !introDismissed || !portraitRevealRef.current) return;
    const el = portraitRevealRef.current;
    el.style.transition = 'none';
    el.style.opacity = '0';
    el.style.transform = 'translate3d(0, 24px, 0)';
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        el.style.transition =
          'transform 0.85s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1)';
        el.style.opacity = '1';
        el.style.transform = 'translate3d(0, 0, 0)';
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [introDismissed, prefersReducedMotion]);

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
        <div className="relative z-20 max-w-[44rem] pt-2 lg:pt-0">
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

        {/* Right-Anchored Portrait Cutout with Radial Cursor Color-Wash Reveal */}
        <div
          ref={portraitWrapRef}
          onPointerMove={handlePortraitPointerMove}
          onPointerLeave={handlePortraitPointerLeave}
          className="relative lg:absolute lg:right-[max(24px,calc((100%-88rem)/2+3.5rem))] lg:bottom-[3.5rem] z-10 mx-auto mt-6 lg:mt-0 h-[360px] sm:h-[450px] lg:h-[min(78vh,695px)] w-[285px] sm:w-[365px] lg:w-[min(42vw,540px)] flex items-end justify-center cursor-crosshair"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute bottom-2 inset-x-[12%] h-[62%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(17,17,17,0.14)_0%,transparent_72%)]"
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
            style={{ perspective: '1000px' }}
            className="relative h-full w-full flex items-end justify-center pointer-events-none"
          >
            <div
              ref={portraitBoxRef}
              style={motionDisabled ? undefined : { transformStyle: 'preserve-3d' }}
              className="relative h-full w-full flex items-end justify-center"
            >
              {/* Base Grayscale Portrait Cutout */}
              {useFallbackImg ? (
                <img
                  src={profile.fallbackPortraitUrl}
                  width={896}
                  height={1101}
                  alt={`${profile.name} — ${profile.roleFinalEn}`}
                  draggable={false}
                  decoding="async"
                  style={{
                    filter: 'grayscale(1) contrast(1.08)',
                  }}
                  className="pointer-events-none select-none h-full w-full object-contain object-bottom"
                />
              ) : (
                <picture className="pointer-events-none select-none h-full w-full flex items-end justify-center">
                  <source
                    type="image/avif"
                    srcSet="/portrait-640.avif 520w, /portrait.avif 896w"
                    sizes="(max-width: 639px) 285px, (max-width: 1023px) 365px, 540px"
                  />
                  <source
                    type="image/webp"
                    srcSet="/portrait-640.webp 520w, /portrait.webp 896w"
                    sizes="(max-width: 639px) 285px, (max-width: 1023px) 365px, 540px"
                  />
                  <img
                    src={profile.portraitUrl}
                    width={896}
                    height={1101}
                    alt={`${profile.name} — ${profile.roleFinalEn}`}
                    onError={() => setUseFallbackImg(true)}
                    draggable={false}
                    fetchPriority="high"
                    decoding="async"
                    style={{
                      filter: 'grayscale(1) contrast(1.08)',
                    }}
                    className="pointer-events-none select-none h-full w-full object-contain object-bottom"
                  />
                </picture>
              )}

              {/* Full-Color Overlay Masked to Cursor Spotlight Radius (deferred until intro dismissed) */}
              {introDismissed && (
                useFallbackImg ? (
                  <img
                    ref={colorImgRef}
                    src={profile.fallbackPortraitUrl}
                    width={896}
                    height={1101}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    decoding="async"
                    style={{
                      opacity: 0,
                      filter: 'contrast(1.04) saturate(1.18)',
                      transition: 'opacity 220ms ease',
                    }}
                    className="pointer-events-none select-none absolute inset-0 h-full w-full object-contain object-bottom"
                  />
                ) : (
                  <picture className="pointer-events-none select-none absolute inset-0 h-full w-full flex items-end justify-center">
                    <source
                      type="image/avif"
                      srcSet="/portrait-640.avif 520w, /portrait.avif 896w"
                      sizes="(max-width: 639px) 285px, (max-width: 1023px) 365px, 540px"
                    />
                    <source
                      type="image/webp"
                      srcSet="/portrait-640.webp 520w, /portrait.webp 896w"
                      sizes="(max-width: 639px) 285px, (max-width: 1023px) 365px, 540px"
                    />
                    <img
                      ref={colorImgRef}
                      src={profile.portraitUrl}
                      width={896}
                      height={1101}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      decoding="async"
                      style={{
                        opacity: 0,
                        filter: 'contrast(1.04) saturate(1.18)',
                        transition: 'opacity 220ms ease',
                      }}
                      className="pointer-events-none select-none h-full w-full object-contain object-bottom"
                    />
                  </picture>
                )
              )}
            </div>
          </div>

          {/* Exact "My ability card" high-contrast pill anchored over lower-left jacket */}
          <button
            type="button"
            onClick={onOpenAbilityCard}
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
  );
};
