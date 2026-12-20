import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowUpRight, Check, ChevronLeft, ChevronRight, Copy } from 'lucide-react';
import { getAllowlistedLink } from '../data/links';
import { copyTextSafely, getContactEmail } from '../lib/security';
import { LanguageMode, translations } from '../data/translations';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { subscribeLenisVelocity } from '../lib/lenisBridge';
import { MonospaceOdometer, useMagneticDraft } from './motion/BlueprintMotionPrimitives';
import {
  TRACK_COVER_GRADIENT,
  TRACK_DOT_COLOR,
  WORK_CARD_META,
} from '../config/portfolioPolish';

gsap.registerPlugin(Flip, ScrollTrigger);

export type WorkTrack = 'All' | 'AI & Full-Stack' | 'Data & Quant' | 'UI/UX Systems';

export interface ProjectSpecItem {
  label: string;
  value: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  track: Exclude<WorkTrack, 'All'>;
  summary: string;
  href: string;
  repoUrl?: string;
  specs?: readonly ProjectSpecItem[];
}

const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'investment-case',
    title: 'THE INVESTMENT CASE',
    track: 'Data & Quant',
    summary:
      'FastAPI + React/TS DCF valuation platform with SEC EDGAR XBRL, Finnhub, FRED, and .xlsx export.',
    href: getAllowlistedLink('theInvestmentCase'),
    repoUrl: getAllowlistedLink('githubProfile'),
    specs: [
      { label: 'Stack', value: 'FastAPI · React · TypeScript · SQLAlchemy · Neon PostgreSQL' },
      { label: 'Verification', value: '50+ automated tests · deterministic DCF math' },
      { label: 'Export', value: 'Multi-sheet .xlsx valuation workbook export' },
    ],
  },
  {
    id: 'krishna-corridor',
    title: 'Krishna Corridor // DAA Routing Lab',
    track: 'AI & Full-Stack',
    summary: 'Interactive Design and Analysis of Algorithms routing lab deployed on Vercel.',
    href: getAllowlistedLink('krishnaCorridor'),
    repoUrl: getAllowlistedLink('githubProfile'),
    specs: [
      { label: 'Stack', value: 'TypeScript · React · Vercel' },
      { label: 'Focus', value: 'Graph traversal, shortest-path routing & step visualization' },
      { label: 'Latency', value: 'Client-side execution for instant route updates' },
    ],
  },
  {
    id: 'hackranker',
    title: 'HackRanker',
    track: 'AI & Full-Stack',
    summary: 'Developer evaluation and ranking workflow built with modern web tooling.',
    href: getAllowlistedLink('githubProfile'),
    repoUrl: getAllowlistedLink('githubProfile'),
    specs: [
      { label: 'Stack', value: 'React · TypeScript' },
      { label: 'Focus', value: 'Structured scoring, filtering & clean leaderboard UX' },
      { label: 'Status', value: 'Active build on GitHub' },
    ],
  },
  {
    id: 'srm-portal',
    title: 'SRM Portal Redesign',
    track: 'UI/UX Systems',
    summary: 'Architectural campus portal redesign and component system crafted in Figma.',
    href: getAllowlistedLink('srmPortalFigma'),
    repoUrl: getAllowlistedLink('srmPortalFigma'),
    specs: [
      { label: 'Tooling', value: 'Figma · Design System Tokens · Interactive Prototype' },
      { label: 'Focus', value: 'Information hierarchy, reduced clutter & quick navigation' },
      { label: 'Research', value: 'Informed by SRM University AP student facility study' },
    ],
  },
];

const SPEC_KEY_BY_ID: Record<string, keyof typeof translations.en.conversionPack.projectSpecs> = {
  'investment-case': 'investmentCase',
  'krishna-corridor': 'krishnaCorridor',
  hackranker: 'hackRanker',
  'srm-portal': 'srmPortal',
};

function MagneticActionLink({
  href,
  label,
  tabIndex,
}: {
  href: string;
  label: string;
  tabIndex?: number;
}) {
  const linkRef = useRef<HTMLAnchorElement | null>(null);
  useMagneticDraft(linkRef, 5);

  return (
    <a
      ref={linkRef}
      href={href}
      target="_blank"
      tabIndex={tabIndex}
      rel="noopener noreferrer"
      data-magnetic-cta=""
      className="magnetic-draft inline-flex items-center gap-1 rounded-full bg-[var(--bp-navy)] px-4 py-1.5 font-medium text-[var(--bp-navy-ink)] transition motion-reduce:transition-none hover:opacity-90"
    >
      <span className="magnetic-wipe-ring" aria-hidden="true" />
      <span>{label}</span>
      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
    </a>
  );
}

