import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { portfolioProfile } from '../../data/portfolioProfile';
import { LanguageMode, translations } from '../../data/translations';

interface IntroGateProps {
  isOpen: boolean;
  lang: LanguageMode;
  onStartExit?: () => void;
  onDismiss: (flipState?: unknown) => void;
}

const PULL_THRESHOLD_PX = 110;
const MAX_VISUAL_PULL_PX = 170;

export const IntroGate: React.FC<IntroGateProps> = ({ isOpen, lang, onStartExit, onDismiss }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const t = translations[lang].intro;
  const profile = portfolioProfile;

  const [pullY, setPullY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [entered, setEntered] = useState(false);

  const exitingRef = useRef(false);
  const draggingRef = useRef(false);
  const startPointerYRef = useRef(0);
  const activePointerIdRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number>(0);

  // Immediately skip overlay under prefers-reduced-motion
  useEffect(() => {
    if (isOpen && prefersReducedMotion) {
      try {
        sessionStorage.setItem('portfolio_intro_dismissed', '1');
      } catch {
        // Ignore storage errors
      }
      onDismiss(null);
    }
  }, [isOpen, prefersReducedMotion, onDismiss]);

  // Reset interactive state whenever intro opens cleanly
  useEffect(() => {
    if (!isOpen || prefersReducedMotion) return;
    exitingRef.current = false;
    draggingRef.current = false;
    activePointerIdRef.current = null;
    setPullY(0);
    setDragging(false);
    setExiting(false);
    setEntered(false);

    const raf = window.requestAnimationFrame(() => {
      setEntered(true);
    });
    return () => {
      window.cancelAnimationFrame(raf);
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
    };
  }, [isOpen, prefersReducedMotion]);

  const dismissIntro = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    draggingRef.current = false;
    setDragging(false);
    setExiting(true);

    try {
      sessionStorage.setItem('portfolio_intro_dismissed', '1');
    } catch {
      // Ignore storage errors
    }

    onStartExit?.();
    void import('../HeroSection');
    void import('../sections/EditorialSections');
    void import('../MotionShell');

    if (prefersReducedMotion) {
      onDismiss(null);
      return;
    }

    exitTimerRef.current = window.setTimeout(() => {
      onDismiss(null);
    }, 520);
  }, [onStartExit, onDismiss, prefersReducedMotion]);

  // Keyboard support: Escape or Enter dismisses cleanly
  useEffect(() => {
    if (!isOpen || prefersReducedMotion) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        e.preventDefault();
        dismissIntro();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, prefersReducedMotion, dismissIntro]);

  if (!isOpen || prefersReducedMotion) return null;

  const progress = Math.min(1, pullY / PULL_THRESHOLD_PX);
  const strapHeightPx = 96 + pullY;

  const handleBadgePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (exitingRef.current) return;
    // Let clicks on Enter Portfolio button trigger button click cleanly without starting drag
    if ((e.target as HTMLElement)?.closest('button')) return;
    draggingRef.current = true;
    activePointerIdRef.current = e.pointerId;
    startPointerYRef.current = e.clientY;
    setDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors
    }
  };

  const handleBadgePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || activePointerIdRef.current !== e.pointerId || exitingRef.current) return;
    const rawDelta = Math.max(0, e.clientY - startPointerYRef.current);
    const damped =
      rawDelta <= MAX_VISUAL_PULL_PX
        ? rawDelta
        : MAX_VISUAL_PULL_PX + (rawDelta - MAX_VISUAL_PULL_PX) * 0.25;
    setPullY(damped);

    if (rawDelta > PULL_THRESHOLD_PX) {
      dismissIntro();
    }
  };

  const handleBadgePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || activePointerIdRef.current !== e.pointerId) return;
    draggingRef.current = false;
    activePointerIdRef.current = null;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release errors
    }
    if (pullY > PULL_THRESHOLD_PX) {
      dismissIntro();
      return;
    }
    setPullY(0);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Portfolio Entry Gate"
      data-intro-overlay="black-lanyard"
      style={{
        opacity: exiting ? 0 : 1,
        transform: exiting ? 'translate3d(0, -100%, 0)' : 'translate3d(0, 0, 0)',
        transition:
          'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 460ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-start overflow-hidden bg-[#000000] text-[#F6F7F4] select-none"
    >
      {/* Minimal Subtle Architectural Hairline Grid Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(246, 247, 244, 0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(246, 247, 244, 0.4) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Lanyard Strap + Hanging Badge Rig anchored from top center */}
      <div
        className="relative"
        style={{
          transform: exiting
            ? 'translate3d(0, -64px, 0) scale(0.96)'
            : `translate3d(0, ${pullY.toFixed(1)}px, 0)`,
          transition: dragging
            ? 'none'
            : 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <div className="intro-pendulum-rig relative flex flex-col items-center">
        {/* Top Lanyard Strap Gradient (#FF5A36 -> #3B6FA8) */}
        <div
          aria-hidden="true"
          style={{
            height: `${strapHeightPx.toFixed(1)}px`,
            marginTop: `${-pullY.toFixed(1)}px`,
            background: 'linear-gradient(180deg, #FF5A36 0%, #3B6FA8 100%)',
          }}
          className="relative w-3 rounded-b-[2px] shadow-[0_0_24px_rgba(255,90,54,0.32)] transition-[height] duration-75"
        >
          <span className="absolute inset-x-0.5 top-0 bottom-2 border-x border-white/25" />
        </div>

        {/* Metallic Clasp */}
        <div
          aria-hidden="true"
          className="-mt-1 z-10 h-4 w-7 rounded-[3px] border border-[#F6F7F4]/35 bg-[#111827] shadow-md flex items-center justify-center"
        >
          <span className="h-1 w-3 rounded-full bg-[#FF5A36]" />
        </div>

        {/* Minimal Deep Navy ID Badge (#07162B) */}
        <div
          tabIndex={0}
          role="button"
          aria-label={`${profile.nameUpper} — ${t.badgeSubtitle}. ${t.pullThresholdHint}`}
          onPointerDown={handleBadgePointerDown}
          onPointerMove={handleBadgePointerMove}
          onPointerUp={handleBadgePointerEnd}
          onPointerCancel={handleBadgePointerEnd}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
              e.preventDefault();
              dismissIntro();
            }
          }}
          style={{
            touchAction: 'none',
            boxShadow:
              '0 28px 72px -12px rgba(7, 22, 43, 0.92), 0 0 0 1px rgba(246, 247, 244, 0.14)',
          }}
          className={`relative -mt-1 w-[min(320px,calc(100vw-40px))] rounded-[14px] border border-[#F6F7F4]/20 bg-[#07162B] p-5 text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36] ${
            dragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {/* Slot Cutout */}
          <div
            aria-hidden="true"
            className="mx-auto mb-3 h-2 w-12 rounded-full border border-[#F6F7F4]/20 bg-[#020813]"
          />

          {/* Top Header Meta */}
          <div className="flex items-center justify-between border-b border-[#F6F7F4]/12 pb-2.5 font-mono-tech text-[10px] tracking-[0.16em]">
            <span className="inline-flex items-center gap-1.5 text-[#93C5FD]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF5A36]" aria-hidden="true" />
              PRTF // 2026
            </span>
            <span className="text-[#F6F7F4]/65">ID-DA07</span>
          </div>

          {/* Monochrome Cutout Portrait Frame */}
          <div className="mx-auto mt-4 h-[156px] w-[132px] overflow-hidden rounded-[8px] border border-[#F6F7F4]/15 bg-[#0B1E38]">
            <img
              src={profile.portraitUrl}
              width={765}
              height={1026}
              alt={profile.name}
              draggable={false}
              className="h-full w-full object-contain object-bottom pointer-events-none select-none"
            />
          </div>

          {/* Animated Name & Subtitle */}
          <div
            style={{
              opacity: entered ? 1 : 0,
              transform: entered ? 'translate3d(0, 0, 0)' : 'translate3d(0, 12px, 0)',
              transition:
                'opacity 560ms cubic-bezier(0.22, 1, 0.36, 1) 180ms, transform 560ms cubic-bezier(0.22, 1, 0.36, 1) 180ms',
            }}
            className="mt-4"
          >
            <h1 className="font-display text-2xl font-black tracking-[-0.02em] text-[#F6F7F4] leading-none">
              DATTA AYYAGARI
            </h1>
            <p className="mt-2 font-mono-tech text-[10px] font-medium tracking-[0.18em] text-[#FF5A36]">
              {t.badgeSubtitle}
            </p>
          </div>

          {/* Interactive Pull Meter */}
          <div className="mt-4 border-t border-[#F6F7F4]/12 pt-3">
            <div className="flex items-center justify-between font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-[#F6F7F4]/70">
              <span>{t.pullThresholdHint}</span>
              <ArrowDown
                className={`h-3 w-3 text-[#FF5A36] transition-transform ${
                  pullY > 12 ? 'translate-y-0.5' : ''
                }`}
              />
            </div>

            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#F6F7F4]/12">
              <div
                style={{
                  width: `${Math.round(progress * 100)}%`,
                  background: 'linear-gradient(90deg, #FF5A36 0%, #3B6FA8 100%)',
                }}
                className="h-full transition-[width] duration-75"
              />
            </div>

            <button
              type="button"
              onClick={dismissIntro}
              data-no-tactile=""
              className="mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F6F7F4] px-5 py-2.5 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#07162B] hover:bg-[#FF5A36] hover:text-[#07162B] transition-colors cursor-pointer"
            >
              <span>{t.enterPortfolio}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};
