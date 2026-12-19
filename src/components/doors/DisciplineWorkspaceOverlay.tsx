import React, { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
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
  openSafeUrlSameTab,
} from '../../lib/security';
import { GraphicClotheslineGallery } from './GraphicClotheslineGallery';

const MotionPrinciplesLab = lazy(() =>
  import('../apps/MotionPrinciplesLab').then((m) => ({ default: m.MotionPrinciplesLab }))
);
const VisualEffectsLab = lazy(() =>
  import('../apps/VisualEffectsLab').then((m) => ({ default: m.VisualEffectsLab }))
);

interface DisciplineWorkspaceOverlayProps {
  door: DisciplineDoorConfig;
  lang: LanguageMode;
  reducedMotion: boolean;
  onBackToDoors: () => void;
  onOpenWindow?: (id: WindowId) => void;
  onSelectCaseStudy?: (item: SelectedWorkItem) => void;
}

export const DisciplineWorkspaceOverlay: React.FC<DisciplineWorkspaceOverlayProps> = ({
  door,
  lang,
  reducedMotion,
  onBackToDoors,
  onOpenWindow,
  onSelectCaseStudy,
}) => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [uiuxLabTab, setUiuxLabTab] = useState<'motion' | 'effects'>('motion');
  const studioRootRef = useRef<HTMLDivElement | null>(null);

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
      onClick={(e) => {
        e.preventDefault();
        openSafeUrlSameTab(url);
      }}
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
        className="flex flex-col justify-between rounded-[20px] border border-black/10 bg-[#FFFFFF] p-6 shadow-[0_14px_32px_-20px_rgba(26,24,24,0.16)]"
      >
        <div>
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono-tech text-[11px] tracking-[0.16em] text-[#E63946]">
              {proj.number} // {badgeLabel}
            </span>
            <span className="rounded-[2px] border border-black/10 bg-[#F8F7F4] px-2 py-0.5 font-mono-tech text-[10px] text-[#475569]">
              {proj.focusCategories.join(' · ')}
            </span>
          </div>
          <h3 className="mt-3 font-display text-2xl font-bold text-[#1A1818]">{title}</h3>
          <p className="mt-1.5 text-sm text-[#475569]">{sub}</p>

          <ul className="mt-4 space-y-2 border-t border-black/10 pt-4">
            {metrics.map((m) => (
              <li
                key={m}
                className="flex items-start gap-2 font-mono-tech text-[11.5px] text-[#1A1818]"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E63946]" />
                <span>{m}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {proj.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-black/10 bg-[#F8F7F4] px-2.5 py-0.5 font-mono-tech text-[10px] text-[#475569]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 pt-4 border-t border-black/10">
          {renderSafeLink(
            proj.liveUrl,
            translations[lang].workSection.liveBtn,
            'inline-flex items-center gap-1.5 rounded-full bg-[#1A1818] px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#FFFFFF] transition hover:bg-[#E63946] active:scale-[0.97]'
          )}
          {onSelectCaseStudy && (
            <button
              type="button"
              onClick={() => onSelectCaseStudy(proj)}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-[#FFFFFF] px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#1A1818] transition hover:border-[#1A1818] active:scale-[0.97] cursor-pointer"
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
      className="relative z-10 min-h-[100dvh] w-full bg-[#FBFAF8] text-[#1A1818] pt-24 pb-20 px-5 sm:px-10 focus:outline-none"
    >
      <div className="mx-auto max-w-6xl">
        {/* Top-Left "← Back to the doors" Pill matching inside-door layout cleanly */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToDoors}
            className="inline-flex items-center gap-2 rounded-full border border-[#1A1818]/15 bg-[#1A1818]/6 px-4 py-2 font-mono-tech text-xs font-medium tracking-[0.04em] text-[#1A1818] transition hover:border-[#1A1818] hover:bg-[#1A1818] hover:text-[#FBFAF8] active:scale-[0.97] cursor-pointer"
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
          className="border-b border-black/10 pb-6"
        >
          <div className="flex flex-wrap items-center gap-3">
            <span
              className="h-3 w-3 rounded-full border border-black/15"
              style={{ backgroundColor: door.wallColorHex }}
              aria-hidden="true"
            />
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#E63946]">
              {spec.workspaceTag}
            </span>
          </div>

          <h2 className="mt-2.5 font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#1A1818] max-w-4xl leading-[1.04]">
            {spec.workspaceHeadline}
          </h2>
          <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-[#475569]">
            {spec.workspaceLead}
          </p>
        </motion.div>

        {/* Door Content Areas with Featured Builds Mapped By Concept */}
        <motion.div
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
              <div className="md:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[20px] border border-black/10 bg-[#FFFFFF] p-6">
                <div>
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#475569]">
                    {doorsT.disciplines.web.stackLabel}
                  </span>
                  <p className="mt-1.5 font-mono-tech text-xs sm:text-sm font-medium text-[#1A1818]">
                    {doorsT.disciplines.web.stackSummary}
                  </p>
                </div>
                {renderSafeLink(
                  EXTERNAL_LINKS.githubProfile,
                  doorsT.disciplines.web.githubCta,
                  'inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/15 bg-[#F8F7F4] px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#1A1818] transition hover:border-[#E63946] hover:text-[#E63946]'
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
                <div className="lg:col-span-2 rounded-[20px] border border-black/10 bg-[#FFFFFF] p-6 shadow-[0_14px_32px_-20px_rgba(26,24,24,0.16)]">
                  <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#E63946]">
                    <GraduationCap className="h-4 w-4" />
                    <span>{doorsT.disciplines.app.eduHeading}</span>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    {[srmEdu, iitEdu].map((entry) => (
                      <div
                        key={entry.id}
                        className="rounded-xl border border-black/10 bg-[#F8F7F4] p-4"
                      >
                        <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#475569]">
                          {lang === 'ja' ? entry.periodJa : entry.periodEn}
                        </span>
                        <h3 className="mt-1.5 font-display text-lg font-bold text-[#1A1818]">
                          {lang === 'ja' ? entry.titleJa : entry.titleEn}
                        </h3>
                        <p className="mt-1 text-xs font-medium text-[#475569]">
                          {lang === 'ja' ? entry.subtitleJa : entry.subtitleEn}
                        </p>
                        <ul className="mt-3 space-y-1.5 border-t border-black/10 pt-3">
                          {(lang === 'ja' ? entry.bulletsJa : entry.bulletsEn).map((b) => (
                            <li key={b} className="text-xs leading-relaxed text-[#475569]">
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
                  <div className="rounded-[20px] border border-black/10 bg-[#FFFFFF] p-6">
                    <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#1A1818]">
                      <Layers className="h-4 w-4 text-[#E63946]" />
                      <span>{doorsT.disciplines.app.stackHeading}</span>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {portfolioData.coreStack.map((item) => (
                        <span
                          key={item}
                          className="rounded-[4px] border border-black/10 bg-[#F8F7F4] px-2.5 py-1 font-mono-tech text-[11px] text-[#1A1818]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[20px] border border-black/10 bg-[#FFFFFF] p-6 flex-1 flex flex-col justify-between">
                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#E63946]">
                      {doorsT.disciplines.app.linksHeading}
                    </span>
                    <div className="mt-4 space-y-2.5">
                      {renderSafeLink(
                        EXTERNAL_LINKS.githubProfile,
                        doorsT.disciplines.app.openGitHub,
                        'flex items-center justify-between rounded-xl bg-[#1A1818] px-3.5 py-2.5 font-mono-tech text-xs text-[#FFFFFF] transition hover:bg-[#E63946]'
                      )}
                      {renderSafeLink(
                        EXTERNAL_LINKS.theInvestmentCase,
                        lang === 'ja' ? investmentCase.titleJa : investmentCase.titleEn,
                        'flex items-center justify-between rounded-xl border border-black/10 bg-[#F8F7F4] px-3.5 py-2.5 font-mono-tech text-xs text-[#1A1818] transition hover:border-[#1A1818]'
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

                <div className="rounded-[20px] border border-black/10 bg-[#FFFFFF] p-6 shadow-[0_14px_32px_-20px_rgba(26,24,24,0.16)] flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#E63946]">
                      <Sparkles className="h-4 w-4" />
                      <span>{doorsT.disciplines.uiux.craftCardTitle}</span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                      {doorsT.disciplines.uiux.craftCardBody}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-3">
                    {renderSafeLink(
                      EXTERNAL_LINKS.figmaProfile,
                      doorsT.disciplines.uiux.openFigmaBtn,
                      'inline-flex items-center gap-1.5 rounded-full bg-[#1A1818] px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#FFFFFF] transition hover:bg-[#E63946]'
                    )}
                    {onOpenWindow && (
                      <button
                        type="button"
                        onClick={() => {
                          onBackToDoors();
                          onOpenWindow('figma');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-[#FFFFFF] px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#1A1818] transition hover:border-[#1A1818] active:scale-[0.97] cursor-pointer"
                      >
                        {doorsT.disciplines.uiux.openUiLabBtn}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Direct Embedded Interactive Showcase of All 10 Motion Principles & 10 Visual Effects */}
              <div className="rounded-[24px] border border-black/10 bg-[#FFFFFF] p-5 sm:p-7 shadow-[0_16px_38px_-24px_rgba(26,24,24,0.2)]">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-4">
                  <div>
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#E63946]">
                      INTERACTIVE ENGINEERING PLAYGROUND (20 DEMOS)
                    </span>
                    <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#1A1818]">
                      10 Motion Principles & 10 Visual Effects
                    </h3>
                  </div>

                  <div className="inline-flex rounded-full border border-black/12 bg-[#F8F7F4] p-1">
                    <button
                      type="button"
                      onClick={() => setUiuxLabTab('motion')}
                      className={`rounded-full px-4 py-1.5 font-mono-tech text-[11px] font-medium transition cursor-pointer ${
                        uiuxLabTab === 'motion'
                          ? 'bg-[#1A1818] text-[#FFFFFF]'
                          : 'text-[#5C5C5C] hover:text-[#1A1818]'
                      }`}
                    >
                      01–10 Motion Principles
                    </button>
                    <button
                      type="button"
                      onClick={() => setUiuxLabTab('effects')}
                      className={`rounded-full px-4 py-1.5 font-mono-tech text-[11px] font-medium transition cursor-pointer ${
                        uiuxLabTab === 'effects'
                          ? 'bg-[#1A1818] text-[#FFFFFF]'
                          : 'text-[#5C5C5C] hover:text-[#1A1818]'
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
                <div className="rounded-[20px] border border-black/10 bg-[#FFFFFF] p-6 shadow-[0_14px_32px_-20px_rgba(26,24,24,0.16)] flex flex-col justify-between">
                  <div>
                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#E63946]">
                      {doorsT.disciplines.graphic.specimenHeading}
                    </span>
                    <div className="mt-5 rounded-2xl border border-black/10 bg-[#F8F7F4] p-5">
                      <p className="font-display text-4xl sm:text-5xl font-black tracking-tight text-[#1A1818] leading-none">
                        Aa Bb 01
                      </p>
                      <p className="mt-3 font-bodoni-italic text-xl italic text-[#1A1818] leading-snug">
                        "{doorsT.disciplines.graphic.specimenQuote}"
                      </p>
                    </div>
                  </div>

                  {/* Color Palette Tokens */}
                  <div className="mt-6 grid grid-cols-4 gap-2.5">
                    {portfolioData.apps.uiLab.tokens.map((tok) => (
                      <div
                        key={tok.hex}
                        className="rounded-xl border border-black/10 bg-[#F8F7F4] p-2.5"
                      >
                        <div
                          className="h-7 w-full rounded-lg border border-black/10"
                          style={{ backgroundColor: tok.hex }}
                        />
                        <span className="mt-1.5 block font-mono-tech text-[10px] font-semibold text-[#1A1818]">
                          {tok.hex}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Same-Tab Links & Runtime Assembled Email Card */}
                <div className="rounded-[20px] border border-black/10 bg-[#FFFFFF] p-6 shadow-[0_14px_32px_-20px_rgba(26,24,24,0.16)] flex flex-col justify-between">
                  <div>
                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#1A1818]">
                      {doorsT.disciplines.graphic.channelsHeading}
                    </span>

                    <div className="mt-4 space-y-2.5">
                      {renderSafeLink(
                        EXTERNAL_LINKS.figmaProfile,
                        'Figma — UI & Poster Craft',
                        'flex items-center justify-between rounded-xl border border-black/10 bg-[#F8F7F4] px-4 py-3 font-mono-tech text-xs font-medium text-[#1A1818] transition hover:border-[#1A1818]'
                      )}
                      {renderSafeLink(
                        EXTERNAL_LINKS.theInvestmentCase,
                        'The Investment Case — Visual Terminal',
                        'flex items-center justify-between rounded-xl border border-black/10 bg-[#F8F7F4] px-4 py-3 font-mono-tech text-xs font-medium text-[#1A1818] transition hover:border-[#1A1818]'
                      )}
                      {renderSafeLink(
                        EXTERNAL_LINKS.linkedinProfile,
                        'LinkedIn — Built in Public',
                        'flex items-center justify-between rounded-xl border border-black/10 bg-[#F8F7F4] px-4 py-3 font-mono-tech text-xs font-medium text-[#1A1818] transition hover:border-[#1A1818]'
                      )}
                    </div>
                  </div>

                  {/* Runtime Assembled Email Action Bar */}
                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-black/10 pt-5">
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-2 rounded-full bg-[#1A1818] px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#FFFFFF] transition hover:bg-[#E63946] active:scale-[0.97] cursor-pointer"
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
                      className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-[#FFFFFF] px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#1A1818] transition hover:border-[#1A1818] active:scale-[0.97] cursor-pointer"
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
    </motion.div>
  );
};