function renderSpecValue(projectId: string, specValue: string, isSpecOpen: boolean) {
  if (projectId === 'investment-case' && specValue.startsWith('50')) {
    const rest = specValue.slice(3);
    return (
      <>
        <MonospaceOdometer
          target={50}
          suffix="+"
          active={isSpecOpen}
          className="font-semibold text-[var(--bp-ink)]"
        />
        {rest}
      </>
    );
  }
  return specValue;
}

function BookFlipProjectCard({
  project,
  trackLabel,
  highlighted,
  isFlipped,
  isDimmedByStaging,
  lang,
  onToggleFlip,
}: {
  project: ProjectItem;
  trackLabel: string;
  highlighted: boolean;
  isFlipped: boolean;
  isDimmedByStaging: boolean;
  lang: LanguageMode;
  onToggleFlip: (id: string) => void;
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const cardInnerRef = useRef<HTMLDivElement | null>(null);
  const specBtnRef = useRef<HTMLButtonElement | null>(null);
  const backBtnRef = useRef<HTMLButtonElement | null>(null);
  const wasFlippedRef = useRef<boolean>(false);
  const convPack = translations[lang].conversionPack;
  const drawerId = `case-drawer-${project.id}`;
  const specKey = SPEC_KEY_BY_ID[project.id];
  const localizedSpecs = specKey ? convPack.projectSpecs[specKey] : undefined;
  const specs = localizedSpecs ?? project.specs ?? [];
  const repoHref = project.repoUrl ?? project.href;
  const backLabel = lang === 'ja' ? '戻る' : 'Back';
  const meta = WORK_CARD_META[project.id];
  const [coverFailed, setCoverFailed] = useState(false);
  const coverSrc = meta?.hasCover ? `/projects/${meta.slug}.webp` : null;
  const resultText = lang === 'ja' ? meta?.resultJa : meta?.resultEn;
  const hasDistinctFigmaUrl = Boolean(meta?.figmaUrl && meta.figmaUrl !== project.href);

  // Keep keyboard focus safely inside the active face after 3D flip toggles
  useEffect(() => {
    if (isFlipped && !wasFlippedRef.current) {
      window.requestAnimationFrame(() => backBtnRef.current?.focus({ preventScroll: true }));
    } else if (!isFlipped && wasFlippedRef.current) {
      window.requestAnimationFrame(() => specBtnRef.current?.focus({ preventScroll: true }));
    }
    wasFlippedRef.current = isFlipped;
  }, [isFlipped]);

  // GSAP 3D Book Flip (rotateY 0 -> 180deg with subtle mid-flip elevation lift)
  useEffect(() => {
    const inner = cardInnerRef.current;
    if (!inner) return;

    if (prefersReducedMotion) {
      gsap.set(inner, { rotateY: 0, y: 0, clearProps: 'boxShadow' });
      return;
    }

    const tl = gsap.timeline();
    tl.to(inner, {
      rotateY: isFlipped ? 180 : 0,
      duration: 0.55,
      ease: 'power3.inOut',
    }, 0).to(
      inner,
      {
        y: -8,
        duration: 0.275,
        ease: 'power2.out',
      },
      0
    ).to(
      inner,
      {
        y: 0,
        duration: 0.275,
        ease: 'power2.in',
      },
      0.275
    );

    return () => {
      tl.kill();
    };
  }, [isFlipped, prefersReducedMotion]);

  return (
    <article
      data-flip-id={project.id}
      data-project-track={project.track}
      data-state="done"
      data-card-flipped={isFlipped ? 'true' : 'false'}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && isFlipped) {
          e.stopPropagation();
          onToggleFlip(project.id);
        }
      }}
      className={`book-flip-scene h-full group transition-opacity duration-250 motion-reduce:transition-none hover:opacity-100 will-change-transform ${
        isDimmedByStaging ? 'opacity-[0.65]' : 'opacity-100'
      }`}
    >
      <div ref={cardInnerRef} className="book-flip-card grid h-full">
        {/* FRONT FACE */}
        <div
          aria-hidden={isFlipped}
          inert={isFlipped || undefined}
          className={`book-flip-face col-start-1 row-start-1 flex h-full flex-col rounded-[22px] border bg-[var(--bp-card)] p-6 text-[var(--bp-ink)] shadow-[0_14px_34px_-24px_rgba(17,17,17,0.18)] transition-[border-color,box-shadow] duration-250 hover:border-[var(--bp-ink)]/45 ${
            highlighted ? 'border-[var(--bp-ink)]/55' : 'border-[var(--bp-line)]'
          } ${isFlipped ? 'pointer-events-none' : ''} ${
            prefersReducedMotion && isFlipped ? 'hidden' : ''
          }`}
        >
          {/* 16:10 Cover Slot (graceful door-colour gradient fallback when asset is missing) */}
          <div
            className="relative mb-4 aspect-[16/10] w-full overflow-hidden rounded-[12px] border border-[var(--bp-line)]"
            style={{ background: TRACK_COVER_GRADIENT[project.track] }}
          >
            {coverSrc && !coverFailed && (
              <img
                src={coverSrc}
                alt=""
                loading="lazy"
                onError={() => setCoverFailed(true)}
                className="h-full w-full object-cover"
              />
            )}
            {(!coverSrc || coverFailed) && (
              <div
                aria-hidden="true"
                className="flex h-full w-full items-end justify-between p-3.5"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--bp-line)] bg-[var(--bp-card)]/85 px-2.5 py-0.5 font-mono-tech text-[13px] font-medium text-[var(--bp-ink)]">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: TRACK_DOT_COLOR[project.track] }}
                  />
                  {trackLabel}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span
                data-project-tag=""
                className="font-mono-tech text-[13px] font-medium uppercase tracking-wider text-[var(--bp-muted)]"
              >
                {trackLabel}
              </span>
              <h3 className="mt-1 font-display text-lg font-semibold tracking-tight text-[var(--bp-ink)]">
                {project.title}
              </h3>
            </div>
            {specs.length > 0 && (
              <button
                ref={specBtnRef}
                type="button"
                aria-expanded={isFlipped}
                aria-controls={drawerId}
                tabIndex={isFlipped ? -1 : 0}
                onClick={() => onToggleFlip(project.id)}
                className="shrink-0 rounded-full border border-[var(--bp-line)] bg-[var(--bp-bg)] px-3 py-1 font-mono-tech text-[13px] font-medium tracking-wide text-[var(--bp-ink)] transition hover:border-[var(--bp-ink)] cursor-pointer"
              >
                {convPack.specSheetBtn}
              </button>
            )}
          </div>

          <p className="mt-2.5 text-[16px] leading-[1.55] text-[var(--bp-muted)]">
            {project.summary}
          </p>

          {/* Up to 3 tech chips strictly from existing description text */}
          {meta && meta.chips.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {meta.chips.slice(0, 3).map((chip) => (
                <span
                  key={chip}
                  className="inline-flex items-center rounded-full border border-[var(--bp-line)] bg-[var(--bp-bg)] px-2.5 py-0.5 font-mono-tech text-[13px] text-[var(--bp-ink)]"
                >
                  {chip}
                </span>
              ))}
            </div>
          )}

          {/* Optional factual result line (only where data exists) */}
          {resultText && (
            <p className="mt-3 font-mono-tech text-[13px] font-medium text-[var(--bp-ink)]">
              {resultText}
            </p>
          )}

          <div className="mt-auto flex flex-wrap items-center gap-3 pt-5 text-[13px] font-medium">
            <MagneticActionLink
              href={project.href}
              label={convPack.openLiveSite}
              tabIndex={isFlipped ? -1 : 0}
            />
            {hasDistinctFigmaUrl && meta?.figmaUrl && (
              <a
                href={meta.figmaUrl}
                target="_blank"
                tabIndex={isFlipped ? -1 : 0}
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[var(--bp-ink)] underline underline-offset-4 transition hover:opacity-75"
              >
                {lang === 'ja' ? 'Figmaで見る ↗' : 'View in Figma ↗'}
              </a>
            )}
            <a
              href={repoHref}
              target="_blank"
              tabIndex={isFlipped ? -1 : 0}
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[var(--bp-muted)] underline underline-offset-4 transition hover:text-[var(--bp-ink)]"
            >
              {convPack.sourceProfile}
            </a>
          </div>
        </div>

        {/* BACK FACE (3D Technical Spec Sheet) */}
        <div
          id={drawerId}
          aria-hidden={!isFlipped}
          inert={!isFlipped || undefined}
          style={{
            backgroundImage: 'radial-gradient(rgba(17, 17, 17, 0.055) 1px, transparent 1px)',
            backgroundSize: '12px 12px',
            transform: prefersReducedMotion ? 'none' : undefined,
          }}
          className={`book-flip-face ${
            prefersReducedMotion ? '' : 'book-flip-face--back'
          } col-start-1 row-start-1 flex flex-col rounded-[22px] border border-[var(--bp-ink)]/35 bg-[var(--bp-bg)] p-6 text-[var(--bp-ink)] shadow-[0_18px_40px_-24px_rgba(17,17,17,0.24)] ${
            !isFlipped ? 'pointer-events-none' : ''
          } ${prefersReducedMotion && !isFlipped ? 'hidden' : ''}`}
        >
          <div className="flex items-start justify-between gap-3 border-b border-[var(--bp-line)] pb-3">
            <div>
              <span className="font-mono-tech text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--bp-muted)]">
                {convPack.specSheetBtn} // {trackLabel}
              </span>
              <h3 className="mt-0.5 font-display text-base font-semibold text-[var(--bp-ink)]">
                {project.title}
              </h3>
            </div>
            <button
              ref={backBtnRef}
              type="button"
              aria-expanded={isFlipped}
              tabIndex={isFlipped ? 0 : -1}
              onClick={() => onToggleFlip(project.id)}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--bp-navy)] px-3 py-1 font-mono-tech text-[11px] font-medium text-[var(--bp-navy-ink)] transition hover:opacity-90 cursor-pointer"
            >
              <ArrowLeft className="h-3 w-3" aria-hidden="true" />
              <span>{backLabel}</span>
            </button>
          </div>

          <dl className="mt-3 space-y-2 text-xs">
            {specs.map((spec) => (
              <div
                key={spec.label}
                className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4"
              >
                <dt className="shrink-0 font-mono-tech text-[10.5px] font-semibold uppercase tracking-wider text-[var(--bp-muted)]">
                  {spec.label}
                </dt>
                <dd className="text-[var(--bp-ink)] sm:text-right">
                  {renderSpecValue(project.id, spec.value, isFlipped)}
                </dd>
              </div>
            ))}
          </dl>

          {project.id === 'investment-case' && (
            <div className="mt-auto flex flex-wrap gap-1.5 pt-4 font-mono-tech text-[10px]">
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--bp-line)] bg-[var(--bp-card)] px-2.5 py-0.5 text-[var(--bp-ink)]">
                <MonospaceOdometer target={50} suffix="+ tests" active={isFlipped} />
              </span>
              <span className="inline-flex items-center rounded-full border border-[var(--bp-line)] bg-[var(--bp-card)] px-2.5 py-0.5 text-[var(--bp-muted)]">
                <MonospaceOdometer target={10} suffix="-K XBRL" active={isFlipped} />
              </span>
            </div>
          )}
          {project.id === 'krishna-corridor' && (
            <div className="mt-auto flex flex-wrap gap-1.5 pt-4 font-mono-tech text-[10px]">
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--bp-line)] bg-[var(--bp-card)] px-2.5 py-0.5 text-[var(--bp-ink)]">
                <MonospaceOdometer target={18} suffix=" hubs" active={isFlipped} />
              </span>
              <span className="inline-flex items-center rounded-full border border-[var(--bp-line)] bg-[var(--bp-card)] px-2.5 py-0.5 text-[var(--bp-muted)]">
                <MonospaceOdometer target={26} suffix=" links" active={isFlipped} />
              </span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

