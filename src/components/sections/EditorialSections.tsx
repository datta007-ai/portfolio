import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  FileUser,
  History,
  Languages,
  Layers,
  Mail,
  Send,
} from 'lucide-react';
import { ReachOutBlueprintForm } from '../contact/ReachOutBlueprintForm';
import { RoleFilteredWorkGrid, WorkTrack } from '../RecruiterConversion';
import { DOOR_TO_WORK_FILTER, RESUME_URL } from '../../config/portfolioPolish';
import {
  DisciplineDoorId,
  portfolioData,
  SelectedWorkItem,
  WindowId,
} from '../../data/portfolioData';
import { getAllowlistedLink } from '../../data/links';
import { copyTextSafely, getContactEmail, openSafeMailto } from '../../lib/security';
import { formatRelativeTime, useTelemetry } from '../../hooks/useTelemetry';
import { BLUEPRINT_INSPECTOR_EVENT } from '../devtools/BlueprintInspector';
import { EXAGGERATED_POP_SCALE, EXAGGERATED_TRANSITION } from '../../lib/motionPrinciples';
import { translations, LanguageMode } from '../../data/translations';
import {
  DoorNavigationCommand,
  DoorsShowcaseSection,
  ScrollTargetId,
} from '../doors/DoorsShowcaseSection';

interface EditorialSectionsProps {
  lang: LanguageMode;
  theme?: 'light' | 'dark';
  doorCommand?: DoorNavigationCommand | null;
  isDoorStudioOpen?: boolean;
  studioHostEl?: HTMLElement | null;
  onActiveDoorChange?: (doorId: DisciplineDoorId | null) => void;
  onDoorWorkspaceOpenChange?: (isOpen: boolean, capturedHomeScrollY?: number) => void;
  onRequestFocusDoors?: () => void;
  onExitNavigationComplete?: (target: ScrollTargetId) => void;
  onOpenDoorDirect?: (doorId: DisciplineDoorId) => void;
  onNavigateSection?: (target: ScrollTargetId) => void;
  onSelectCaseStudy: (item: SelectedWorkItem) => void;
  onOpenWindow: (id: WindowId) => void;
  onContactSubmittingChange?: (submitting: boolean) => void;
}

