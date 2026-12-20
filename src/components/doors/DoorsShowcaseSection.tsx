import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check } from 'lucide-react';
import { portfolioData, DisciplineDoorId, SelectedWorkItem, WindowId } from '../../data/portfolioData';
import { LanguageMode, translations } from '../../data/translations';
import { useScrollLock } from '../../lib/scrollLock';
import { ArchedDoor } from './ArchedDoor';
import { DisciplineWorkspaceOverlay } from './DisciplineWorkspaceOverlay';
import { KineticQuoteBackdrop } from './KineticQuoteBackdrop';

gsap.registerPlugin(ScrollTrigger);

export type ScrollTargetId = 'top' | 'work' | 'about' | 'doors' | 'experience' | 'contact';

export type DoorNavigationCommand =
  | { type: 'open'; doorId: DisciplineDoorId; seq: number }
  | { type: 'exit_to'; target: ScrollTargetId; seq: number };

type DoorPhase = 'closed' | 'preview' | 'swing_zoom' | 'open' | 'closing';

const DOOR_HASH_SET = new Set<DisciplineDoorId>(['web', 'app', 'uiux', 'graphic']);

function readDoorIdFromHash(): DisciplineDoorId | null {
  if (typeof window === 'undefined') return null;
  const raw = window.location.hash.replace(/^#/, '') as DisciplineDoorId;
  return DOOR_HASH_SET.has(raw) ? raw : null;
}

interface DoorsShowcaseSectionProps {
  lang: LanguageMode;
  theme?: 'light' | 'dark';
  doorCommand?: DoorNavigationCommand | null;
  studioHostEl?: HTMLElement | null;
  onActiveDoorChange?: (doorId: DisciplineDoorId | null) => void;
  onWorkspaceOpenChange?: (isOpen: boolean, capturedHomeScrollY?: number) => void;
  onRequestFocusDoors?: () => void;
  onExitNavigationComplete?: (target: ScrollTargetId) => void;
  onOpenWindow?: (id: WindowId) => void;
  onSelectCaseStudy?: (item: SelectedWorkItem) => void;
  onViewProjectsForDoor?: (doorId: DisciplineDoorId) => void;
}

export const DoorsShowcaseSection: React.FC<DoorsShowcaseSectionProps> = ({
  lang,
  theme = 'light',
  doorCommand = null,
  studioHostEl = null,
  onActiveDoorChange,
  onWorkspaceOpenChange,
  onRequestFocusDoors,
  onExitNavigationComplete,
  onOpenWindow,
  onSelectCaseStudy,
  onViewProjectsForDoor,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const initialDoor = readDoorIdFromHash();
  const [phase, setPhase] = useState<DoorPhase>(() => (initialDoor ? 'open' : 'closed'));
  const [activeDoorId, setActiveDoorId] = useState<DisciplineDoorId | null>(initialDoor);
  const [hoveredDoorId, setHoveredDoorId] = useState<DisciplineDoorId | null>(null);

  const phaseRef = useRef<DoorPhase>(phase);
  const activeDoorRef = useRef<DisciplineDoorId | null>(activeDoorId);
  const capturedHomeScrollRef = useRef<number>(0);
  phaseRef.current = phase;
  activeDoorRef.current = activeDoorId;

  // Lock background scroll only while the 3D doorway transition veil plays
  useScrollLock(
    'door-transition',
    phase === 'preview' || phase === 'swing_zoom' || phase === 'closing'
  );

  const doorsT = translations[lang].doorsSection;
  const activeDoor = portfolioData.doors.find((d) => d.id === activeDoorId) ?? null;
  const hoveredDoor =
    phase === 'closed' && hoveredDoorId
      ? portfolioData.doors.find((d) => d.id === hoveredDoorId) ?? null
      : null;

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  useLayoutEffect(() => {
    if (prefersReducedMotion || !headingRef.current || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headingRef.current,
        { clipPath: 'inset(0 100% 0 0)', opacity: 0.4 },
        {
          clipPath: 'inset(0 0% 0 0)',
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            once: true,
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, [prefersReducedMotion]);

  useEffect(() => {
    onActiveDoorChange?.(phase === 'open' ? activeDoorId : null);
  }, [phase, activeDoorId, onActiveDoorChange]);

  useEffect(() => {
    onWorkspaceOpenChange?.(phase === 'open', capturedHomeScrollRef.current);
  }, [phase, onWorkspaceOpenChange]);

  // Sequence: Closed Hallway -> Focus Door -> Preview -> 3D Hinge Swing (-78deg) & Zoom -> Open
  const runOpenDoorSequence = useCallback(
    (
      doorId: DisciplineDoorId,
      initialDelayMs = 0,
      options: { skipHistory?: boolean } = {}
    ) => {
      clearTimers();
      setHoveredDoorId(null);

      const enterStudio = () => {
        capturedHomeScrollRef.current =
          typeof window !== 'undefined' && phaseRef.current !== 'open'
            ? window.scrollY
            : capturedHomeScrollRef.current;
        if (!options.skipHistory && typeof window !== 'undefined' && readDoorIdFromHash() !== doorId) {
          window.history.pushState({ doorId }, '', `#${doorId}`);
        }
        setActiveDoorId(doorId);
        setPhase('open');
      };

      if (prefersReducedMotion) {
        enterStudio();
        return;
      }

      const startTimer = window.setTimeout(() => {
        capturedHomeScrollRef.current =
          typeof window !== 'undefined' ? window.scrollY : 0;
        setActiveDoorId(doorId);
        setPhase('preview');

        const beat2Timer = window.setTimeout(() => {
          setPhase('swing_zoom');
        }, 360);

        const beat3Timer = window.setTimeout(() => {
          enterStudio();
        }, 980);

        timersRef.current.push(beat2Timer, beat3Timer);
      }, initialDelayMs);

      timersRef.current.push(startTimer);
    },
    [clearTimers, prefersReducedMotion]
  );

  // Sequence: Exit Open Room -> Pull Out & Swing Door Shut (-78deg -> 0deg) -> Land on Hallway
  const runCloseDoorSequence = useCallback(
    (
      onLandedInHallway?: () => void,
      options: { skipHistory?: boolean; restoreFocusToDoor?: boolean } = {}
    ) => {
      clearTimers();
      const closingDoorId = activeDoorRef.current;

      if (!options.skipHistory && typeof window !== 'undefined' && readDoorIdFromHash()) {
        window.history.replaceState(null, '', '#doors');
      }

      const finishToHallway = () => {
        setPhase('closed');
        setActiveDoorId(null);
        setHoveredDoorId(null);

        if (options.restoreFocusToDoor && closingDoorId && !onLandedInHallway) {
          window.requestAnimationFrame(() => {
            const btn = document.querySelector<HTMLElement>(
              `[data-door-id="${closingDoorId}"]`
            );
            btn?.focus({ preventScroll: true });
          });
        }

        if (onLandedInHallway) {
          const t = window.setTimeout(onLandedInHallway, prefersReducedMotion ? 40 : 90);
          timersRef.current.push(t);
        }
      };

      if (prefersReducedMotion || phaseRef.current === 'closed') {
        finishToHallway();
        return;
      }

      setHoveredDoorId(null);
      setPhase('closing');

      const doneTimer = window.setTimeout(finishToHallway, 540);
      timersRef.current.push(doneTimer);
    },
    [clearTimers, prefersReducedMotion]
  );

  // Browser Back/Forward hash synchronization (`#web`, `#app`, `#uiux`, `#graphic`)
  useEffect(() => {
    const prevRestoration =
      typeof window !== 'undefined' && 'scrollRestoration' in window.history
        ? window.history.scrollRestoration
        : null;
    if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const onPopState = () => {
      const hashDoor = readDoorIdFromHash();
      if (!hashDoor) {
        if (phaseRef.current !== 'closed') {
          runCloseDoorSequence(undefined, { skipHistory: true, restoreFocusToDoor: true });
        }
        return;
      }
      if (phaseRef.current === 'closed') {
        runOpenDoorSequence(hashDoor, 0, { skipHistory: true });
      } else if (activeDoorRef.current !== hashDoor) {
        runCloseDoorSequence(
          () => {
            onRequestFocusDoors?.();
            runOpenDoorSequence(hashDoor, 120, { skipHistory: true });
          },
          { skipHistory: true }
        );
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      if (prevRestoration && 'scrollRestoration' in window.history) {
        window.history.scrollRestoration = prevRestoration;
      }
    };
  }, [runCloseDoorSequence, runOpenDoorSequence, onRequestFocusDoors]);

  // Process Navbar / Menu / Footer Navigation Commands as Physical Room-to-Room Corridor Transitions
  useEffect(() => {
    if (!doorCommand || doorCommand.seq === 0) return;

    if (doorCommand.type === 'open') {
      const targetDoor = doorCommand.doorId;

      // Already inside the requested door room -> glide smoothly back to top
      if (phaseRef.current === 'open' && activeDoorRef.current === targetDoor) {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
        return;
      }

      // Currently inside another room (e.g. App Development -> UI/UX Design):
      // 1) Close current room door back into #doors hallway
      // 2) Brief hallway hold showing all 4 doors
      // 3) Swing open destination room door & walk inside
      if (phaseRef.current === 'open' || phaseRef.current === 'swing_zoom' || phaseRef.current === 'preview') {
        runCloseDoorSequence(() => {
          onRequestFocusDoors?.();
          runOpenDoorSequence(targetDoor, 180);
        });
        return;
      }

      // Currently on Home / Story / Hallway (`phase === 'closed'`):
      // Bring #doors hallway squarely into view, then swing open destination door
      onRequestFocusDoors?.();
      const doorsRect = sectionRef.current?.getBoundingClientRect();
      const alreadyInHallwayView =
        doorsRect !== undefined && doorsRect.top >= -140 && doorsRect.top <= 260;
      runOpenDoorSequence(targetDoor, alreadyInHallwayView ? 60 : 260);
      return;
    }

    if (doorCommand.type === 'exit_to') {
      const scrollTarget = doorCommand.target;
      if (phaseRef.current === 'closed') {
        onExitNavigationComplete?.(scrollTarget);
      } else {
        // Play full door closing animation back onto #doors hallway BEFORE scrolling Home / Story / Contact
        runCloseDoorSequence(() => {
          onExitNavigationComplete?.(scrollTarget);
        });
      }
    }
  }, [
    doorCommand,
    runOpenDoorSequence,
    runCloseDoorSequence,
    onRequestFocusDoors,
    onExitNavigationComplete,
  ]);

  useEffect(() => {
    if (phase === 'closed' || phase === 'open') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.key === 'Escape') runCloseDoorSequence(undefined, { restoreFocusToDoor: true });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, runCloseDoorSequence]);

  const handleSelectDoor = (doorId: DisciplineDoorId) => {
    if (phase !== 'closed') return;
    runOpenDoorSequence(doorId, 0);
  };

  const isTransitionStage = phase === 'preview' || phase === 'swing_zoom' || phase === 'closing';
  const isZoomedIn = phase === 'swing_zoom';

  return (
    <section
      id="doors"
      ref={sectionRef}
      aria-label={doorsT.heading}
      onMouseLeave={() => setHoveredDoorId(null)}
      className="doors-ref-wall relative z-10 -mt-8 w-full overflow-hidden pt-24 sm:pt-28"
    >
      {/* Subtle plaster texture overlay */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
          phase === 'swing_zoom' ? 'opacity-0' : 'opacity-25'
        }`}
        style={{
          backgroundImage:
            'radial-gradient(rgba(26,24,24,0.06) 1px, transparent 0), radial-gradient(rgba(255,255,255,0.45) 1px, transparent 0)',
          backgroundSize: '28px 28px',
          backgroundPosition: '0 0, 14px 14px',
        }}
      />

      {/* Rotated Kinetic Beth Ellen Quote Marquee Behind the 4 Doors */}
      <KineticQuoteBackdrop containerRef={sectionRef} hidden={phase === 'swing_zoom'} />

      <div className="polish-container relative z-10">
        {/* Centered Header */}
        <motion.div
          animate={{
            opacity: phase === 'swing_zoom' ? 0 : 1,
            y: phase === 'swing_zoom' ? -12 : 0,
          }}
          transition={{ duration: prefersReducedMotion ? 0.05 : 0.3 }}
          className="text-center"
        >
          <h2
            ref={headingRef}
            className="font-display text-3xl sm:text-5xl lg:text-[56px] font-bold tracking-[-0.03em] text-[var(--ink)] leading-[1.08]"
          >
            {doorsT.heading}
          </h2>
          <p className="mt-3 text-[16px] text-[var(--mute)]">
            {doorsT.subline}
          </p>
        </motion.div>

        {/* Tall Slender Doors Composition Row (Zero vertical shift when hovering, 40px ground clearance) */}
        <LayoutGroup id="disciplines-doors-stage">
          <div className="relative mt-6 sm:mt-8 pt-2 pb-10 min-h-[460px] sm:min-h-[560px] flex flex-col justify-end">
            {/* Hover Preview Card positioned cleanly ABOVE the doors — never overlaps neighboring doors or plates */}
            <AnimatePresence>
              {hoveredDoor && phase === 'closed' && (
                <motion.div
                  key={`hover-side-${hoveredDoor.id}`}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                  onMouseEnter={() => setHoveredDoorId(hoveredDoor.id)}
                  onMouseLeave={() => setHoveredDoorId(null)}
                  data-door-hover-card={hoveredDoor.id}
                  className="pointer-events-auto hidden md:flex flex-col gap-3 mx-auto mb-6 z-30 w-full max-w-[780px] rounded-2xl border border-[var(--border)] bg-[var(--surface-card)]/96 p-5 sm:p-6 backdrop-blur-md shadow-[0_22px_48px_-18px_rgba(17,17,17,0.2)]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <span className="inline-flex items-center gap-2 font-mono-tech text-[13px] font-medium uppercase tracking-[0.12em] text-[var(--ink)]">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: hoveredDoor.wallColorHex }}
                        />
                        {doorsT.disciplines[hoveredDoor.id].nameplate}
                      </span>
                      <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[var(--ink)] leading-snug">
                        {doorsT.disciplines[hoveredDoor.id].subtitle}
                      </h3>
                    </div>

                    {onViewProjectsForDoor && (
                      <button
                        type="button"
                        data-door-view-projects={hoveredDoor.id}
                        onClick={() => {
                          const targetDoor = hoveredDoor.id;
                          setHoveredDoorId(null);
                          onViewProjectsForDoor(targetDoor);
                        }}
                        className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[var(--ink)] px-4 py-2 text-[13px] font-medium text-[var(--surface)] transition hover:opacity-88 cursor-pointer"
                      >
                        {doorsT.viewProjectsBtn}
                      </button>
                    )}
                  </div>

                  <ul className="grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-1.5 border-t border-[var(--border)] pt-3">
                    {doorsT.disciplines[hoveredDoor.id].bullets.slice(0, 5).map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-2 text-[13px] leading-snug text-[var(--mute)]"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--ink)]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Layer A: Closed 4 Tall Slender Arched Doors */}
            <div
              className={`grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5 items-end ${
                phase !== 'closed'
                  ? 'pointer-events-none absolute inset-x-0 bottom-0 z-10'
                  : 'relative z-10'
              }`}
            >
              {portfolioData.doors.map((door, idx) => {
                const isSelected = activeDoorId === door.id;
                const spec = doorsT.disciplines[door.id];
                const selectedIndex = portfolioData.doors.findIndex((d) => d.id === activeDoorId);
                const slideDir = selectedIndex !== -1 && idx < selectedIndex ? -44 : 44;
                const isHoveredThis = phase === 'closed' && hoveredDoorId === door.id;
                const isDimmedByHover = phase === 'closed' && hoveredDoorId !== null && hoveredDoorId !== door.id;

                if (isSelected && isTransitionStage) {
                  return (
                    <div
                      key={`slot-${door.id}`}
                      className="w-full max-w-[260px] mx-auto aspect-[9/19] opacity-0 pointer-events-none"
                      aria-hidden="true"
                    />
                  );
                }

                return (
                  <motion.div
                    key={door.id}
                    layoutId={`arched-door-shell-${door.id}`}
                    initial={
                      phase === 'closing' && !prefersReducedMotion
                        ? { opacity: 0.08, x: slideDir * 1.4, scale: 0.9 }
                        : false
                    }
                    animate={
                      phase === 'preview'
                        ? {
                            opacity: 0.1,
                            x: prefersReducedMotion ? 0 : slideDir,
                            scale: prefersReducedMotion ? 1 : 0.92,
                          }
                        : phase === 'swing_zoom'
                        ? {
                            opacity: 0,
                            x: prefersReducedMotion ? 0 : slideDir * 1.5,
                            scale: 0.88,
                          }
                        : { opacity: 1, x: 0, scale: 1 }
                    }
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.05 }
                        : { duration: phase === 'closing' ? 0.48 : 0.42, ease: [0.16, 1, 0.3, 1] }
                    }
                    className="w-full"
                  >
                    <ArchedDoor
                      config={door}
                      nameplate={spec.nameplate}
                      clickToEnterLabel={doorsT.clickToEnter}
                      isClosedInteractive={phase === 'closed'}
                      isSelected={false}
                      isDimmed={isDimmedByHover}
                      isHoveredCrack={isHoveredThis}
                      isSwingingOpen={false}
                      reducedMotion={prefersReducedMotion}
                      onHoverStart={() => setHoveredDoorId(door.id)}
                      onHoverEnd={() =>
                        setHoveredDoorId((prev) => (prev === door.id ? null : prev))
                      }
                      onSelect={() => handleSelectDoor(door.id)}
                    />
                  </motion.div>
                );
              })}
            </div>

            {/* Layer B: Bidirectional Walkthrough Zoom-In & Reverse Closing Door Pull-Out */}
            {activeDoor && isTransitionStage && (
              <motion.div
                key={phase === 'closing' ? `close-${activeDoor.id}` : `open-${activeDoor.id}`}
                initial={
                  phase === 'closing' && !prefersReducedMotion
                    ? { scale: 2.55, y: 20 }
                    : false
                }
                animate={
                  isZoomedIn && !prefersReducedMotion
                    ? { scale: 2.55, y: 20 }
                    : { scale: 1, y: 0 }
                }
                transition={{
                  duration: phase === 'closing' ? 0.52 : 0.68,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative z-20 flex flex-col md:flex-row items-center md:items-end justify-between gap-7 md:gap-10 pb-0 origin-[50%_38%] md:origin-[16%_52%]"
              >
                <motion.div
                  layoutId={`arched-door-shell-${activeDoor.id}`}
                  transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                  className="w-[215px] sm:w-[245px] md:w-[34%] max-w-[260px] shrink-0"
                >
                  <ArchedDoor
                    config={activeDoor}
                    nameplate={doorsT.disciplines[activeDoor.id].nameplate}
                    clickToEnterLabel={doorsT.clickToEnter}
                    isClosedInteractive={false}
                    isSelected={true}
                    isDimmed={false}
                    isHoveredCrack={false}
                    initialLeafRotateY={phase === 'closing' ? -78 : 0}
                    isSwingingOpen={phase === 'swing_zoom'}
                    reducedMotion={prefersReducedMotion}
                    onSelect={() => {}}
                  />
                </motion.div>

                {/* Preview Card stays hidden while closing smoothly so user watches hallway re-form cleanly */}
                {phase !== 'closing' && (
                  <motion.div
                    initial={prefersReducedMotion ? undefined : { opacity: 0, x: 24 }}
                    animate={phase === 'swing_zoom' ? { opacity: 0, x: 32 } : { opacity: 1, x: 0 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.05 }
                        : {
                            duration: phase === 'swing_zoom' ? 0.2 : 0.36,
                            ease: [0.16, 1, 0.3, 1],
                          }
                    }
                    className="mb-8 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface-card)]/95 p-6 sm:p-7 shadow-[0_24px_48px_-24px_rgba(17,17,17,0.24)]"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--ink)]">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: activeDoor.wallColorHex }}
                        />
                        {doorsT.disciplines[activeDoor.id].nameplate}
                      </span>
                      <span className="font-mono-tech text-[10px] tracking-[0.12em] text-[var(--mute)]">
                        {doorsT.enteringHint}
                      </span>
                    </div>

                    <h3 className="mt-2.5 font-display text-2xl sm:text-3xl font-bold text-[var(--ink)]">
                      {doorsT.disciplines[activeDoor.id].subtitle}
                    </h3>

                    <ul className="mt-4 space-y-2 border-t border-[var(--border)] pt-4">
                      {doorsT.disciplines[activeDoor.id].bullets.slice(0, 5).map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-start gap-2 text-sm leading-snug text-[var(--mute)]"
                        >
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--ink)]" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </motion.div>
            )}
          </div>
        </LayoutGroup>
      </div>

      {/* Ground Shadow + Crisp Skirting Baseboard Seam Meeting Story Paper Directly Below */}
      <div aria-hidden="true" className="relative z-10 w-full">
        <div
          className="mx-auto h-6 w-full max-w-[1420px]"
          style={{
            background:
              'radial-gradient(60% 100% at 50% 0%, rgba(17,17,17,0.14) 0%, transparent 78%)',
          }}
        />
        <div className="h-[14px] w-full border-t border-[var(--border)] bg-[var(--surface-subtle)] shadow-[0_2px_6px_rgba(17,17,17,0.08)]" />
      </div>

      {/* Beat 2 / Reverse Close: Theme Surface Rift Passage Veil */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {(phase === 'swing_zoom' || phase === 'closing') && !prefersReducedMotion && (
              <motion.div
                key="doorway-veil"
                initial={
                  phase === 'swing_zoom'
                    ? { opacity: 0, clipPath: 'inset(12% 18% 12% 18% round 24px)' }
                    : { opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 0px)' }
                }
                animate={
                  phase === 'swing_zoom'
                    ? { opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 0px)' }
                    : { opacity: 0, clipPath: 'inset(14% 20% 14% 20% round 24px)' }
                }
                exit={{ opacity: 0 }}
                transition={{
                  duration: phase === 'closing' ? 0.34 : 0.44,
                  delay: phase === 'swing_zoom' ? 0.26 : 0,
                  ease: [0.6, 0, 0.35, 1],
                }}
                className="pointer-events-none fixed inset-0 z-[32] bg-[var(--surface)]"
              />
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* Beat 3: Inside Door Room Studio mounted directly inside <main> (Zero CLS + One Scroller) */}
      {studioHostEl &&
        phase === 'open' &&
        activeDoor &&
        createPortal(
          <DisciplineWorkspaceOverlay
            key={`workspace-${activeDoor.id}`}
            door={activeDoor}
            lang={lang}
            theme={theme}
            reducedMotion={prefersReducedMotion}
            onBackToDoors={() =>
              runCloseDoorSequence(undefined, { restoreFocusToDoor: true })
            }
            onOpenWindow={onOpenWindow}
            onSelectCaseStudy={onSelectCaseStudy}
          />,
          studioHostEl
        )}
    </section>
  );
};
