import React, { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  GraduationCap,
  Layers,
  Mail,
  Sparkles,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);
import { EXTERNAL_LINKS } from '../../data/links';
import {
  DisciplineDoorConfig,
  portfolioData,
  SelectedWorkItem,
  WindowId,
} from '../../data/portfolioData';
import { LanguageMode, translations } from '../../data/translations';
import {
  copyTextSafely,
  getContactEmail,
  openSafeMailto,
} from '../../lib/security';
import { GraphicClotheslineGallery } from './GraphicClotheslineGallery';
import { DisciplineBackgroundVideo } from './DisciplineBackgroundVideo';
import { DisciplineInteractiveCanvas } from './DisciplineInteractiveCanvas';
import { LiquidScrollTopButton } from '../controls/LiquidScrollTopButton';

const MotionPrinciplesLab = lazy(() =>
  import('../apps/MotionPrinciplesLab').then((m) => ({ default: m.MotionPrinciplesLab }))
);
const VisualEffectsLab = lazy(() =>
  import('../apps/VisualEffectsLab').then((m) => ({ default: m.VisualEffectsLab }))
);

interface DisciplineWorkspaceOverlayProps {
  door: DisciplineDoorConfig;
  lang: LanguageMode;
  theme?: 'light' | 'dark';
  reducedMotion: boolean;
  onBackToDoors: () => void;
  onOpenWindow?: (id: WindowId) => void;
  onSelectCaseStudy?: (item: SelectedWorkItem) => void;
}

