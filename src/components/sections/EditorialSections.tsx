import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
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
import { ReplayIntroTrigger } from '../PortfolioMotionPolish';
import { RoleFilteredWorkGrid } from '../RecruiterConversion';
import {
  DisciplineDoorId,
  portfolioData,
  SelectedWorkItem,
  WindowId,
} from '../../data/portfolioData';
import { getAllowlistedLink } from '../../data/links';
import { copyTextSafely, getContactEmail, openSafeMailto } from '../../lib/security';
import { EXAGGERATED_POP_SCALE, EXAGGERATED_TRANSITION } from '../../lib/motionPrinciples';
import { translations, LanguageMode } from '../../data/translations';
import {
  DoorNavigationCommand,
  DoorsShowcaseSection,
  ScrollTargetId,
} from '../doors/DoorsShowcaseSection';

interface EditorialSectionsProps {
  lang: LanguageMode;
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
  onReplayIntro?: () => void;
  onContactSubmittingChange?: (submitting: boolean) => void;
}

export const EditorialSections: React.FC<EditorialSectionsProps> = ({
  lang,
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
  onReplayIntro,
  onContactSubmittingChange,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const timelineCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const storyContainerRef = useRef<HTMLDivElement | null>(null);
  const footerContainerRef = useRef<HTMLElement | null>(null);

  const [expandedTimelineIds, setExpandedTimelineIds] = useState<string[]>(['srm-ap']);
  const [activeTimelineIdx, setActiveTimelineIdx] = useState<number>(0);
  const [storyInView, setStoryInView] = useState<boolean>(false);
  const [footerInView, setFooterInView] = useState<boolean>(false);
  const [runtimeEmail, setRuntimeEmail] = useState<string>('');
  const [emailCopied, setEmailCopied] = useState(false);
  const [footerTimeText, setFooterTimeText] = useState<string>('');

  const isJa = lang === 'ja';
  const expT = translations[lang].experienceSection;
  const storyT = translations[lang].timelineStory;
  const footerT = translations[lang].footerSection;
  const footerBandT = translations[lang].footerBand;
  const headerExtT = translations[lang].headerExt;
  const convT = translations[lang].conversionPack;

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

  // Dynamic ambient corner glow colors per active timeline chapter
  const chapterGlows = [
    { tl: 'rgba(226, 122, 58, 0.34)', br: 'rgba(92, 132, 202, 0.30)' },
    { tl: 'rgba(132, 174, 104, 0.32)', br: 'rgba(92, 132, 202, 0.28)' },
    { tl: 'rgba(226, 178, 70, 0.32)', br: 'rgba(178, 142, 132, 0.28)' },
  ];
  const currentGlow = chapterGlows[activeTimelineIdx] ?? chapterGlows[0];

  return (
    <div className="studio-canvas relative z-10 text-[var(--ink)]">
      {/* ================= FOUR ARCHED DOORS INTERACTIVE STAGE ================= */}
      <DoorsShowcaseSection
        lang={lang}
        doorCommand={doorCommand}
        studioHostEl={studioHostEl}
        onActiveDoorChange={onActiveDoorChange}
        onWorkspaceOpenChange={onDoorWorkspaceOpenChange}
        onRequestFocusDoors={onRequestFocusDoors}
        onExitNavigationComplete={onExitNavigationComplete}
        onOpenWindow={onOpenWindow}
        onSelectCaseStudy={onSelectCaseStudy}
      />

      {/* ================= ROLE-FILTERED SELECTED WORK MATRIX (GSAP Flip) ================= */}
      <section
        id="work"
        className={`relative z-10 border-t border-[var(--border)] bg-[var(--bp-bg)] py-16 sm:py-20 ${
          isDoorStudioOpen ? 'hidden' : ''
        }`}
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--bp-grid) 1px, transparent 1px), linear-gradient(to bottom, var(--bp-grid) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      >
        <div className="mx-auto max-w-[82rem] px-5 sm:px-10 md:pr-28">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--bp-line)] pb-5">
            <div>
              <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FF5A36]">
                02 // {convT.workEyebrow}
              </p>
              <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[var(--bp-ink)]">
                {convT.workHeading}
              </h2>
            </div>
            <p className="max-w-md text-xs sm:text-sm leading-relaxed text-[var(--bp-muted)]">
              {convT.workSubheading}
            </p>
          </div>

          <RoleFilteredWorkGrid lang={lang} />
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
          className="relative z-10 mx-auto max-w-[82rem] px-5 sm:px-10 pt-24 pb-20"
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
                {/* Left Borderless Sticky Clock Stage */}
                <div className="lg:col-span-5 lg:sticky lg:top-28 relative py-4">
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
                    <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--mute)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--mute)]" />
                      <span>{storyT.eyebrow}</span>
                    </div>

                    <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[var(--ink)]">
                      {storyT.heading}
                    </h2>

                    {/* Massive 4-Digit Vertical Odometer Reel Year */}
                    <div className="mt-4 flex items-center gap-0.5 font-display text-[72px] sm:text-[96px] font-bold tracking-[-0.04em] text-[var(--ink)] leading-none">
                      {Array.from(activeYearStr).map((digit, dIdx) => (
                        <div key={dIdx} className="relative h-[1em] overflow-hidden">
                          <AnimatePresence mode="popLayout" initial={false}>
                            <motion.span
                              key={`${dIdx}-${digit}`}
                              initial={prefersReducedMotion ? { opacity: 0.7 } : { y: '100%', opacity: 0 }}
                              animate={{ y: '0%', opacity: 1 }}
                              exit={prefersReducedMotion ? { opacity: 0 } : { y: '-100%', opacity: 0 }}
                              transition={{
                                duration: prefersReducedMotion ? 0.08 : 0.36,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className="inline-block tabular-nums"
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
                      <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs font-semibold text-[var(--ink)]">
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
                            isActiveRow ? 'opacity-100' : 'opacity-60 hover:opacity-90'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTimelineIdx(idx);
                              handleToggleTimeline(entry.id);
                            }}
                            aria-expanded={expanded}
                            className="w-full py-2 text-left flex flex-wrap items-start justify-between gap-4 cursor-pointer"
                          >
                            <div>
                              <div className="flex flex-wrap items-center gap-2.5">
                                <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--mute)]">
                                  {isJa ? entry.periodJa : entry.periodEn}
                                </span>
                                <span className="rounded-full border border-[var(--border)] bg-[var(--surface-card)] px-2 py-0.5 font-mono-tech text-[10px] font-medium uppercase text-[#E63946]">
                                  {isJa ? entry.kindJa : entry.kindEn}
                                </span>
                              </div>
                              <h3 className="mt-1.5 font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink)]">
                                {isJa ? entry.titleJa : entry.titleEn}
                              </h3>
                              <p className="text-sm font-medium text-[var(--mute)]">
                                {isJa ? entry.subtitleJa : entry.subtitleEn}
                              </p>
                            </div>

                            <ChevronDown
                              className={`mt-2 h-5 w-5 text-[var(--mute)] transition-transform duration-200 ${
                                expanded ? 'rotate-180 text-[#E63946]' : ''
                              }`}
                            />
                          </button>

                          {expanded && (
                            <ul className="mt-3 space-y-2 border-t border-[var(--border)] pt-3 text-sm leading-relaxed text-[var(--mute)]">
                              {bullets.map((b, i) => (
                                <li key={i} className="flex items-start gap-2.5">
                                  <span className="text-[var(--mute)]">—</span>
                                  <span>{b}</span>
                                </li>
                              ))}
                            </ul>
                          )}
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

      {/* ================= CONTACT FOOTER (Coordinated Surface & High-Contrast Controls) ================= */}
      <footer
        id="contact"
        ref={footerContainerRef}
        className={`relative z-20 -mt-8 overflow-hidden rounded-t-[2rem] border-t border-[var(--border)] bg-[var(--surface)]/86 text-[var(--ink)] pt-16 sm:pt-24 pb-16 shadow-[0_-12px_32px_-16px_rgba(17,17,17,0.12)] ${
          isDoorStudioOpen ? 'hidden' : ''
        }`}
      >

        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <div className="inline-flex items-center gap-2.5 font-mono-tech text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--mute)]">
            <span className="relative flex h-2 w-2">
              <span
                style={{
                  animationPlayState:
                    !footerInView || isDoorStudioOpen || prefersReducedMotion ? 'paused' : 'running',
                }}
                className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#16A34A] opacity-70"
              />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#16A34A]" />
            </span>
            <span>{footerBandT.badge}</span>
          </div>

          <h2 className="mt-5 font-display text-4xl sm:text-6xl lg:text-7xl font-black tracking-[-0.035em] leading-[0.98]">
            <span className="block text-[var(--ink)]">{footerBandT.headlinePrimary}</span>
            <span className="block text-[var(--mute)]">{footerBandT.headlineSecondary}</span>
          </h2>

          <p className="mt-5 max-w-xl text-sm sm:text-base leading-relaxed text-[var(--mute)]">
            {footerBandT.subcopy}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <motion.button
              type="button"
              data-no-tactile=""
              onClick={handleCopyEmail}
              animate={emailCopied && !prefersReducedMotion ? { scale: EXAGGERATED_POP_SCALE } : { scale: 1 }}
              transition={EXAGGERATED_TRANSITION}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-5 py-3 font-mono-tech text-xs font-semibold text-[var(--btn-primary-ink)] shadow-sm transition-colors hover:bg-[#E63946] hover:text-white cursor-pointer"
            >
              {emailCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>
                {emailCopied ? footerT.copiedEmail : runtimeEmail} ({footerT.copyEmail})
              </span>
            </motion.button>

            <button
              type="button"
              onClick={() => openSafeMailto(runtimeEmail || getContactEmail())}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--btn-secondary-bg)] px-5 py-3 font-mono-tech text-xs font-medium text-[var(--btn-secondary-ink)] transition-colors hover:border-[#E63946] hover:text-[#E63946] cursor-pointer"
            >
              <Mail className="h-4 w-4 text-[#E63946]" />
              <span>{footerT.openMail}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              role="button"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--btn-secondary-bg)] px-4 py-3 font-mono-tech text-xs font-medium text-[var(--btn-secondary-ink)] transition-colors hover:border-[var(--ink)] cursor-pointer"
            >
              <FileUser className="h-3.5 w-3.5 text-[#E63946]" />
              <span>{footerT.resumeBtn}</span>
            </a>

            <button
              type="button"
              onClick={() => onOpenWindow('figma')}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--btn-secondary-bg)] px-4 py-3 font-mono-tech text-xs font-medium text-[var(--btn-secondary-ink)] transition-colors hover:border-[var(--ink)] cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5 text-[#E63946]" />
              <span>{translations[lang].dock.apps.figma.label}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenWindow('nihongo')}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--btn-secondary-bg)] px-4 py-3 font-mono-tech text-xs font-medium text-[var(--btn-secondary-ink)] transition-colors hover:border-[var(--ink)] cursor-pointer"
            >
              <Languages className="h-3.5 w-3.5 text-[#E63946]" />
              <span>{translations[lang].dock.apps.nihongo.label}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenWindow('contact')}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--btn-secondary-bg)] px-4 py-3 font-mono-tech text-xs font-medium text-[var(--btn-secondary-ink)] transition-colors hover:border-[#FF5A36] cursor-pointer"
            >
              <Send className="h-3.5 w-3.5 text-[#FF5A36]" />
              <span>{translations[lang].apps.contact.reachOutBtn}</span>
            </button>
          </div>

          <section id="reach-out" aria-label={translations[lang].apps.contact.reachOut.heading} className="mt-10">
            <ReachOutBlueprintForm
              lang={lang}
              variant="section"
              onSubmittingChange={onContactSubmittingChange}
            />
          </section>

          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 border-t border-[var(--border)] pt-12">
            <div>
              <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--mute)] mb-4">
                {footerBandT.colWork}
              </p>
              <div className="grid grid-cols-2 gap-y-2.5 gap-x-4">
                {portfolioData.doors.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => onOpenDoorDirect?.(d.id)}
                    className="text-left text-sm font-medium text-[var(--ink)] transition hover:text-[#E63946] cursor-pointer"
                  >
                    {translations[lang].doorsSection.disciplines[d.id].nameplate}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--mute)] mb-4">
                {footerBandT.colNavigate}
              </p>
              <div className="grid grid-cols-2 gap-y-2.5 gap-x-4">
                {footerBandT.navItems.map((navItem) => (
                  <button
                    key={navItem.target}
                    type="button"
                    onClick={() => onNavigateSection?.(navItem.target)}
                    className="text-left text-sm font-medium text-[var(--ink)] transition hover:text-[#E63946] cursor-pointer"
                  >
                    {navItem.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--mute)] mb-4">
                {footerBandT.colStatus}
              </p>
              <ul className="space-y-1.5 text-sm font-medium text-[var(--ink)]">
                {footerBandT.statusLines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
                <li className="font-mono-tech text-xs font-normal text-[var(--mute)]">
                  {headerExtT.localTime}: {footerTimeText}
                </li>
              </ul>

              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={safeLinkedinHref}
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--btn-secondary-bg)] px-3 py-1 font-mono-tech text-[11px] font-medium text-[var(--ink)] transition-colors hover:border-[#E63946] hover:text-[#E63946]"
                >
                  LinkedIn <ArrowUpRight className="h-3 w-3" />
                </a>
                <a
                  href={safeGithubHref}
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--btn-secondary-bg)] px-3 py-1 font-mono-tech text-[11px] font-medium text-[var(--ink)] transition-colors hover:border-[#E63946] hover:text-[#E63946]"
                >
                  GitHub <ArrowUpRight className="h-3 w-3" />
                </a>
                <a
                  href={safeFigmaHref}
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--btn-secondary-bg)] px-3 py-1 font-mono-tech text-[11px] font-medium text-[var(--ink)] transition-colors hover:border-[#E63946] hover:text-[#E63946]"
                >
                  Figma <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6 font-mono-tech text-[11px] text-[var(--mute)]">
            <span>{footerT.copyright}</span>
            <span>{footerBandT.privacyLabel}</span>
            <div className="flex flex-wrap items-center gap-4">
              {onReplayIntro && (
                <ReplayIntroTrigger
                  onReplay={onReplayIntro}
                  label={convT.replayIntroBtn}
                  ariaLabel={translations[lang].nav.replayIdAria}
                />
              )}
              <button
                type="button"
                onClick={() => onNavigateSection?.('top')}
                className="inline-flex items-center gap-1.5 font-medium text-[var(--ink)] transition hover:text-[#E63946] cursor-pointer"
              >
                <span>{headerExtT.backToTop}</span>
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