export const EditorialSections: React.FC<EditorialSectionsProps> = ({
  lang,
  theme = 'light',
  doorCommand = null,
  isDoorStudioOpen = false,
  studioHostEl = null,
  onActiveDoorChange,
  onDoorWorkspaceOpenChange,
  onRequestFocusDoors,
  onExitNavigationComplete,
  onOpenDoorDirect,
  onNavigateSection,
  onSelectCaseStudy,
  onOpenWindow,
  onContactSubmittingChange,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const telemetry = useTelemetry();
  const timelineCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const workSectionRef = useRef<HTMLElement | null>(null);
  const storyContainerRef = useRef<HTMLDivElement | null>(null);
  const footerContainerRef = useRef<HTMLElement | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const quoteRef = useRef<HTMLElement | null>(null);
  const [quoteInView, setQuoteInView] = useState(false);
  const contactFlipInnerRef = useRef<HTMLDivElement | null>(null);
  const contactTriggerRef = useRef<HTMLButtonElement | null>(null);
  const contactBackBtnRef = useRef<HTMLButtonElement | null>(null);
  const wasContactFlippedRef = useRef<boolean>(false);

  const [expandedTimelineIds, setExpandedTimelineIds] = useState<string[]>(['srm-ap']);
  const [activeTimelineIdx, setActiveTimelineIdx] = useState<number>(0);
  const [storyInView, setStoryInView] = useState<boolean>(false);
  const [footerInView, setFooterInView] = useState<boolean>(false);
  const [contactFlipped, setContactFlipped] = useState<boolean>(false);
  const [contactAnimating, setContactAnimating] = useState<boolean>(false);
  const [forcedWorkFilter, setForcedWorkFilter] = useState<{
    track: WorkTrack;
    seq: number;
  } | null>(null);
  const forcedFilterSeqRef = useRef<number>(0);

  useEffect(() => {
    const el = quoteRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setQuoteInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setQuoteInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const handleViewProjectsForDoor = (doorId: DisciplineDoorId) => {
    const track = DOOR_TO_WORK_FILTER[doorId] ?? 'All';
    forcedFilterSeqRef.current += 1;
    setForcedWorkFilter({ track, seq: forcedFilterSeqRef.current });
    onNavigateSection?.('work');
  };

  // Move focus cleanly to the visible face when the Contact 3D card flips
  useEffect(() => {
    if (contactFlipped && !wasContactFlippedRef.current) {
      window.requestAnimationFrame(() => contactBackBtnRef.current?.focus({ preventScroll: true }));
    } else if (!contactFlipped && wasContactFlippedRef.current) {
      window.requestAnimationFrame(() => contactTriggerRef.current?.focus({ preventScroll: true }));
    }
    wasContactFlippedRef.current = contactFlipped;
  }, [contactFlipped]);
  const [runtimeEmail, setRuntimeEmail] = useState<string>('');
  const [emailCopied, setEmailCopied] = useState(false);
  const [footerTimeText, setFooterTimeText] = useState<string>('');

  const isJa = lang === 'ja';
  const expT = translations[lang].experienceSection;
  const storyT = translations[lang].timelineStory;
  const footerT = translations[lang].footerSection;
  const footerBandT = translations[lang].footerBand;
  const headerExtT = translations[lang].headerExt;

  useEffect(() => {
    setRuntimeEmail(getContactEmail());
  }, []);

  useEffect(() => {
    const syncClock = () => {
      try {
        setFooterTimeText(
          new Intl.DateTimeFormat(lang === 'ja' ? 'ja-JP' : 'en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: lang !== 'ja',
          })
            .format(new Date())
            .toLowerCase()
        );
      } catch {
        setFooterTimeText('10:45pm');
      }
    };
    syncClock();
    const t = window.setInterval(syncClock, 15000);
    return () => window.clearInterval(t);
  }, [lang]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idxAttr = entry.target.getAttribute('data-timeline-idx');
            if (idxAttr !== null) {
              const parsed = Number(idxAttr);
              if (!Number.isNaN(parsed)) {
                setActiveTimelineIdx(parsed);
              }
            }
          }
        });
      },
      { rootMargin: '-32% 0px -45% 0px', threshold: 0.2 }
    );

    timelineCardRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  // Pause infinite off-screen ambient CSS animations when scrolled away or covered
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === storyContainerRef.current) {
            setStoryInView(entry.isIntersecting);
          } else if (entry.target === footerContainerRef.current) {
            setFooterInView(entry.isIntersecting);
          }
        });
      },
      { threshold: 0.01 }
    );
    if (storyContainerRef.current) obs.observe(storyContainerRef.current);
    if (footerContainerRef.current) obs.observe(footerContainerRef.current);
    return () => obs.disconnect();
  }, []);

  // Scroll-scrubbed #0D0D0D Contact curtain (scale 0.975 / radius 36px -> scale 1 / radius 28px)
  useEffect(() => {
    const el = footerContainerRef.current;
    if (!el || prefersReducedMotion || isDoorStudioOpen) return;

    let revertFn: (() => void) | null = null;
    void import('gsap/ScrollTrigger').then(({ ScrollTrigger: ST }) => {
      gsap.registerPlugin(ST);
      const ctx = gsap.context(() => {
        gsap.fromTo(
          el,
          { scale: 0.975, borderTopLeftRadius: 36, borderTopRightRadius: 36 },
          {
            scale: 1,
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top 95%',
              end: 'top 42%',
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
      });
      revertFn = () => ctx.revert();
    });

    return () => {
      revertFn?.();
    };
  }, [prefersReducedMotion, isDoorStudioOpen]);

  // Scroll-scrubbed giant footer wordmark reveal (yPercent: 28 -> 0)
  useEffect(() => {
    const wm = wordmarkRef.current;
    const footerEl = footerContainerRef.current;
    if (!wm || !footerEl || prefersReducedMotion || isDoorStudioOpen) return;

    let revertFn: (() => void) | null = null;
    void import('gsap/ScrollTrigger').then(({ ScrollTrigger: ST }) => {
      gsap.registerPlugin(ST);
      const ctx = gsap.context(() => {
        gsap.fromTo(
          wm,
          { yPercent: 28 },
          {
            yPercent: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: wm,
              start: 'top 98%',
              end: 'bottom 95%',
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
      });
      revertFn = () => ctx.revert();
    });

    return () => {
      revertFn?.();
    };
  }, [prefersReducedMotion, isDoorStudioOpen]);

  // GSAP 3D Book Flip for the #0D0D0D Contact card (with zero dead height when settled)
  useEffect(() => {
    const inner = contactFlipInnerRef.current;
    if (!inner) return;

    if (prefersReducedMotion) {
      setContactAnimating(false);
      gsap.set(inner, { rotateY: 0, y: 0 });
      return;
    }

    setContactAnimating(true);
    const tl = gsap.timeline({
      onComplete: () => {
        setContactAnimating(false);
      },
    });
    tl.to(inner, {
      rotateY: contactFlipped ? 180 : 0,
      duration: 0.55,
      ease: 'power3.inOut',
    }, 0)
      .to(inner, { y: -8, duration: 0.275, ease: 'power2.out' }, 0)
      .to(inner, { y: 0, duration: 0.275, ease: 'power2.in' }, 0.275);

    return () => {
      tl.kill();
    };
  }, [contactFlipped, prefersReducedMotion]);

  const handleToggleTimeline = (id: string) => {
    setExpandedTimelineIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCopyEmail = async () => {
    const email = runtimeEmail || getContactEmail();
    const ok = await copyTextSafely(email);
    if (ok) {
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 1600);
    }
  };

  const safeLinkedinHref = getAllowlistedLink('linkedinProfile');
  const safeGithubHref = getAllowlistedLink('githubProfile');
  const safeFigmaHref = getAllowlistedLink('figmaProfile');

  // Pure monochrome subtle Chalk paper tone per chapter (no warm peach/orange or blue wash)
  const chapterGlows = [
    { tl: 'rgba(17, 17, 17, 0.03)', br: 'rgba(17, 17, 17, 0.025)' },
    { tl: 'rgba(17, 17, 17, 0.025)', br: 'rgba(17, 17, 17, 0.03)' },
    { tl: 'rgba(17, 17, 17, 0.03)', br: 'rgba(17, 17, 17, 0.02)' },
  ];
  const currentGlow = chapterGlows[activeTimelineIdx] ?? chapterGlows[0];

  return (
    <div className="studio-canvas relative z-10 text-[var(--ink)]">
      {/* ================= FOUR ARCHED DOORS INTERACTIVE STAGE ================= */}
      <DoorsShowcaseSection
        lang={lang}
        theme={theme}
        doorCommand={doorCommand}
        studioHostEl={studioHostEl}
        onActiveDoorChange={onActiveDoorChange}
        onWorkspaceOpenChange={onDoorWorkspaceOpenChange}
        onRequestFocusDoors={onRequestFocusDoors}
        onExitNavigationComplete={onExitNavigationComplete}
        onOpenWindow={onOpenWindow}
        onSelectCaseStudy={onSelectCaseStudy}
        onViewProjectsForDoor={handleViewProjectsForDoor}
      />

      {/* ================= RESTRAINED HANDWRITTEN QUOTE MOMENT (Beth Ellen #1) ================= */}
      {!isDoorStudioOpen && (
        <section
          ref={quoteRef}
          aria-label="Design note"
          className="relative z-10 bg-[#F6F7F4] py-16 sm:py-24"
        >
          <div className="polish-container flex justify-center">
            <figure
              className="max-w-3xl text-center"
              style={{
                clipPath:
                  prefersReducedMotion || quoteInView
                    ? 'inset(0 0% 0 0)'
                    : 'inset(0 100% 0 0)',
                opacity: prefersReducedMotion || quoteInView ? 1 : 0,
                transition: prefersReducedMotion
                  ? 'opacity 0.12s ease'
                  : 'clip-path 0.75s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.5s ease',
              }}
            >
              <blockquote className="font-hand text-[20px] sm:text-[26px] lg:text-[32px] leading-[1.6] text-[rgba(13,13,13,0.86)]">
                <span className="block">Complexity is easy.</span>
                <span className="block">Making it feel obvious is the craft.</span>
              </blockquote>
              <figcaption className="font-hand mt-3 text-right text-[15px] sm:text-[18px] text-[rgba(13,13,13,0.62)]">
                — datta.
              </figcaption>
            </figure>
          </div>
        </section>
      )}

      {/* ================= 02 / WORK — DARK INK EDITORIAL LIST + CIRCULAR HOVER LENS ================= */}
      <section
        id="work"
        ref={workSectionRef}
        className={`relative z-10 bg-[var(--bg)] py-16 sm:py-20 ${
          isDoorStudioOpen ? 'hidden' : ''
        }`}
      >
        <div className="polish-container relative z-10">
          <RoleFilteredWorkGrid lang={lang} forcedFilter={forcedWorkFilter} />
        </div>
      </section>

      {/* ================= STORY & PROOF CONTINUUM ("Let's go back in time.") ================= */}
      <div id="proof" className={isDoorStudioOpen ? 'hidden' : ''}>
        <div
          ref={storyContainerRef}
          className="story-ref-paper relative border-t border-[var(--border)] shadow-[inset_0_28px_36px_-28px_rgba(17,17,17,0.14)] pb-28"
        >
        {/* Sticky Drifting Multi-Chapter Edge Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none sticky top-0 h-0 w-full z-0"
        >
          <div className="relative h-[100dvh] w-full overflow-hidden">
            <div
              className="story-amb-drift absolute inset-0 transition-all duration-700"
              style={{
                animationPlayState:
                  !storyInView || isDoorStudioOpen || prefersReducedMotion ? 'paused' : 'running',
                background: `radial-gradient(48% 54% at 0% 14%, ${currentGlow.tl} 0%, transparent 72%), radial-gradient(48% 54% at 100% 86%, ${currentGlow.br} 0%, transparent 72%)`,
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 50%, var(--story-center-glow) 28%, transparent 82%)',
              }}
            />
          </div>
        </div>

        {/* EXPERIENCE & EDUCATION ("Let's go back in time.") */}
        <section
          id="experience"
          className="polish-container relative z-10 pt-24 pb-20"
        >
          {(() => {
            const entries = portfolioData.timeline;
            const activeEntry = entries[activeTimelineIdx] ?? entries[0];
            const activeYearMatch = activeEntry.periodEn.match(/\d{4}/);
            const activeYearStr = activeYearMatch ? activeYearMatch[0] : '2026';
            const activePeriod = isJa ? activeEntry.periodJa : activeEntry.periodEn;
            const progressPct = ((activeTimelineIdx + 1) / entries.length) * 100;

            return (
              <div className="grid gap-12 lg:grid-cols-12 items-start">
                {/* Left Borderless Sticky Clock Stage (top: 120px) */}
                <div className="lg:col-span-5 lg:sticky lg:top-[120px] relative py-4">
                  <svg
                    viewBox="0 0 260 260"
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-10 -top-6 h-80 w-80 text-[var(--ink)] opacity-[0.07]"
                    fill="none"
                  >
                    <circle cx="130" cy="130" r="118" stroke="currentColor" strokeWidth="1" />
                    <circle cx="130" cy="130" r="90" stroke="currentColor" strokeWidth="1" strokeDasharray="3 5" />
                    <circle cx="130" cy="130" r="62" stroke="currentColor" strokeWidth="1" />
                    {Array.from({ length: 12 }).map((_, i) => (
                      <line
                        key={i}
                        x1="130"
                        y1="14"
                        x2="130"
                        y2="24"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        transform={`rotate(${i * 30} 130 130)`}
                      />
                    ))}
                  </svg>

                  <div className="relative z-10">
                    <div data-coordinate-header="03">
                      <p className="inline-flex items-center gap-2 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--mute)]">
                        <span aria-hidden="true" className="inline-block h-[2px] w-3 bg-[var(--ink)]" />
                        <span className="text-[var(--ink)]">03 //</span>
                        <span>{storyT.eyebrow}</span>
                      </p>
                      <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.35rem)] font-bold tracking-[-0.03em] text-[var(--ink)]">
                        {isJa ? (
                          storyT.heading
                        ) : (
                          <>
                            Let&apos;s go back in{' '}
                            <span className="font-editorial-serif text-[1.12em]">time.</span>
                          </>
                        )}
                      </h2>
                    </div>

                    {/* Massive 4-Digit Vertical Odometer Reel Year */}
                    <div className="mt-4 flex items-center gap-0.5 font-display text-[72px] sm:text-[96px] font-bold tracking-[-0.04em] text-[var(--ink)] leading-none">
                      {Array.from(activeYearStr).map((digit, dIdx) => (
                        <div key={dIdx} className="relative h-[1em] overflow-hidden">
                          <span aria-hidden="true" className="invisible inline-block tabular-nums">
                            {digit}
                          </span>
                          <AnimatePresence initial={false}>
                            <motion.span
                              key={`${dIdx}-${digit}`}
                              initial={prefersReducedMotion ? { opacity: 0.7 } : { y: '100%', opacity: 0 }}
                              animate={{ y: '0%', opacity: 1 }}
                              exit={prefersReducedMotion ? { opacity: 0 } : { y: '-100%', opacity: 0 }}
                              transition={{
                                duration: prefersReducedMotion ? 0.08 : 0.36,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className="absolute inset-0 inline-block tabular-nums"
                            >
                              {digit}
                            </motion.span>
                          </AnimatePresence>
                        </div>
                      ))}
                    </div>

                    <p className="mt-3 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--mute)]">
                      {activePeriod}
                    </p>

                    <div className="mt-5 flex items-center gap-3 max-w-[260px]">
                      <span className="inline-flex items-center gap-1.5 font-mono-tech text-[13px] font-semibold text-[var(--ink)]">
                        <History className="h-3.5 w-3.5 text-[var(--mute)]" />
                        <span>
                          {String(activeTimelineIdx + 1).padStart(2, '0')} /{' '}
                          {String(entries.length).padStart(2, '0')}
                        </span>
                      </span>

                      <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-[var(--border)]">
                        <motion.div
                          animate={{ width: `${progressPct}%` }}
                          transition={{ duration: prefersReducedMotion ? 0.05 : 0.3 }}
                          className="h-full rounded-full bg-[var(--ink)]"
                        />
                      </div>
                    </div>

                    {/* EDITABLE: Short intro paragraph under progress bar */}
                    <p className="mt-6 max-w-[30rem] text-[16px] leading-[1.6] text-[var(--mute)]">
                      {storyT.introParagraph}
                    </p>
                  </div>
                </div>

                {/* Right Vertical Track Timeline Items */}
                <div className="lg:col-span-7 relative border-l border-[var(--border)] pl-6 sm:pl-10 space-y-8">
                  <p className="font-mono-tech text-[11px] text-[var(--mute)] -mt-1">{expT.expandHint}</p>

                  {entries.map((entry, idx) => {
                    const expanded = expandedTimelineIds.includes(entry.id);
                    const isActiveRow = activeTimelineIdx === idx;
                    const bullets = isJa ? entry.bulletsJa : entry.bulletsEn;

                    return (
                      <div
                        key={entry.id}
                        ref={(el) => {
                          timelineCardRefs.current[idx] = el;
                        }}
                        data-timeline-idx={idx}
                        className="relative"
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute -left-[31px] sm:-left-[47px] top-4 h-3.5 w-3.5 rounded-full border-2 border-[var(--surface)] transition-all ${
                            isActiveRow
                              ? idx === 0
                                ? 'bg-[#7FB069] shadow-[0_0_0_5px_rgba(127,176,105,0.22)] scale-110'
                                : 'bg-[var(--ink)] scale-110'
                              : 'bg-[var(--mute)]/45'
                          }`}
                        />

                        <div
                          className={`rounded-2xl transition-opacity duration-300 ${
                            expanded || isActiveRow ? 'opacity-100' : 'opacity-90 hover:opacity-100'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTimelineIdx(idx);
                              handleToggleTimeline(entry.id);
                            }}
                            aria-expanded={expanded}
                            className="w-full py-2 text-left flex flex-nowrap items-start justify-between gap-4 cursor-pointer"
                          >
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2.5">
                                <span className="font-mono-tech text-[13px] uppercase tracking-[0.08em] text-[var(--mute)]">
                                  {isJa ? entry.periodJa : entry.periodEn}
                                </span>
                                <span className="rounded-full border border-[var(--border)] bg-[var(--surface-card)] px-2.5 py-0.5 font-mono-tech text-[13px] font-medium uppercase text-[var(--ink)]">
                                  {isJa ? entry.kindJa : entry.kindEn}
                                </span>
                              </div>
                              <h3 className="mt-1.5 font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink)]">
                                {isJa ? entry.titleJa : entry.titleEn}
                              </h3>
                              <p className="text-[16px] font-normal text-[var(--mute)]">
                                {isJa ? entry.subtitleJa : entry.subtitleEn}
                              </p>
                            </div>

                            <ChevronDown
                              className={`mt-1.5 h-5 w-5 shrink-0 text-[var(--ink)] transition-transform duration-200 ${
                                expanded ? 'rotate-180' : ''
                              }`}
                            />
                          </button>

                          <AnimatePresence initial={false}>
                            {expanded && (
                              <motion.div
                                initial={
                                  prefersReducedMotion
                                    ? { opacity: 0 }
                                    : { height: 0, opacity: 0 }
                                }
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={
                                  prefersReducedMotion
                                    ? { opacity: 0 }
                                    : { height: 0, opacity: 0 }
                                }
                                transition={{
                                  duration: prefersReducedMotion ? 0.12 : 0.4,
                                  ease: [0.22, 1, 0.36, 1],
                                }}
                                className="overflow-hidden"
                              >
                                <ul className="mt-3 space-y-2 border-t border-[var(--border)] pt-3 text-[16px] leading-relaxed text-[var(--ink)]/90">
                                  {bullets.map((b, i) => (
                                    <motion.li
                                      key={i}
                                      initial={
                                        prefersReducedMotion ? undefined : { opacity: 0, y: 8 }
                                      }
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{
                                        duration: prefersReducedMotion ? 0 : 0.28,
                                        delay: prefersReducedMotion ? 0 : i * 0.035,
                                        ease: [0.22, 1, 0.36, 1],
                                      }}
                                      className="flex items-start gap-2.5"
                                    >
                                      <span className="text-[var(--mute)]">—</span>
                                      <span>{b}</span>
                                    </motion.li>
                                  ))}
                                </ul>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </section>
      </div>
      </div>

      {/* ================= CONTACT FOOTER (Locked #0D0D0D Charcoal Monochrome Surface) ================= */}
      <footer
        id="contact"
        ref={footerContainerRef}
        style={
          {
            '--ink': '#F4F4F2',
            '--mute': '#9A9A95',
            '--border': 'rgba(244, 244, 242, 0.16)',
            '--btn-primary-bg': '#F4F4F2',
            '--btn-primary-ink': '#0D0D0D',
            '--btn-secondary-bg': '#171717',
            '--btn-secondary-ink': '#F4F4F2',
            '--surface-card': '#171717',
            '--bp-bg': '#141414',
            '--bp-card': '#1C1C1B',
            '--bp-ink': '#F4F4F2',
            '--bp-navy': '#F4F4F2',
            '--bp-navy-ink': '#0D0D0D',
            '--bp-steel': '#A8A8A3',
            '--bp-muted': '#8E8E89',
            '--bp-line': 'rgba(244, 244, 242, 0.16)',
            '--bp-grid': 'rgba(244, 244, 242, 0.04)',
            '--steel': '#A8A8A3',
            '--navy': '#F4F4F2',
          } as React.CSSProperties
        }
        className={`relative z-20 -mt-8 overflow-hidden rounded-t-[28px] border-t border-white/10 bg-[#0D0D0D] text-[#F4F4F2] pt-16 sm:pt-24 pb-16 shadow-[0_-12px_32px_-16px_rgba(0,0,0,0.45)] ${
          isDoorStudioOpen ? 'hidden' : ''
        }`}
      >
        {/* Section-Local Dark Architectural Backdrop + Inverted 6-Col Grid strictly inside 04 / CONTACT */}
        <div className="arch-grid-overlay arch-grid-overlay--dark" aria-hidden="true" />
        <div
          aria-hidden="true"
          data-contact-local-bg=""
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            className="section-drift-sweep-dark absolute -inset-y-12 right-0 w-[62%]"
            style={{
              animationPlayState:
                !footerInView || isDoorStudioOpen || prefersReducedMotion ? 'paused' : 'running',
            }}
          />
        </div>

        <div className="polish-container relative z-10">
          {/* 3D Book Flip Contact Card wrapped strictly in monochrome rotating BorderBeam */}
          <div
            data-contact-border-beam=""
            data-active={footerInView && !prefersReducedMotion ? 'true' : 'false'}
            className="contact-mono-beam w-full"
          >
            <div
              className="book-flip-scene w-full rounded-[24px]"
              data-contact-flip-state={contactFlipped ? 'back' : 'front'}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && contactFlipped) {
                  e.stopPropagation();
                  setContactFlipped(false);
                }
              }}
            >
            <div ref={contactFlipInnerRef} className="book-flip-card grid">
              {/* FRONT FACE: Editorial Lockup + Quick Actions + Right Details Column */}
              <div
                aria-hidden={contactFlipped}
                inert={contactFlipped || undefined}
                className={`book-flip-face col-start-1 row-start-1 rounded-[24px] border border-white/10 bg-[#121211]/85 p-6 sm:p-10 shadow-[0_24px_48px_-28px_rgba(0,0,0,0.65)] ${
                  contactFlipped ? 'pointer-events-none' : ''
                } ${contactFlipped && !contactAnimating ? 'hidden' : ''}`}
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                  <div className="lg:col-span-8">
                    <div className="inline-flex items-center gap-2.5 font-mono-tech text-[13px] font-medium uppercase tracking-[0.14em] text-[#9A9A95]">
                      <span className="h-2 w-2 rounded-full bg-[#4ADE80]/90" aria-hidden="true" />
                      <span>{isJa ? footerBandT.badge : 'AVAILABLE FOR NEW WORK'}</span>
                    </div>

                    <div className="mt-5" data-coordinate-header="04">
                      <p className="inline-flex items-center gap-2 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A9A95]">
                        <span aria-hidden="true" className="inline-block h-[2px] w-3 bg-[#F4F4F2]" />
                        <span className="text-[#F4F4F2]">04 //</span>
                        <span>{headerExtT.navContact}</span>
                      </p>
                      <h2 className="mt-2 font-display text-[clamp(2.1rem,4vw,3.6rem)] font-black tracking-[-0.035em] leading-[1.0]">
                        <span className="block text-[#F4F4F2]">
                          {isJa ? (
                            footerBandT.headlinePrimary
                          ) : (
                            <>
                              Need something{' '}
                              <span className="font-editorial-serif text-[1.08em] font-normal">
                                built?
                              </span>
                            </>
                          )}
                        </span>
                        <span className="block text-[#787874]">{footerBandT.headlineSecondary}</span>
                      </h2>
                    </div>

                    <p className="mt-4 max-w-xl text-[16px] leading-[1.55] text-[#9A9A95]">
                      {footerBandT.subcopy}
                    </p>

                    {/* Beth Ellen Placement 02 — Quiet Handwritten Sign-Off */}
                    <p
                      aria-hidden="true"
                      className="font-hand mt-4 inline-block text-[18px] sm:text-[20px] text-[rgba(244,244,242,0.78)] select-none"
                      style={{
                        transform: 'rotate(-2deg)',
                        clipPath:
                          prefersReducedMotion || footerInView
                            ? 'inset(0 0% 0 0)'
                            : 'inset(0 100% 0 0)',
                        opacity: prefersReducedMotion || footerInView ? 1 : 0,
                        transition: prefersReducedMotion
                          ? 'opacity 0.12s ease'
                          : 'clip-path 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.1s, opacity 0.5s ease 0.1s',
                      }}
                    >
                      — datta.
                    </p>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <button
                        ref={contactTriggerRef}
                        type="button"
                        aria-expanded={contactFlipped}
                        tabIndex={contactFlipped ? -1 : 0}
                        onClick={() => setContactFlipped(true)}
                        data-contact-flip-trigger=""
                        className="inline-flex items-center gap-2 rounded-full bg-[#F4F4F2] px-6 py-3 font-mono-tech text-[13px] font-semibold text-[#0D0D0D] transition hover:opacity-90 cursor-pointer"
                      >
                        <span>{isJa ? '問い合わせを開く' : 'Hire me'}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        tabIndex={contactFlipped ? -1 : 0}
                        onClick={() => onNavigateSection?.('work')}
                        className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-transparent px-5 py-3 font-mono-tech text-[13px] font-medium text-[#F4F4F2] transition hover:border-white/50 cursor-pointer"
                      >
                        <span>{isJa ? '制作実績を見る' : 'See my work'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Right-Hand Info Column (existing facts only) */}
                  <aside className="lg:col-span-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4 text-[#EAEAE6]">
                    <div className="space-y-2">
                      <p className="font-mono-tech text-[13px] uppercase tracking-[0.1em] text-[#9A9A95]">
                        {footerBandT.colStatus}
                      </p>
                      <p className="text-[16px] font-medium text-[#F4F4F2]">
                        {footerBandT.statusLines[0]}
                      </p>
                      <p className="text-[14px] text-[#B5B5B0]">
                        {footerBandT.statusLines[1]}
                      </p>
                    </div>

                    <div className="border-t border-white/10 pt-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="min-w-0 truncate font-mono-tech text-[13px] text-[#F4F4F2]">
                          {runtimeEmail || getContactEmail()}
                        </span>
                        <button
                          type="button"
                          tabIndex={contactFlipped ? -1 : 0}
                          onClick={handleCopyEmail}
                          aria-label={footerBandT.copyEmailBtn}
                          className="shrink-0 inline-flex items-center gap-1 rounded-full border border-white/20 bg-[#1A1A19] px-3 py-1 font-mono-tech text-[13px] text-[#F4F4F2] transition hover:border-white/50 cursor-pointer"
                        >
                          {emailCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                              <span>{footerBandT.copyEmailToast}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{footerBandT.copyEmailBtn}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
                      <a
                        href={safeLinkedinHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={contactFlipped ? -1 : 0}
                        aria-label="LinkedIn"
                        className="inline-flex items-center gap-1 rounded-full border border-white/18 px-3 py-1.5 text-[13px] font-medium text-[#F4F4F2] transition hover:border-white/50"
                      >
                        LinkedIn <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      <a
                        href={safeGithubHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={contactFlipped ? -1 : 0}
                        aria-label="GitHub"
                        className="inline-flex items-center gap-1 rounded-full border border-white/18 px-3 py-1.5 text-[13px] font-medium text-[#F4F4F2] transition hover:border-white/50"
                      >
                        GitHub <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      <a
                        href={safeFigmaHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={contactFlipped ? -1 : 0}
                        aria-label="Figma"
                        className="inline-flex items-center gap-1 rounded-full border border-white/18 px-3 py-1.5 text-[13px] font-medium text-[#F4F4F2] transition hover:border-white/50"
                      >
                        Figma <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </aside>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-6">
                  <motion.button
                    type="button"
                    data-no-tactile=""
                    tabIndex={contactFlipped ? -1 : 0}
                    onClick={handleCopyEmail}
                    animate={emailCopied && !prefersReducedMotion ? { scale: EXAGGERATED_POP_SCALE } : { scale: 1 }}
                    transition={EXAGGERATED_TRANSITION}
                    className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-[#1A1A19] px-4 py-2 font-mono-tech text-[11px] font-medium text-[#F4F4F2] transition hover:border-white/45 cursor-pointer"
                  >
                    {emailCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>
                      {emailCopied ? footerT.copiedEmail : runtimeEmail} ({footerT.copyEmail})
                    </span>
                  </motion.button>

                  <button
                    type="button"
                    tabIndex={contactFlipped ? -1 : 0}
                    onClick={() => openSafeMailto(runtimeEmail || getContactEmail())}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-[#1A1A19] px-4 py-2 font-mono-tech text-[11px] font-medium text-[#F4F4F2] transition hover:border-white/45 cursor-pointer"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>{footerT.openMail}</span>
                  </button>

                  <a
                    href="/resume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={contactFlipped ? -1 : 0}
                    role="button"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-[#1A1A19] px-4 py-2 font-mono-tech text-[11px] font-medium text-[#F4F4F2] transition hover:border-white/45 cursor-pointer"
                  >
                    <FileUser className="h-3.5 w-3.5" />
                    <span>{footerT.resumeBtn}</span>
                  </a>

                  <button
                    type="button"
                    tabIndex={contactFlipped ? -1 : 0}
                    onClick={() => onOpenWindow('figma')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-[#1A1A19] px-4 py-2 font-mono-tech text-[11px] font-medium text-[#F4F4F2] transition hover:border-white/45 cursor-pointer"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>{translations[lang].dock.apps.figma.label}</span>
                  </button>

                  <button
                    type="button"
                    tabIndex={contactFlipped ? -1 : 0}
                    onClick={() => onOpenWindow('nihongo')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-[#1A1A19] px-4 py-2 font-mono-tech text-[11px] font-medium text-[#F4F4F2] transition hover:border-white/45 cursor-pointer"
                  >
                    <Languages className="h-3.5 w-3.5" />
                    <span>{translations[lang].dock.apps.nihongo.label}</span>
                  </button>

                  <button
                    type="button"
                    tabIndex={contactFlipped ? -1 : 0}
                    onClick={() => onOpenWindow('contact')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-[#1A1A19] px-4 py-2 font-mono-tech text-[11px] font-medium text-[#F4F4F2] transition hover:border-white/45 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{translations[lang].apps.contact.reachOutBtn}</span>
                  </button>
                </div>
              </div>

              {/* BACK FACE: Live Web3Forms Intake Form */}
              <div
                aria-hidden={!contactFlipped}
                inert={!contactFlipped || undefined}
                style={{ transform: prefersReducedMotion ? 'none' : undefined }}
                className={`book-flip-face ${
                  prefersReducedMotion ? '' : 'book-flip-face--back'
                } col-start-1 row-start-1 rounded-[24px] border border-white/15 bg-[#121211] p-4 sm:p-6 shadow-[0_24px_48px_-28px_rgba(0,0,0,0.65)] ${
                  !contactFlipped ? 'pointer-events-none' : ''
                } ${!contactFlipped && !contactAnimating ? 'hidden' : ''}`}
              >
                <div className="mb-3.5 flex items-center justify-between gap-3">
                  <span className="font-mono-tech text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#9A9A95]">
                    {isJa
                      ? '04 // お問い合わせ — ダイレクト送信'
                      : '04 // CONTACT — DIRECT DISPATCH'}
                  </span>
                  <button
                    ref={contactBackBtnRef}
                    type="button"
                    aria-expanded={contactFlipped}
                    tabIndex={contactFlipped ? 0 : -1}
                    onClick={() => setContactFlipped(false)}
                    data-contact-flip-back=""
                    className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 font-mono-tech text-[11px] font-medium text-[#F4F4F2] backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-white/35 hover:bg-white/[0.08] cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
                    <span>{isJa ? '戻る' : 'Back'}</span>
                    <span
                      aria-hidden="true"
                      className="hidden sm:inline-flex items-center rounded-[4px] border border-white/14 bg-white/[0.04] px-1.5 py-0.5 text-[9.5px] tracking-[0.08em] text-[#9A9A95]"
                    >
                      ESC
                    </span>
                  </button>
                </div>
                <section id="reach-out" aria-label={translations[lang].apps.contact.reachOut.heading}>
                  <ReachOutBlueprintForm
                    lang={lang}
                    variant="section"
                    onSubmittingChange={onContactSubmittingChange}
                  />
                </section>
              </div>
            </div>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 border-t border-white/10 pt-12 antialiased">
            <div>
              <p className="font-mono-tech text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#7A7A76] mb-4">
                {footerBandT.colWork}
              </p>
              <div className="grid grid-cols-2 gap-y-2.5 gap-x-4">
                {portfolioData.doors.map((d) => {
                  const titleCaseEn: Record<string, string> = {
                    web: 'Web Development',
                    app: 'App Development',
                    uiux: 'UI/UX Design',
                    graphic: 'Graphic Design',
                  };
                  const label = isJa
                    ? translations[lang].doorsSection.disciplines[d.id].nameplate
                    : (titleCaseEn[d.id] ?? translations[lang].doorsSection.disciplines[d.id].nameplate);
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => onOpenDoorDirect?.(d.id)}
                      className="text-left text-[13.5px] font-normal tracking-[-0.01em] text-[#EAEAE6] transition hover:text-white hover:opacity-80 cursor-pointer"
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="font-mono-tech text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#7A7A76] mb-4">
                {footerBandT.colNavigate}
              </p>
              <div className="grid grid-cols-2 gap-y-2.5 gap-x-4">
                {footerBandT.navItems.map((navItem) => (
                  <button
                    key={navItem.target}
                    type="button"
                    onClick={() => onNavigateSection?.(navItem.target)}
                    className="text-left text-[13.5px] font-normal tracking-[-0.01em] text-[#EAEAE6] transition hover:text-white hover:opacity-80 cursor-pointer"
                  >
                    {navItem.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => onNavigateSection?.('work')}
                  className="text-left text-[13.5px] font-normal tracking-[-0.01em] text-[#EAEAE6] transition hover:text-white hover:opacity-80 cursor-pointer"
                >
                  {headerExtT.navWork}
                </button>
                <a
                  href={RESUME_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-left text-[13.5px] font-normal tracking-[-0.01em] text-[#EAEAE6] transition hover:text-white hover:opacity-80"
                >
                  {headerExtT.resumeBtn} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div>
              <p className="font-mono-tech text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#7A7A76] mb-4">
                {footerBandT.colStatus}
              </p>
              <ul className="space-y-1.5 text-[13.5px] font-normal tracking-[-0.01em] text-[#EAEAE6]">
                {footerBandT.statusLines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
                <li className="pt-0.5 font-mono-tech text-[12px] font-normal tabular-nums text-[#8A8A85]">
                  {headerExtT.localTime}: {footerTimeText}
                </li>
                {telemetry?.commit && (
                  <li
                    data-telemetry-commit=""
                    className="pt-0.5 font-mono-tech text-[11px] font-normal uppercase tracking-[0.06em] tabular-nums text-[#7A7A76]"
                  >
                    MAIN @ {telemetry.commit.sha} · {formatRelativeTime(telemetry.commit.timestamp)}
                  </li>
                )}
              </ul>

              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={safeLinkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#2A2A2A] bg-transparent px-3.5 py-1.5 text-[12px] font-medium text-[#F4F4F2] transition-colors hover:border-[#F4F4F2]/50 hover:bg-white/[0.06]"
                >
                  LinkedIn <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
                <a
                  href={safeGithubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#2A2A2A] bg-transparent px-3.5 py-1.5 text-[12px] font-medium text-[#F4F4F2] transition-colors hover:border-[#F4F4F2]/50 hover:bg-white/[0.06]"
                >
                  GitHub <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
                <a
                  href={safeFigmaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#2A2A2A] bg-transparent px-3.5 py-1.5 text-[12px] font-medium text-[#F4F4F2] transition-colors hover:border-[#F4F4F2]/50 hover:bg-white/[0.06]"
                >
                  Figma <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
                <a
                  href="https://haridatta.substack.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-footer-substack=""
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#2A2A2A] bg-transparent px-3.5 py-1.5 text-[12px] font-medium text-[#F4F4F2] transition-colors hover:border-[#F4F4F2]/50 hover:bg-white/[0.06]"
                >
                  Substack <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <div
            data-footer-bottom-bar=""
            className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6 font-mono-tech text-[13px] text-[var(--mute)]"
          >
            <span>{footerT.copyright}</span>
            <span title={footerBandT.privacyTooltip} className="cursor-help underline decoration-dotted underline-offset-4">
              {footerBandT.privacyLabel}
            </span>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent(BLUEPRINT_INSPECTOR_EVENT))}
                data-blueprint-sys-toggle=""
                title="Toggle Blueprint Inspector (Shift + D)"
                className="inline-flex items-center gap-1 rounded-full border border-[#2A2A2A] px-2.5 py-0.5 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#8A8A85] transition hover:border-[#F4F4F2]/45 hover:text-[#F4F4F2] cursor-pointer"
              >
                SYS
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection?.('top')}
                className="inline-flex items-center gap-1.5 font-medium text-[var(--ink)] transition hover:opacity-70 cursor-pointer"
              >
                <span>{headerExtT.backToTop}</span>
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Giant Edge-to-Edge Architectural Footer Wordmark */}
        <div
          aria-hidden="true"
          className="relative z-0 mt-10 w-full overflow-hidden pb-0 pt-2 select-none"
          style={{
            maskImage: 'linear-gradient(to bottom, #000 0%, #000 62%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 62%, transparent 100%)',
          }}
        >
          <div
            ref={wordmarkRef}
            className="text-center font-display font-bold uppercase whitespace-nowrap text-[rgba(244,244,242,0.09)] transition-colors duration-300 hover:text-[rgba(244,244,242,0.16)] will-change-transform"
            style={{
              fontSize: 'clamp(2.5rem, 11.4vw, 13rem)',
              letterSpacing: '-0.045em',
              lineHeight: 0.82,
            }}
          >
            DATTA AYYAGARI
          </div>
        </div>
      </footer>
    </div>
  );
};