export const DisciplineWorkspaceOverlay: React.FC<DisciplineWorkspaceOverlayProps> = ({
  door,
  lang,
  theme = 'light',
  reducedMotion,
  onBackToDoors,
  onOpenWindow,
  onSelectCaseStudy,
}) => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [uiuxLabTab, setUiuxLabTab] = useState<'motion' | 'effects'>('motion');
  const studioRootRef = useRef<HTMLDivElement | null>(null);
  const deckWrapRef = useRef<HTMLDivElement | null>(null);
  const [isTouchOnly] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(pointer: coarse) and (not (pointer: fine))').matches;
  });

  // Layered sheet scroll progression + hover fan/lift inside all 4 discipline rooms
  useEffect(() => {
    const wrap = deckWrapRef.current;
    if (!wrap || reducedMotion) return;

    const sheets = Array.from(wrap.querySelectorAll<HTMLElement>('.discipline-sheet'));
    if (sheets.length === 0) return;

    const scrollTriggers = sheets.map((sheet) =>
      ScrollTrigger.create({
        trigger: sheet,
        start: 'top 92%',
        once: true,
        onEnter: () => {
          gsap.fromTo(
            sheet,
            { y: 18, scale: 0.985 },
            { y: 0, scale: 1, duration: 0.48, ease: 'power3.out', clearProps: 'transform' }
          );
        },
      })
    );

    const cleanups: (() => void)[] = [];
    if (!isTouchOnly && sheets.length > 1) {
      const ySetters = sheets.map((s) =>
        gsap.quickTo(s, 'y', { duration: 0.28, ease: 'power3.out' })
      );

      sheets.forEach((sheet, idx) => {
        const onEnter = () => {
          sheets.forEach((other, j) => {
            if (j === idx) {
              other.style.zIndex = '20';
              ySetters[j](-10);
            } else {
              other.style.zIndex = String(10 - Math.abs(j - idx));
              ySetters[j](j > idx ? 4 : -2);
            }
          });
        };
        const onLeave = () => {
          sheets.forEach((other, j) => {
            other.style.zIndex = String(10 + j);
            ySetters[j](0);
          });
        };
        sheet.addEventListener('pointerenter', onEnter, { passive: true });
        sheet.addEventListener('pointerleave', onLeave, { passive: true });
        cleanups.push(() => {
          sheet.removeEventListener('pointerenter', onEnter);
          sheet.removeEventListener('pointerleave', onLeave);
        });
      });
    }

    return () => {
      scrollTriggers.forEach((st) => st.kill());
      cleanups.forEach((fn) => fn());
      gsap.set(sheets, { clearProps: 'transform,zIndex' });
    };
  }, [door.id, reducedMotion, isTouchOnly]);

  const doorsT = translations[lang].doorsSection;
  const spec = doorsT.disciplines[door.id];

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    studioRootRef.current?.focus({ preventScroll: true });
  }, [door.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.key === 'Escape') onBackToDoors();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBackToDoors]);

  const handleCopyEmail = async () => {
    const ok = await copyTextSafely(getContactEmail());
    if (ok) {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    }
  };

  const renderSafeLink = (
    url: string,
    label: string,
    className: string,
    icon: React.ReactNode = <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
  ) => (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      <span>{label}</span>
      {icon}
    </a>
  );

  // Featured Builds moved cleanly from Picture 2 into the matching Discipline Doors
  const investmentCase = portfolioData.selectedWork[0];
  const krishnaCorridor = portfolioData.selectedWork[1];
  const srmPortal = portfolioData.selectedWork[2];
  const hackRanker = portfolioData.selectedWork[3];
  const srmEdu = portfolioData.timeline[0];
  const iitEdu = portfolioData.timeline[1];

  const renderProjectCard = (proj: SelectedWorkItem, badgeLabel: string) => {
    const title = lang === 'ja' ? proj.titleJa : proj.titleEn;
    const sub = lang === 'ja' ? proj.subtitleJa : proj.subtitleEn;
    const metrics = lang === 'ja' ? proj.metricsJa : proj.metricsEn;
    return (
      <article
        key={proj.id}
        className="discipline-sheet relative flex flex-col justify-between bg-[var(--surface-card)]/96 p-6 sm:p-7"
      >
        <div>
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono-tech text-[11px] tracking-[0.16em] text-[var(--ink)]">
              {proj.number} // {badgeLabel}
            </span>
            <span className="rounded-[2px] border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-0.5 font-mono-tech text-[10px] text-[var(--mute)]">
              {proj.focusCategories.join(' · ')}
            </span>
          </div>
          <h3 className="mt-3 font-display text-2xl font-bold text-[var(--ink)]">{title}</h3>
          <p className="mt-1.5 text-sm text-[var(--mute)]">{sub}</p>

          <ul className="mt-4 space-y-2 border-t border-[var(--border)] pt-4">
            {metrics.map((m) => (
              <li
                key={m}
                className="flex items-start gap-2 font-mono-tech text-[11.5px] text-[var(--ink)]"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
                <span>{m}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {proj.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-0.5 font-mono-tech text-[10px] text-[var(--mute)]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 pt-4 border-t border-[var(--border)]">
          {renderSafeLink(
            proj.liveUrl,
            translations[lang].workSection.liveBtn,
            'inline-flex items-center gap-1.5 rounded-full bg-[var(--btn-primary-bg)] px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[var(--btn-primary-ink)] transition hover:opacity-88 active:scale-[0.97]'
          )}
          {onSelectCaseStudy && (
            <button
              type="button"
              onClick={() => onSelectCaseStudy(proj)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--btn-secondary-bg)] px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[var(--btn-secondary-ink)] transition hover:border-[var(--ink)] active:scale-[0.97] cursor-pointer"
            >
              {translations[lang].workSection.caseStudyBtn}
            </button>
          )}
        </div>
      </article>
    );
  };

  return (
    <motion.div
      ref={studioRootRef}
      tabIndex={-1}
      role="region"
      aria-label={`${spec.nameplate} Studio`}
      data-discipline-studio={door.id}
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0 }}
      transition={{ duration: reducedMotion ? 0.08 : 0.28 }}
      className="theme-surface relative z-10 min-h-[100dvh] w-full bg-transparent text-[var(--ink)] pt-24 pb-28 px-5 sm:px-10 focus:outline-none"
    >
      <DisciplineBackgroundVideo doorId={door.id} theme={theme} />
      <DisciplineInteractiveCanvas doorId={door.id} isDark={theme === 'dark'} />
      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Top-Left "← Back to the doors" Pill matching inside-door layout cleanly */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToDoors}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--btn-secondary-bg)] px-4 py-2 font-mono-tech text-xs font-medium tracking-[0.04em] text-[var(--btn-secondary-ink)] transition hover:border-[var(--ink)] hover:bg-[var(--btn-primary-bg)] hover:text-[var(--btn-primary-ink)] active:scale-[0.97] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{doorsT.backToDoors}</span>
          </button>
        </div>

        {/* Bold Discipline Header */}
        <motion.div
          initial={reducedMotion ? undefined : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            reducedMotion ? { duration: 0.05 } : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
          }
          className="border-b border-[var(--border)] pb-6"
        >
          <div className="flex flex-wrap items-center gap-3">
            <span
              className="h-3 w-3 rounded-full border border-[var(--border)]"
              style={{ backgroundColor: door.wallColorHex }}
              aria-hidden="true"
            />
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--ink)]">
              {spec.workspaceTag}
            </span>
          </div>

          <h2 className="mt-2.5 font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[var(--ink)] max-w-4xl leading-[1.04]">
            {spec.workspaceHeadline}
          </h2>
          <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-[var(--mute)]">
            {spec.workspaceLead}
          </p>
        </motion.div>

        {/* Door Content Areas with Featured Builds Mapped By Concept */}
        <motion.div
          ref={deckWrapRef}
          initial={reducedMotion ? undefined : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            reducedMotion
              ? { duration: 0.05 }
              : { duration: 0.48, delay: 0.08, ease: [0.16, 1, 0.3, 1] }
          }
          className="mt-8"
        >
          {door.id === 'web' && (
            <div className="grid gap-5 md:grid-cols-2">
              {renderProjectCard(investmentCase, doorsT.disciplines.web.primaryBuildLabel)}
              {renderProjectCard(krishnaCorridor, doorsT.disciplines.web.primaryBuildLabel)}

              {/* Architecture & GitHub Summary */}
              <div className="discipline-sheet relative md:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--surface-card)]/96 p-6 sm:p-7">
                <div>
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--mute)]">
                    {doorsT.disciplines.web.stackLabel}
                  </span>
                  <p className="mt-1.5 font-mono-tech text-xs sm:text-sm font-medium text-[var(--ink)]">
                    {doorsT.disciplines.web.stackSummary}
                  </p>
                </div>
                {renderSafeLink(
                  EXTERNAL_LINKS.githubProfile,
                  doorsT.disciplines.web.githubCta,
                  'inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--btn-secondary-bg)] px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[var(--btn-secondary-ink)] transition hover:border-[var(--ink)] hover:text-[var(--ink)]'
                )}
              </div>
            </div>
          )}

          {door.id === 'app' && (
            <div className="space-y-6">
              {/* Builds Matching App / Algorithmic Systems Concept */}
              <div className="grid gap-5 md:grid-cols-2">
                {renderProjectCard(krishnaCorridor, 'APP ENGINE')}
                {renderProjectCard(hackRanker, 'ALGORITHMS & SQL')}
              </div>

              <div className="grid gap-5 lg:grid-cols-3">
                {/* Dual-Degree Education Card */}
                <div className="discipline-sheet relative lg:col-span-2 bg-[var(--surface-card)]/96 p-6 sm:p-7">
                  <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--ink)]">
                    <GraduationCap className="h-4 w-4" />
                    <span>{doorsT.disciplines.app.eduHeading}</span>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    {[srmEdu, iitEdu].map((entry) => (
                      <div
                        key={entry.id}
                        className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4"
                      >
                        <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--mute)]">
                          {lang === 'ja' ? entry.periodJa : entry.periodEn}
                        </span>
                        <h3 className="mt-1.5 font-display text-lg font-bold text-[var(--ink)]">
                          {lang === 'ja' ? entry.titleJa : entry.titleEn}
                        </h3>
                        <p className="mt-1 text-xs font-medium text-[var(--mute)]">
                          {lang === 'ja' ? entry.subtitleJa : entry.subtitleEn}
                        </p>
                        <ul className="mt-3 space-y-1.5 border-t border-[var(--border)] pt-3">
                          {(lang === 'ja' ? entry.bulletsJa : entry.bulletsEn).map((b) => (
                            <li key={b} className="text-xs leading-relaxed text-[var(--mute)]">
                              • {b}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Application Stack & GitHub Column */}
                <div className="flex flex-col gap-5">
                  <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface-card)] p-6">
                    <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--ink)]">
                      <Layers className="h-4 w-4 text-[var(--ink)]" />
                      <span>{doorsT.disciplines.app.stackHeading}</span>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {portfolioData.coreStack.map((item) => (
                        <span
                          key={item}
                          className="rounded-[4px] border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1 font-mono-tech text-[11px] text-[var(--ink)]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface-card)] p-6 flex-1 flex flex-col justify-between">
                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--ink)]">
                      {doorsT.disciplines.app.linksHeading}
                    </span>
                    <div className="mt-4 space-y-2.5">
                      {renderSafeLink(
                        EXTERNAL_LINKS.githubProfile,
                        doorsT.disciplines.app.openGitHub,
                        'flex items-center justify-between rounded-xl bg-[var(--btn-primary-bg)] px-3.5 py-2.5 font-mono-tech text-xs text-[var(--btn-primary-ink)] transition hover:opacity-88'
                      )}
                      {renderSafeLink(
                        EXTERNAL_LINKS.theInvestmentCase,
                        lang === 'ja' ? investmentCase.titleJa : investmentCase.titleEn,
                        'flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2.5 font-mono-tech text-xs text-[var(--ink)] transition hover:border-[var(--ink)]'
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {door.id === 'uiux' && (
            <div className="space-y-6">
              {/* Featured UI/UX Build (SRM Portal Redesign Figma) + UI Craft Intro */}
              <div className="grid gap-5 md:grid-cols-2">
                {renderProjectCard(srmPortal, 'FIGMA & UI SYSTEM')}

                <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface-card)] p-6 shadow-[0_14px_32px_-20px_rgba(17,17,17,0.16)] flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--ink)]">
                      <Sparkles className="h-4 w-4" />
                      <span>{doorsT.disciplines.uiux.craftCardTitle}</span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--mute)]">
                      {doorsT.disciplines.uiux.craftCardBody}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-3">
                    {renderSafeLink(
                      EXTERNAL_LINKS.figmaProfile,
                      doorsT.disciplines.uiux.openFigmaBtn,
                      'inline-flex items-center gap-1.5 rounded-full bg-[var(--btn-primary-bg)] px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[var(--btn-primary-ink)] transition hover:opacity-88'
                    )}
                    {onOpenWindow && (
                      <button
                        type="button"
                        onClick={() => {
                          onBackToDoors();
                          onOpenWindow('figma');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--btn-secondary-bg)] px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[var(--btn-secondary-ink)] transition hover:border-[var(--ink)] active:scale-[0.97] cursor-pointer"
                      >
                        {doorsT.disciplines.uiux.openUiLabBtn}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Direct Embedded Interactive Showcase of All 10 Motion Principles & 10 Visual Effects */}
              <div className="rounded-[24px] border border-[var(--border)] bg-[var(--surface-card)] p-5 sm:p-7 shadow-[0_16px_38px_-24px_rgba(17,17,17,0.2)]">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
                  <div>
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[var(--ink)]">
                      INTERACTIVE ENGINEERING PLAYGROUND (20 DEMOS)
                    </span>
                    <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[var(--ink)]">
                      10 Motion Principles & 10 Visual Effects
                    </h3>
                  </div>

                  <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
                    <button
                      type="button"
                      onClick={() => setUiuxLabTab('motion')}
                      className={`rounded-full px-4 py-1.5 font-mono-tech text-[11px] font-medium transition cursor-pointer ${
                        uiuxLabTab === 'motion'
                          ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)]'
                          : 'text-[var(--mute)] hover:text-[var(--ink)]'
                      }`}
                    >
                      01–10 Motion Principles
                    </button>
                    <button
                      type="button"
                      onClick={() => setUiuxLabTab('effects')}
                      className={`rounded-full px-4 py-1.5 font-mono-tech text-[11px] font-medium transition cursor-pointer ${
                        uiuxLabTab === 'effects'
                          ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)]'
                          : 'text-[var(--mute)] hover:text-[var(--ink)]'
                      }`}
                    >
                      01–10 Visual Effects
                    </button>
                  </div>
                </div>

                <div className="mt-5">
                  <Suspense
                    fallback={
                      <div className="py-12 text-center font-mono-tech text-xs text-[#857878]">
                        Loading interactive workbench...
                      </div>
                    }
                  >
                    {uiuxLabTab === 'motion' ? (
                      <MotionPrinciplesLab lang={lang} />
                    ) : (
                      <VisualEffectsLab lang={lang} active={true} />
                    )}
                  </Suspense>
                </div>
              </div>
            </div>
          )}

          {door.id === 'graphic' && (
            <div className="space-y-6">
              {/* Signature Clothespin Exhibition Line (SCROLL TO WALK THE LINE) */}
              <GraphicClotheslineGallery lang={lang} />

              <div className="grid gap-5 md:grid-cols-2">
                {/* Typography & Editorial Palette Specimen Card */}
                <div className="discipline-sheet relative bg-[var(--surface-card)]/96 p-6 sm:p-7 flex flex-col justify-between">
                  <div>
                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--ink)]">
                      {doorsT.disciplines.graphic.specimenHeading}
                    </span>
                    <div className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-5">
                      <p className="font-display text-4xl sm:text-5xl font-black tracking-tight text-[var(--ink)] leading-none">
                        Aa Bb 01
                      </p>
                      <p className="mt-3 font-bodoni-italic text-xl italic text-[var(--ink)] leading-snug">
                        "{doorsT.disciplines.graphic.specimenQuote}"
                      </p>
                    </div>
                  </div>

                  {/* Color Palette Tokens */}
                  <div className="mt-6 grid grid-cols-4 gap-2.5">
                    {portfolioData.apps.uiLab.tokens.map((tok) => (
                      <div
                        key={tok.hex}
                        className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-2.5"
                      >
                        <div
                          className="h-7 w-full rounded-lg border border-[var(--border)]"
                          style={{ backgroundColor: tok.hex }}
                        />
                        <span className="mt-1.5 block font-mono-tech text-[10px] font-semibold text-[var(--ink)]">
                          {tok.hex}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Same-Tab Links & Runtime Assembled Email Card */}
                <div className="discipline-sheet relative bg-[var(--surface-card)]/96 p-6 sm:p-7 flex flex-col justify-between">
                  <div>
                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--ink)]">
                      {doorsT.disciplines.graphic.channelsHeading}
                    </span>

                    <div className="mt-4 space-y-2.5">
                      {renderSafeLink(
                        EXTERNAL_LINKS.figmaProfile,
                        'Figma — UI & Poster Craft',
                        'flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3 font-mono-tech text-xs font-medium text-[var(--ink)] transition hover:border-[var(--ink)]'
                      )}
                      {renderSafeLink(
                        EXTERNAL_LINKS.theInvestmentCase,
                        'The Investment Case — Visual Terminal',
                        'flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3 font-mono-tech text-xs font-medium text-[var(--ink)] transition hover:border-[var(--ink)]'
                      )}
                      {renderSafeLink(
                        EXTERNAL_LINKS.linkedinProfile,
                        'LinkedIn — Built in Public',
                        'flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3 font-mono-tech text-xs font-medium text-[var(--ink)] transition hover:border-[var(--ink)]'
                      )}
                    </div>
                  </div>

                  {/* Runtime Assembled Email Action Bar */}
                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-5">
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[var(--btn-primary-ink)] transition hover:opacity-88 active:scale-[0.97] cursor-pointer"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>{doorsT.disciplines.graphic.copiedEmail}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>{doorsT.disciplines.graphic.copyEmailBtn}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => openSafeMailto(getContactEmail(), { subject: 'Portfolio Inquiry' })}
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--btn-secondary-bg)] px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[var(--btn-secondary-ink)] transition hover:border-[var(--ink)] active:scale-[0.97] cursor-pointer"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>{doorsT.disciplines.graphic.mailBtn}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Floating Unobstructed Corner Controls (Bottom-Left Back Pill + Bottom-Right Scroll-to-Top) */}
      <button
        type="button"
        onClick={onBackToDoors}
        data-floating-back-doors=""
        className="no-print fixed bottom-6 left-6 z-40 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-card)]/85 px-4 py-2.5 font-mono-tech text-xs font-medium text-[var(--ink)] backdrop-blur-md shadow-[0_10px_28px_-12px_rgba(17,17,17,0.28)] transition hover:border-[var(--ink)] cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{doorsT.backToDoors}</span>
      </button>

      <LiquidScrollTopButton
        onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })}
        ariaLabel="Scroll to top"
        title={translations[lang].headerExt.backToTop}
      />
    </motion.div>
  );
};
