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
} from 'lucide-react';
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
    <div className="studio-canvas relative z-10 text-[#1A1818]">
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

      {/* ================= STORY PAPER WEAVE CONTINUUM ("Let's go back in time.") ================= */}
      <div
        ref={storyContainerRef}
        className={`story-ref-paper relative border-t border-[#1A1818]/10 shadow-[inset_0_28px_36px_-28px_rgba(26,24,24,0.14)] pb-28 ${
          isDoorStudioOpen ? 'hidden' : ''
        }`}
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
                  'radial-gradient(ellipse at 50% 50%, rgba(252, 250, 248, 0.88) 28%, transparent 82%)',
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
                    className="pointer-events-none absolute -left-10 -top-6 h-80 w-80 text-[#1A1818]/[0.07]"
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
                    <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#857878]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#857878]" />
                      <span>{storyT.eyebrow}</span>
                    </div>

                    <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#1A1818]">
                      {storyT.heading}
                    </h2>

                    {/* Massive 4-Digit Vertical Odometer Reel Year */}
                    <div className="mt-4 flex items-center gap-0.5 font-display text-[72px] sm:text-[96px] font-bold tracking-[-0.04em] text-[#1A1818] leading-none">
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

                    <p className="mt-3 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#857878]">
                      {activePeriod}
                    </p>

                    <div className="mt-5 flex items-center gap-3 max-w-[260px]">
                      <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs font-semibold text-[#1A1818]">
                        <History className="h-3.5 w-3.5 text-[#857878]" />
                        <span>
                          {String(activeTimelineIdx + 1).padStart(2, '0')} /{' '}
                          {String(entries.length).padStart(2, '0')}
                        </span>
                      </span>

                      <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-[#1A1818]/12">
                        <motion.div
                          animate={{ width: `${progressPct}%` }}
                          transition={{ duration: prefersReducedMotion ? 0.05 : 0.3 }}
                          className="h-full rounded-full bg-[#1A1818]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Vertical Track Timeline Items */}
                <div className="lg:col-span-7 relative border-l border-[#1A1818]/15 pl-6 sm:pl-10 space-y-8">
                  <p className="font-mono-tech text-[11px] text-[#857878] -mt-1">{expT.expandHint}</p>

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
                          className={`absolute -left-[31px] sm:-left-[47px] top-4 h-3.5 w-3.5 rounded-full border-2 border-[#FBF9F7] transition-all ${
                            isActiveRow
                              ? idx === 0
                                ? 'bg-[#7FB069] shadow-[0_0_0_5px_rgba(127,176,105,0.22)] scale-110'
                                : 'bg-[#1A1818] scale-110'
                              : 'bg-[#1A1818]/25'
                          }`}
                        />

                        <div
                          className={`rounded-2xl transition-opacity duration-300 ${
                            isActiveRow ? 'opacity-100' : 'opacity-50 hover:opacity-85'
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
                                <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#857878]">
                                  {isJa ? entry.periodJa : entry.periodEn}
                                </span>
                                <span className="rounded-full bg-[#1A1818]/8 px-2 py-0.5 font-mono-tech text-[10px] font-medium uppercase text-[#E63946]">
                                  {isJa ? entry.kindJa : entry.kindEn}
                                </span>
                              </div>
                              <h3 className="mt-1.5 font-display text-xl sm:text-2xl font-bold tracking-tight text-[#1A1818]">
                                {isJa ? entry.titleJa : entry.titleEn}
                              </h3>
                              <p className="text-sm font-medium text-[#857878]">
                                {isJa ? entry.subtitleJa : entry.subtitleEn}
                              </p>
                            </div>

                            <ChevronDown
                              className={`mt-2 h-5 w-5 text-[#857878] transition-transform duration-200 ${
                                expanded ? 'rotate-180 text-[#E63946]' : ''
                              }`}
                            />
                          </button>

                          {expanded && (
                            <ul className="mt-3 space-y-2 border-t border-[#1A1818]/10 pt-3 text-sm leading-relaxed text-[#475569]">
                              {bullets.map((b, i) => (
                                <li key={i} className="flex items-start gap-2.5">
                                  <span className="text-[#857878]">—</span>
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

      {/* ================= CONTACT FOOTER (Rounded -32px Overlapping Charcoal CTA & Directory) ================= */}
      <footer
        id="contact"
        ref={footerContainerRef}
        className={`relative z-20 -mt-8 overflow-hidden rounded-t-[2rem] border-t border-white/10 bg-[#1A1818] text-[#E8E4E0] pt-16 sm:pt-24 pb-16 ${
          isDoorStudioOpen ? 'hidden' : ''
        }`}
      >
        {/* Background Scrolling Name Marquee */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-12 overflow-hidden opacity-[0.04] select-none"
        >
          <div
            style={{
              animationPlayState:
                !footerInView || isDoorStudioOpen || prefersReducedMotion ? 'paused' : 'running',
            }}
            className="flex w-max animate-marquee font-black text-7xl sm:text-9xl tracking-tight uppercase whitespace-nowrap text-[#FFFFFF]"
          >
            <span>{footerT.marqueeText.repeat(4)}</span>
            <span>{footerT.marqueeText.repeat(4)}</span>
          </div>
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <div className="inline-flex items-center gap-2.5 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#A8A29E]">
            <span className="relative flex h-2 w-2">
              <span
                style={{
                  animationPlayState:
                    !footerInView || isDoorStudioOpen || prefersReducedMotion ? 'paused' : 'running',
                }}
                className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22C55E] opacity-70"
              />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#22C55E]" />
            </span>
            <span>{footerBandT.badge}</span>
          </div>

          <h2 className="mt-5 font-display text-4xl sm:text-6xl lg:text-7xl font-black tracking-[-0.035em] leading-[0.98]">
            <span className="block text-[#FFFFFF]">{footerBandT.headlinePrimary}</span>
            <span className="block text-[#78716C]">{footerBandT.headlineSecondary}</span>
          </h2>

          <p className="mt-5 max-w-xl text-sm sm:text-base leading-relaxed text-[#A8A29E]">
            {footerBandT.subcopy}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <motion.button
              type="button"
              data-no-tactile=""
              onClick={handleCopyEmail}
              animate={emailCopied && !prefersReducedMotion ? { scale: EXAGGERATED_POP_SCALE } : { scale: 1 }}
              transition={EXAGGERATED_TRANSITION}
              className="inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] px-5 py-3 font-mono-tech text-xs font-semibold text-[#141413] hover:bg-[#E63946] hover:text-[#FFFFFF] cursor-pointer"
            >
              {emailCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>
                {emailCopied ? footerT.copiedEmail : runtimeEmail} ({footerT.copyEmail})
              </span>
            </motion.button>

            <button
              type="button"
              onClick={() => openSafeMailto(runtimeEmail || getContactEmail())}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 font-mono-tech text-xs font-medium text-[#FFFFFF] hover:border-[#E63946] cursor-pointer"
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
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-transparent px-4 py-3 font-mono-tech text-xs font-medium text-[#D6D3D1] hover:border-white/40 hover:text-[#FFFFFF] cursor-pointer"
            >
              <FileUser className="h-3.5 w-3.5 text-[#E63946]" />
              <span>{footerT.resumeBtn}</span>
            </a>

            <button
              type="button"
              onClick={() => onOpenWindow('figma')}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-transparent px-4 py-3 font-mono-tech text-xs font-medium text-[#D6D3D1] hover:border-white/40 hover:text-[#FFFFFF] cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5 text-[#E63946]" />
              <span>{translations[lang].dock.apps.figma.label}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenWindow('nihongo')}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-transparent px-4 py-3 font-mono-tech text-xs font-medium text-[#D6D3D1] hover:border-white/40 hover:text-[#FFFFFF] cursor-pointer"
            >
              <Languages className="h-3.5 w-3.5 text-[#E63946]" />
              <span>{translations[lang].dock.apps.nihongo.label}</span>
            </button>
          </div>

          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 border-t border-white/12 pt-12">
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#A8A29E] mb-4">
                {footerBandT.colWork}
              </p>
              <div className="grid grid-cols-2 gap-y-2.5 gap-x-4">
                {portfolioData.doors.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => onOpenDoorDirect?.(d.id)}
                    className="text-left text-sm font-medium text-[#D6D3D1] transition hover:text-[#E63946] cursor-pointer"
                  >
                    {translations[lang].doorsSection.disciplines[d.id].nameplate}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#A8A29E] mb-4">
                {footerBandT.colNavigate}
              </p>
              <div className="grid grid-cols-2 gap-y-2.5 gap-x-4">
                {footerBandT.navItems.map((navItem) => (
                  <button
                    key={navItem.target}
                    type="button"
                    onClick={() => onNavigateSection?.(navItem.target)}
                    className="text-left text-sm font-medium text-[#D6D3D1] transition hover:text-[#FFFFFF] cursor-pointer"
                  >
                    {navItem.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#A8A29E] mb-4">
                {footerBandT.colStatus}
              </p>
              <ul className="space-y-1.5 text-sm text-[#D6D3D1]">
                {footerBandT.statusLines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
                <li className="font-mono-tech text-xs text-[#A8A29E]">
                  {headerExtT.localTime}: {footerTimeText}
                </li>
              </ul>

              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={safeLinkedinHref}
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono-tech text-[11px] text-[#E7E5E4] hover:border-[#E63946] hover:text-[#FFFFFF]"
                >
                  LinkedIn <ArrowUpRight className="h-3 w-3" />
                </a>
                <a
                  href={safeGithubHref}
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono-tech text-[11px] text-[#E7E5E4] hover:border-[#E63946] hover:text-[#FFFFFF]"
                >
                  GitHub <ArrowUpRight className="h-3 w-3" />
                </a>
                <a
                  href={safeFigmaHref}
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono-tech text-[11px] text-[#E7E5E4] hover:border-[#E63946] hover:text-[#FFFFFF]"
                >
                  Figma <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 font-mono-tech text-[11px] text-[#A8A29E]">
            <span>{footerT.copyright}</span>
            <span>{footerBandT.privacyLabel}</span>
            <button
              type="button"
              onClick={() => onNavigateSection?.('top')}
              className="inline-flex items-center gap-1.5 text-[#D6D3D1] transition hover:text-[#FFFFFF] cursor-pointer"
            >
              <span>{headerExtT.backToTop}</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
