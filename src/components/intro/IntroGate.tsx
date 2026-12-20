import React, { useCallback, useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { useVerlet } from '../../hooks/useVerlet';
import { translations, LanguageMode } from '../../data/translations';
import { Lanyard } from './Lanyard';
import { InkFlower } from './InkFlower';
import { AgentCursors } from './AgentCursors';
import { BootLog } from './BootLog';
import { useMagneticDraft } from '../motion/BlueprintMotionPrimitives';

interface IntroGateProps {
  isOpen: boolean;
  lang: LanguageMode;
  onStartExit?: () => void;
  onDismiss: (flipState?: unknown) => void;
}

const PORT_LINES = ['PORT', 'FO', 'LIO'] as const;
const LEFT_CAPTION = ['This', 'is', 'my'] as const;
const INITIAL_LEFT_WORDS_STYLE: React.CSSProperties = {
  opacity: 0.05,
  transform: 'translate3d(0, 12px, 0)',
};
const INITIAL_GATE_LETTER_STYLE: React.CSSProperties = {
  opacity: 0.92,
  transform: 'translate3d(0, 24%, 0)',
};

export const IntroGate: React.FC<IntroGateProps> = ({ isOpen, lang, onStartExit, onDismiss }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const t = translations[lang].intro;

  const gateRef = useRef<HTMLDivElement | null>(null);
  const leftWordsRef = useRef<HTMLDivElement | null>(null);
  const portWordRef = useRef<HTMLDivElement | null>(null);
  const bigMaskRef = useRef<HTMLDivElement | null>(null);

  const tickerListenersRef = useRef<Set<(dt: number) => void>>(new Set());
  const elapsedRef = useRef<number>(0);
  const hasInteractedRef = useRef<boolean>(false);
  const exitingRef = useRef<boolean>(false);
  const exitElapsedRef = useRef<number>(0);
  const autoPullTimerRef = useRef<number>(0);
  const autoPullStartPosRef = useRef<{ x: number; y: number } | null>(null);
  const autoPullDomRef = useRef<HTMLDivElement | null>(null);
  const skipBtnRef = useRef<HTMLButtonElement | null>(null);
  useMagneticDraft(skipBtnRef, 5, !isOpen);

  const [bloomActive, setBloomActive] = useState<boolean>(false);
  const [cursorsActive, setCursorsActive] = useState<boolean>(false);
  const [showHintChip, setShowHintChip] = useState<boolean>(false);
  const [isExiting, setIsExiting] = useState<boolean>(false);
  const [fadeOutFlowers, setFadeOutFlowers] = useState<number>(0);
  const [ariaStatus, setAriaStatus] = useState<string>('Portfolio intro initializing.');
  const [autoPullActive, setAutoPullActive] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen && prefersReducedMotion) {
      try {
        sessionStorage.setItem('portfolio_intro_dismissed', '1');
      } catch {
        // Ignore storage failures
      }
      onDismiss(null);
    }
  }, [isOpen, prefersReducedMotion, onDismiss]);

  const registerTicker = useCallback((fn: (dt: number) => void) => {
    tickerListenersRef.current.add(fn);
    return () => {
      tickerListenersRef.current.delete(fn);
    };
  }, []);

  const verletTriggerOpenRef = useRef<() => void>(() => {});

  const {
    canvasRef,
    cardRef,
    chainRef,
    isDragging,
    pullProgress,
    startDrop,
    triggerWhipExit,
    setProgrammaticDrag,
    getTipWorldPosition,
    getOpenThresholdPx,
    tickFrame,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  } = useVerlet({
    reducedMotion: prefersReducedMotion,
    onPullOpen: () => verletTriggerOpenRef.current(),
    onFirstDrag: () => {
      hasInteractedRef.current = true;
      setAutoPullActive(false);
      setShowHintChip(false);
    },
  });

  // Hand off cleanly with CSS compositor transitions & whip retract (zero GSAP overhead on initial load)
  const triggerOpenSequence = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    exitElapsedRef.current = 0;
    hasInteractedRef.current = true;
    setIsExiting(true);
    setShowHintChip(false);
    setAutoPullActive(false);
    setAriaStatus('Unlocking portfolio...');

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

    triggerWhipExit();

    if (bigMaskRef.current) {
      const letters = bigMaskRef.current.querySelectorAll<HTMLElement>('.gate-letter');
      letters.forEach((el, idx) => {
        const delayMs = idx * 15;
        el.style.transition = `transform 0.45s cubic-bezier(0.55, 0, 1, 0.45) ${delayMs}ms, opacity 0.45s cubic-bezier(0.55, 0, 1, 0.45) ${delayMs}ms`;
        el.style.transform = 'translate3d(0, -115%, 0)';
        el.style.opacity = '0';
      });
    }
    if (leftWordsRef.current) {
      const lw = leftWordsRef.current;
      lw.style.transition =
        'transform 0.38s cubic-bezier(0.55, 0, 1, 0.45), opacity 0.38s cubic-bezier(0.55, 0, 1, 0.45)';
      lw.style.transform = 'translate3d(0, -16px, 0)';
      lw.style.opacity = '0';
    }

    if (gateRef.current) {
      gateRef.current.style.transition = 'opacity 0.42s cubic-bezier(0.22, 1, 0.36, 1) 0.46s';
      gateRef.current.style.opacity = '0';
    }

    window.setTimeout(() => {
      onDismiss(null);
    }, 460);
  }, [onStartExit, onDismiss, prefersReducedMotion, triggerWhipExit]);

  verletTriggerOpenRef.current = triggerOpenSequence;

  useEffect(() => {
    if (!isOpen || prefersReducedMotion) return;

    exitingRef.current = false;
    exitElapsedRef.current = 0;
    hasInteractedRef.current = false;
    elapsedRef.current = 0;
    autoPullTimerRef.current = 0;
    autoPullStartPosRef.current = null;

    setBloomActive(false);
    setCursorsActive(false);
    setShowHintChip(false);
    setIsExiting(false);
    setFadeOutFlowers(0);
    setAutoPullActive(false);
    setAriaStatus('Designer ID pass dropping in. Pull down or press Enter to enter.');
  }, [isOpen, prefersReducedMotion]);

  // ONE Shared rAF ticker driving Verlet + Sakura + Cursors + Timeline
  useEffect(() => {
    if (!isOpen || prefersReducedMotion) return;

    let droppedFlag = false;
    let wordsShown = false;
    let portShown = false;
    let bloomFlag = false;
    let cursorsFlag = false;
    let hintFlag = false;
    let autoPullTriggered = false;
    let rafId = 0;
    let lastTime = performance.now();

    const onMasterTick = (now: number) => {
      rafId = window.requestAnimationFrame(onMasterTick);
      const deltaMs = now - lastTime;
      lastTime = now;
      if (document.hidden) return;
      const dtClampedMs = Math.min(deltaMs || 16.67, 50);
      const dtSec = dtClampedMs * 0.001;
      elapsedRef.current += dtClampedMs;
      const tElapsed = elapsedRef.current;

      if (exitingRef.current && exitElapsedRef.current < 0.46) {
        exitElapsedRef.current = Math.min(0.46, exitElapsedRef.current + dtSec);
        const u = exitElapsedRef.current / 0.46;
        setFadeOutFlowers(1 - Math.pow(1 - u, 2));
      }

      if (!wordsShown && tElapsed >= 20 && leftWordsRef.current) {
        wordsShown = true;
        const lw = leftWordsRef.current;
        lw.style.transition =
          'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.55s cubic-bezier(0.16, 1, 0.3, 1)';
        lw.style.opacity = '1';
        lw.style.transform = 'translate3d(0, 0, 0)';
      }

      if (!portShown && tElapsed >= 20 && portWordRef.current) {
        portShown = true;
        const letters = portWordRef.current.querySelectorAll<HTMLElement>('.gate-letter');
        letters.forEach((el, idx) => {
          const delayMs = idx * 32;
          el.style.transition = `transform 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms, opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`;
          el.style.transform = 'translate3d(0, 0, 0)';
          el.style.opacity = '1';
        });
      }

      if (!bloomFlag && tElapsed >= 500) {
        bloomFlag = true;
        setBloomActive(true);
      }

      if (!droppedFlag && tElapsed >= 800) {
        droppedFlag = true;
        startDrop();
      }

      if (!cursorsFlag && tElapsed >= 1600) {
        cursorsFlag = true;
        setCursorsActive(true);
      }

      if (!hintFlag && tElapsed >= 3000 && !hasInteractedRef.current) {
        hintFlag = true;
        setShowHintChip(true);
        setAriaStatus(t.pullUnlock);
      }

      if (!autoPullTriggered && tElapsed >= 5000 && !hasInteractedRef.current && !exitingRef.current) {
        autoPullTriggered = true;
        setAutoPullActive(true);
        setShowHintChip(false);
        autoPullTimerRef.current = 0;
        const w = window.innerWidth || 1280;
        autoPullStartPosRef.current = { x: w * 0.82, y: 120 };
      }

      if (autoPullTriggered && !hasInteractedRef.current && !exitingRef.current) {
        autoPullTimerRef.current += dtSec;
        const apT = autoPullTimerRef.current;
        const tip = getTipWorldPosition();
        const cardHandleX = tip.x + 12;
        const cardHandleY = tip.y + 240;

        if (apT <= 0.65) {
          const u = Math.min(1, apT / 0.65);
          const ease = u * u * (3 - 2 * u);
          const start = autoPullStartPosRef.current!;
          const cx = (start.x + cardHandleX) / 2 + 80;
          const cy = Math.min(start.y, cardHandleY) - 40;
          const inv = 1 - ease;
          const px = inv * inv * start.x + 2 * inv * ease * cx + ease * ease * cardHandleX;
          const py = inv * inv * start.y + 2 * inv * ease * cy + ease * ease * cardHandleY;
          if (autoPullDomRef.current) {
            autoPullDomRef.current.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
          }
        } else if (apT <= 1.45) {
          const pullU = Math.min(1, (apT - 0.65) / 0.8);
          const easePull = 1 - Math.pow(1 - pullU, 2);
          const threshold = getOpenThresholdPx() + 34;
          const pullStartTipY = chainRef.current?.restTipY ?? window.innerHeight * 0.24;
          const curY = pullStartTipY + threshold * easePull;
          setProgrammaticDrag(true, window.innerWidth / 2, curY);
          if (autoPullDomRef.current) {
            autoPullDomRef.current.style.transform = `translate3d(${cardHandleX.toFixed(1)}px, ${(curY + 235).toFixed(1)}px, 0)`;
          }
        } else {
          setProgrammaticDrag(false, window.innerWidth / 2, tip.y);
          triggerOpenSequence();
        }
      }

      tickFrame(dtSec);
      tickerListenersRef.current.forEach((cb) => cb(dtSec));
    };

    rafId = window.requestAnimationFrame(onMasterTick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [
    isOpen,
    prefersReducedMotion,
    startDrop,
    tickFrame,
    getTipWorldPosition,
    getOpenThresholdPx,
    setProgrammaticDrag,
    triggerOpenSequence,
    chainRef,
    t.pullUnlock,
  ]);

  if (!isOpen || prefersReducedMotion) return null;

  return (
    <div
      ref={gateRef}
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Portfolio Gate"
      className="fixed inset-0 z-[70] bg-[#F8F7F4] overflow-hidden select-none text-[#111111]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-60"
        style={{
          backgroundImage: 'radial-gradient(rgba(17, 17, 17, 0.08) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      <div className="sr-only" aria-live="polite">
        {ariaStatus}
      </div>

      <InkFlower
        src="/sakura-left.webp"
        origin={[0.12, 0.22]}
        bloomActive={bloomActive}
        fadeOutProgress={fadeOutFlowers}
        reducedMotion={prefersReducedMotion}
        registerTicker={registerTicker}
        className="fixed -left-6 sm:left-0 top-10 sm:top-4 z-10 h-[44vh] sm:h-[58vh] w-[52vw] max-w-[440px]"
      />

      <InkFlower
        src="/sakura-right.webp"
        origin={[0.88, 0.3]}
        bloomActive={bloomActive}
        fadeOutProgress={fadeOutFlowers}
        reducedMotion={prefersReducedMotion}
        registerTicker={registerTicker}
        className="fixed -right-6 sm:right-0 bottom-14 sm:top-16 z-10 h-[42vh] sm:h-[58vh] w-[50vw] max-w-[440px]"
      />

      <button
        ref={skipBtnRef}
        type="button"
        onClick={triggerOpenSequence}
        data-magnetic-cta=""
        className="magnetic-draft fixed top-5 right-6 z-40 rounded-full border border-black/20 bg-white/95 px-4 py-1.5 font-mono-tech text-[11px] uppercase tracking-widest text-[#111111] transition hover:bg-[#111111] hover:text-[#FFFFFF] cursor-pointer"
      >
        <span className="magnetic-wipe-ring" aria-hidden="true" />
        <span>{t.skipBtn}</span>
      </button>

      <div ref={bigMaskRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[15]">
        <div
          ref={leftWordsRef}
          style={INITIAL_LEFT_WORDS_STYLE}
          className="hidden md:flex fixed right-[calc(50%+155px)] top-[calc(50%+68px)] flex-col items-end text-right font-bodoni-italic text-2xl lg:text-3xl leading-[1.08] text-[#111111]"
        >
          {LEFT_CAPTION.map((word) => (
            <span key={word}>{word}</span>
          ))}
        </div>

        <div
          ref={portWordRef}
          className="fixed right-4 sm:right-auto sm:left-[calc(50%+148px)] lg:left-[calc(50%+162px)] top-1/2 -translate-y-1/2 font-archivo font-black uppercase text-[#111111] leading-[0.82] tracking-[-0.04em]"
          style={{ fontSize: 'clamp(64px, 11vw, 190px)' }}
        >
          {PORT_LINES.map((line) => (
            <div key={line} className="overflow-hidden">
              {Array.from(line).map((char, cIdx) => (
                <span key={cIdx} style={INITIAL_GATE_LETTER_STYLE} className="gate-letter inline-block">
                  {char}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <Lanyard
        lang={lang}
        canvasRef={canvasRef}
        cardRef={cardRef}
        isDragging={isDragging}
        pullProgress={pullProgress}
        showHintChip={showHintChip}
        isExiting={isExiting}
        onPointerDown={(e) => {
          hasInteractedRef.current = true;
          handlePointerDown(e);
        }}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onKeyOpen={triggerOpenSequence}
      />

      <AgentCursors
        active={cursorsActive}
        isExiting={isExiting}
        cardRef={cardRef}
        autoPullActive={autoPullActive}
        autoPullDomRef={autoPullDomRef}
        registerTicker={registerTicker}
      />

      <p
        className={`fixed bottom-6 left-6 z-30 font-bodoni-italic text-[14px] text-[#111111] transition-opacity duration-400 ${
          isExiting ? 'opacity-0' : 'opacity-100'
        }`}
      >
        Design, data and AI.
      </p>

      <BootLog isOpen={isOpen} isExiting={isExiting} />
    </div>
  );
};