const TRACKS: WorkTrack[] = ['All', 'AI & Full-Stack', 'Data & Quant', 'UI/UX Systems'];

function computeOrderedProjects(
  list: ProjectItem[],
  track: WorkTrack,
  offset: number
): ProjectItem[] {
  const base =
    track === 'All'
      ? list
      : [...list].sort((a, b) => (a.track === track ? -1 : b.track === track ? 1 : 0));
  if (offset === 0 || base.length <= 1) return base;
  const n = ((offset % base.length) + base.length) % base.length;
  return [...base.slice(n), ...base.slice(0, n)];
}

export function RoleFilteredWorkGrid({
  lang = 'en',
  projects,
  forcedFilter = null,
}: {
  lang?: LanguageMode;
  projects?: ProjectItem[];
  forcedFilter?: { track: WorkTrack; seq: number } | null;
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isTouchOnly] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(pointer: coarse) and (not (pointer: fine))').matches;
  });

  const convT = translations[lang].conversionPack;
  const resolvedProjects = useMemo(
    () =>
      projects ?? [
        { ...DEFAULT_PROJECTS[0], summary: convT.projectSummaries.investmentCase },
        { ...DEFAULT_PROJECTS[1], summary: convT.projectSummaries.krishnaCorridor },
        { ...DEFAULT_PROJECTS[2], summary: convT.projectSummaries.hackRanker },
        { ...DEFAULT_PROJECTS[3], summary: convT.projectSummaries.srmPortal },
      ],
    [projects, convT.projectSummaries]
  );

  const [selected, setSelected] = useState<WorkTrack>('All');
  const [folioOffset, setFolioOffset] = useState<number>(0);
  const [openSpecId, setOpenSpecId] = useState<string | null>(null);
  const [isWorkVisible, setIsWorkVisible] = useState<boolean>(true);
  const [turningLeaves, setTurningLeaves] = useState<
    Record<number, { project: ProjectItem; key: number }>
  >({});

  const gridWrapRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const vLineRef = useRef<HTMLDivElement | null>(null);
  const hLineRef = useRef<HTMLDivElement | null>(null);
  const crossDotRef = useRef<HTMLDivElement | null>(null);
  const turnTlRef = useRef<gsap.core.Timeline | null>(null);
  const turnSeqRef = useRef<number>(0);
  const pendingTurnRef = useRef<{
    changedSlots: number[];
    prevItems: ProjectItem[];
    seq: number;
  } | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const filterBtnRefs = useRef<Partial<Record<WorkTrack, HTMLButtonElement | null>>>({});
  const quickCrosshairRef = useRef<{
    xV: gsap.QuickToFunc;
    xDot: gsap.QuickToFunc;
    yH: gsap.QuickToFunc;
    yDot: gsap.QuickToFunc;
  } | null>(null);

  const ordered = useMemo(
    () => computeOrderedProjects(resolvedProjects, selected, folioOffset),
    [resolvedProjects, selected, folioOffset]
  );

  const trackLabels: Record<WorkTrack, string> = {
    All: convT.tracks.all,
    'AI & Full-Stack': convT.tracks.aiFullStack,
    'Data & Quant': convT.tracks.dataQuant,
    'UI/UX Systems': convT.tracks.uiuxSystems,
  };

  const triggerBookTurn = useCallback(
    (nextTrack: WorkTrack, nextOffset: number) => {
      const nextOrdered = computeOrderedProjects(resolvedProjects, nextTrack, nextOffset);
      const changedSlots: number[] = [];
      for (let i = 0; i < nextOrdered.length; i++) {
        if (ordered[i]?.id !== nextOrdered[i]?.id) {
          changedSlots.push(i);
        }
      }

      setOpenSpecId(null);

      if (prefersReducedMotion || changedSlots.length === 0) {
        pendingTurnRef.current = null;
        setTurningLeaves({});
        setSelected(nextTrack);
        setFolioOffset(nextOffset);
        return;
      }

      turnTlRef.current?.kill();
      const seq = ++turnSeqRef.current;
      const leaves: Record<number, { project: ProjectItem; key: number }> = {};
      for (const slotIdx of changedSlots) {
        if (ordered[slotIdx]) {
          leaves[slotIdx] = { project: ordered[slotIdx], key: seq };
        }
      }
      pendingTurnRef.current = { changedSlots, prevItems: ordered, seq };
      setTurningLeaves(leaves);
      setSelected(nextTrack);
      setFolioOffset(nextOffset);
    },
    [ordered, prefersReducedMotion, resolvedProjects]
  );

  const handleSelect = (track: WorkTrack, triggerEl?: HTMLButtonElement | null) => {
    if (triggerEl) lastTriggerRef.current = triggerEl;
    if (track === selected && folioOffset === 0) return;
    triggerBookTurn(track, 0);
  };

  const handleStepFolio = (delta: -1 | 1, triggerEl?: HTMLButtonElement | null) => {
    if (triggerEl) lastTriggerRef.current = triggerEl;
    const total = resolvedProjects.length || 1;
    const nextOffset = (folioOffset + delta + total) % total;
    triggerBookTurn(selected, nextOffset);
  };

  const handleToggleFlip = (id: string) => {
    setOpenSpecId((prev) => (prev === id ? null : id));
  };

  // Shared GSAP spine-hinged 3D Book Flip timeline (~0.55s, power2.inOut)
  useLayoutEffect(() => {
    const pending = pendingTurnRef.current;
    const gridEl = gridRef.current;
    if (!pending || !gridEl) return;
    pendingTurnRef.current = null;

    if (prefersReducedMotion) {
      setTurningLeaves({});
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        if (turnSeqRef.current === pending.seq) {
          setTurningLeaves({});
          ScrollTrigger.refresh();
        }
      },
    });
    turnTlRef.current = tl;

    pending.changedSlots.forEach((slotIdx, orderIdx) => {
      const slotEl = gridEl.querySelector<HTMLElement>(`[data-folio-slot="${slotIdx}"]`);
      if (!slotEl) return;
      const incomingLeaf = slotEl.querySelector<HTMLElement>('[data-folio-leaf]');
      const outgoingLeaf = slotEl.querySelector<HTMLElement>('[data-folio-outgoing]');
      const crease = slotEl.querySelector<HTMLElement>('[data-spine-crease]');
      const offset = orderIdx * 0.03;

      if (incomingLeaf) {
        gsap.set(incomingLeaf, {
          transformOrigin: 'left center',
          rotateY: 12,
          z: -4,
        });
        tl.to(
          incomingLeaf,
          {
            rotateY: 0,
            z: 0,
            duration: 0.55,
            ease: 'power2.inOut',
            clearProps: 'transform',
          },
          offset
        );
      }

      if (crease) {
        gsap.set(crease, { opacity: 0.28 });
        tl.to(
          crease,
          {
            opacity: 0,
            duration: 0.52,
            ease: 'power2.out',
          },
          offset + 0.03
        );
      }

      if (outgoingLeaf) {
        gsap.set(outgoingLeaf, {
          transformOrigin: 'left center',
          rotateY: 0,
          y: 0,
          z: 6,
          opacity: 1,
        });
        tl.to(
          outgoingLeaf,
          {
            rotateY: -165,
            y: -6,
            z: 18,
            duration: 0.55,
            ease: 'power2.inOut',
          },
          offset
        ).to(
          outgoingLeaf,
          {
            opacity: 0,
            duration: 0.14,
            ease: 'power1.in',
          },
          offset + 0.41
        );
      }
    });

    return () => {
      tl.kill();
    };
  }, [selected, folioOffset, prefersReducedMotion]);

  // Pause crosshair & Lenis velocity observers whenever 02 / WORK is offscreen
  useEffect(() => {
    const wrapEl = gridWrapRef.current;
    if (!wrapEl || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsWorkVisible(entry.isIntersecting),
      { rootMargin: '120px 0px 120px 0px', threshold: 0 }
    );
    observer.observe(wrapEl);
    return () => observer.disconnect();
  }, []);

  // Subtle Crosshair Blueprint Cursor Tracker (desktop pointers only, paused offscreen)
  useEffect(() => {
    const wrapEl = gridWrapRef.current;
    const vEl = vLineRef.current;
    const hEl = hLineRef.current;
    const dotEl = crossDotRef.current;
    if (!wrapEl || !vEl || !hEl || !dotEl) return;

    if (prefersReducedMotion || isTouchOnly || !isWorkVisible) {
      quickCrosshairRef.current = null;
      gsap.set([vEl, hEl, dotEl], { opacity: 0 });
      return;
    }

    quickCrosshairRef.current = {
      xV: gsap.quickTo(vEl, 'x', { duration: 0.2, ease: 'power3.out' }),
      xDot: gsap.quickTo(dotEl, 'x', { duration: 0.2, ease: 'power3.out' }),
      yH: gsap.quickTo(hEl, 'y', { duration: 0.2, ease: 'power3.out' }),
      yDot: gsap.quickTo(dotEl, 'y', { duration: 0.2, ease: 'power3.out' }),
    };

    const showLines = (visible: boolean) => {
      gsap.to([vEl, hEl], {
        opacity: visible ? 0.12 : 0,
        duration: 0.22,
        ease: 'power2.out',
        overwrite: 'auto',
      });
      gsap.to(dotEl, {
        opacity: visible ? 0.72 : 0,
        duration: 0.22,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || !quickCrosshairRef.current || !gridRef.current) return;
      const boxRect = wrapEl.getBoundingClientRect();
      let relX = e.clientX - boxRect.left;
      let relY = e.clientY - boxRect.top;

      const cards = gridRef.current.querySelectorAll<HTMLElement>('[data-flip-id]');
      let bestDist = 26;
      let snapX = relX;
      let snapY = relY;

      cards.forEach((card) => {
        const cr = card.getBoundingClientRect();
        const corners: readonly [number, number][] = [
          [cr.left - boxRect.left, cr.top - boxRect.top],
          [cr.right - boxRect.left, cr.top - boxRect.top],
          [cr.left - boxRect.left, cr.bottom - boxRect.top],
          [cr.right - boxRect.left, cr.bottom - boxRect.top],
        ];
        for (const [cx, cy] of corners) {
          const dist = Math.hypot(cx - relX, cy - relY);
          if (dist < bestDist) {
            bestDist = dist;
            snapX = relX + (cx - relX) * 0.65;
            snapY = relY + (cy - relY) * 0.65;
          }
        }
      });

      relX = Math.max(0, Math.min(boxRect.width, snapX));
      relY = Math.max(0, Math.min(boxRect.height, snapY));
      quickCrosshairRef.current.xV(relX);
      quickCrosshairRef.current.xDot(relX);
      quickCrosshairRef.current.yH(relY);
      quickCrosshairRef.current.yDot(relY);
    };

    const onPointerEnter = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      showLines(true);
    };
    const onPointerLeave = () => {
      showLines(false);
    };

    wrapEl.addEventListener('pointerenter', onPointerEnter, { passive: true });
    wrapEl.addEventListener('pointermove', onPointerMove, { passive: true });
    wrapEl.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      quickCrosshairRef.current = null;
      wrapEl.removeEventListener('pointerenter', onPointerEnter);
      wrapEl.removeEventListener('pointermove', onPointerMove);
      wrapEl.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [prefersReducedMotion, isTouchOnly, isWorkVisible]);

  const lastForcedSeqRef = useRef<number>(0);

  // Allow Doors hover card "View projects →" to apply the mapped GSAP Flip filter
  useEffect(() => {
    if (!forcedFilter || forcedFilter.seq === lastForcedSeqRef.current) return;
    lastForcedSeqRef.current = forcedFilter.seq;
    triggerBookTurn(forcedFilter.track, 0);
  }, [forcedFilter, triggerBookTurn]);

  // Subtle scroll-velocity skew (<= 0.8deg) reset cleanly to 0 at rest via single Lenis loop
  useEffect(() => {
    const gridEl = gridRef.current;
    if (!gridEl) return;

    const cards = Array.from(gridEl.querySelectorAll<HTMLElement>('[data-flip-id]'));
    if (prefersReducedMotion || isTouchOnly || !isWorkVisible || cards.length === 0) {
      gsap.set(cards, { clearProps: 'skewY' });
      return;
    }

    const setters = cards.map((card) =>
      gsap.quickTo(card, 'skewY', { duration: 0.24, ease: 'power3.out' })
    );

    const unsubscribe = subscribeLenisVelocity((velocity) => {
      const clampedSkew =
        Math.abs(velocity) < 0.15 ? 0 : Math.max(-0.8, Math.min(0.8, velocity * 0.035));
      for (const setSkew of setters) {
        setSkew(clampedSkew);
      }
    });

    return () => {
      unsubscribe();
      gsap.set(cards, { clearProps: 'skewY' });
    };
  }, [prefersReducedMotion, isTouchOnly, isWorkVisible, selected, folioOffset]);

  const activePageNum = String((folioOffset % resolvedProjects.length) + 1).padStart(2, '0');
  const totalPagesNum = String(resolvedProjects.length).padStart(2, '0');
  const prevPageLabel = lang === 'ja' ? '前のページ' : 'Prev Page';
  const nextPageLabel = lang === 'ja' ? '次のページ' : 'Next Page';

  return (
    <div
      className="space-y-5"
      data-role-filtered-work=""
      data-folio-page={activePageNum}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && openSpecId === null && (selected !== 'All' || folioOffset !== 0)) {
          e.stopPropagation();
          const target = lastTriggerRef.current ?? filterBtnRefs.current.All;
          triggerBookTurn('All', 0);
          window.requestAnimationFrame(() => target?.focus({ preventScroll: true }));
        }
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label={convT.filterAria}>
          {TRACKS.map((track) => {
            const active = selected === track;
            return (
              <button
                key={track}
                ref={(el) => {
                  filterBtnRefs.current[track] = el;
                }}
                type="button"
                onClick={(e) => handleSelect(track, e.currentTarget)}
                aria-pressed={active}
                data-track-filter={track}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono-tech text-[13px] font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[var(--bp-navy)] text-[var(--bp-navy-ink)]'
                    : 'border border-[var(--bp-line)] bg-[var(--bp-card)] text-[var(--bp-ink)] hover:border-[var(--bp-ink)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{
                    backgroundColor: active
                      ? 'currentColor'
                      : TRACK_DOT_COLOR[track],
                  }}
                />
                {trackLabels[track]}
              </button>
            );
          })}
        </div>

        {/* Spine-hinged Folio Page Stepper */}
        <div
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--bp-line)] bg-[var(--bp-card)] p-1 font-mono-tech text-[11px] text-[var(--bp-ink)]"
          role="group"
          aria-label={lang === 'ja' ? 'ページ切り替え' : 'Folio page turn'}
        >
          <button
            type="button"
            data-folio-prev=""
            onClick={(e) => handleStepFolio(-1, e.currentTarget)}
            aria-label={prevPageLabel}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--bp-ink)] transition hover:bg-[var(--bp-bg)] cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <span className="px-1.5 tabular-nums text-[var(--bp-muted)]">
            <span className="text-[var(--bp-ink)]">{activePageNum}</span> / {totalPagesNum}
          </span>
          <button
            type="button"
            data-folio-next=""
            onClick={(e) => handleStepFolio(1, e.currentTarget)}
            aria-label={nextPageLabel}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--bp-ink)] transition hover:bg-[var(--bp-bg)] cursor-pointer"
          >
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div ref={gridWrapRef} className="work-book-stage relative">
        {!prefersReducedMotion && !isTouchOnly && isWorkVisible && (
          <div
            aria-hidden="true"
            data-work-crosshair=""
            className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
          >
            <div
              ref={vLineRef}
              className="absolute inset-y-0 left-0 w-px bg-[var(--bp-ink)] opacity-0"
            />
            <div
              ref={hLineRef}
              className="absolute inset-x-0 top-0 h-px bg-[var(--bp-ink)] opacity-0"
            />
            <div
              ref={crossDotRef}
              className="absolute left-0 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--bp-ink)] opacity-0"
            />
          </div>
        )}

        <div ref={gridRef} className="work-grid">
          {ordered.map((project, slotIdx) => {
            const outgoing = turningLeaves[slotIdx];
            const isSlotTurning = Boolean(outgoing);
            return (
              <div
                key={`slot-${slotIdx}`}
                data-folio-slot={slotIdx}
                data-folio-turning={isSlotTurning ? 'true' : 'false'}
                className="work-folio-slot h-full"
              >
                <div data-folio-leaf="" className="work-folio-leaf">
                  <div data-spine-crease="" className="work-spine-crease" aria-hidden="true" />
                  <BookFlipProjectCard
                    key={project.id}
                    project={project}
                    trackLabel={trackLabels[project.track]}
                    highlighted={selected !== 'All' && project.track === selected}
                    isFlipped={openSpecId === project.id}
                    isDimmedByStaging={openSpecId !== null && openSpecId !== project.id}
                    lang={lang}
                    onToggleFlip={handleToggleFlip}
                  />
                </div>

                {outgoing && (
                  <div
                    key={`out-${slotIdx}-${outgoing.key}`}
                    data-folio-outgoing=""
                    aria-hidden="true"
                    inert
                    className="work-folio-outgoing flex flex-col p-6"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="inline-flex rounded-full border border-[var(--bp-line)] bg-[var(--bp-bg)] px-2.5 py-0.5 font-mono-tech text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--bp-muted)]">
                        {trackLabels[outgoing.project.track]}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-[var(--bp-ink)]">
                      {outgoing.project.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--bp-muted)]">
                      {outgoing.project.summary}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const DEFAULT_SUMMARY =
  'Datta Ayyagari — UI/UX, Data & AI Builder (Vijayawada, IST) | GitHub: https://github.com/datta007-ai/profile | LinkedIn: https://www.linkedin.com/in/datta-ayyagari-6823022b7/';

export function CopyStackEmailButton({
  email,
  summary = DEFAULT_SUMMARY,
  label = 'Copy Stack + Email',
  copiedLabel = 'Copied Stack + Email',
}: {
  email?: string;
  summary?: string;
  label?: string;
  copiedLabel?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const resolvedEmail = email || getContactEmail();
    const payload = `${resolvedEmail} — ${summary}`;
    const ok = await copyTextSafely(payload);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      data-copy-stack-email=""
      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--bp-line)] bg-[var(--bp-card)] px-4 py-2.5 font-mono-tech text-xs font-medium text-[var(--bp-ink)] transition hover:border-[var(--bp-ink)] cursor-pointer"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-[#16A34A]" />
      ) : (
        <Copy className="h-3.5 w-3.5 text-[var(--bp-ink)]" />
      )}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}
