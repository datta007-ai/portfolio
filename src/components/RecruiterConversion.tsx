import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, Check, Copy, X } from 'lucide-react';
import { getAllowlistedLink } from '../data/links';
import { copyTextSafely, getContactEmail } from '../lib/security';
import { LanguageMode, translations } from '../data/translations';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useTelemetry } from '../hooks/useTelemetry';
import { WORK_CARD_META } from '../config/portfolioPolish';
import { ReactiveWatermarkLayer } from './motion/ReactiveWatermarkLayer';

gsap.registerPlugin(ScrollTrigger);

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
  year: string;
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
    year: '2026',
    specs: [
      { label: 'Stack', value: 'FastAPI · React/TS · PostgreSQL' },
      { label: 'Sources', value: 'SEC EDGAR XBRL · Finnhub · FRED' },
      { label: 'Verification', value: '$0.00 balance check · 50+ tests' },
    ],
  },
  {
    id: 'krishna-corridor',
    title: 'Krishna Corridor // DAA Routing Lab',
    track: 'AI & Full-Stack',
    summary:
      'Interactive Design and Analysis of Algorithms routing lab deployed on Vercel.',
    href: getAllowlistedLink('krishnaCorridor'),
    repoUrl: getAllowlistedLink('githubProfile'),
    year: '2026',
    specs: [
      { label: 'Stack', value: 'React/TS · Graph Engine · Vercel' },
      { label: 'Focus', value: '18 hubs · 26 links · 7 algorithms' },
      { label: 'Latency', value: '-34% explored search states' },
    ],
  },
  {
    id: 'hack-ranker',
    title: 'HackRanker',
    track: 'AI & Full-Stack',
    summary:
      'Algorithmic complexity & relational SQL evaluation workflows built with Python and PostgreSQL.',
    href: getAllowlistedLink('hackRankerProfile'),
    repoUrl: getAllowlistedLink('githubProfile'),
    year: '2025',
    specs: [
      { label: 'Stack', value: 'Python · SQL · PostgreSQL' },
      { label: 'Focus', value: 'Algorithmic evaluation & problem sets' },
      { label: 'Export', value: 'Live profile & practice track' },
    ],
  },
  {
    id: 'srm-portal',
    title: 'SRM Portal Redesign',
    track: 'UI/UX Systems',
    summary:
      'Campus portal UX architecture redesigned in Figma with clean tokenized components.',
    href: getAllowlistedLink('srmPortalFigma'),
    repoUrl: getAllowlistedLink('figmaProfile'),
    year: '2025',
    specs: [
      { label: 'Stack', value: 'Figma · Design Systems · Prototyping' },
      { label: 'Focus', value: 'Student navigation & timetable clarity' },
      { label: 'Export', value: 'Component tokens & interactive flows' },
    ],
  },
];

const SPEC_KEY_BY_ID: Record<string, 'investmentCase' | 'krishnaCorridor' | 'hackRanker' | 'srmPortal'> = {
  'investment-case': 'investmentCase',
  'krishna-corridor': 'krishnaCorridor',
  'hack-ranker': 'hackRanker',
  'srm-portal': 'srmPortal',
};

const TRACKS: WorkTrack[] = ['All', 'AI & Full-Stack', 'Data & Quant', 'UI/UX Systems'];

/** Custom monochrome UI preview stage inside the 250px lens (auto-loads public/previews/<id>.webp when enabled) */
function LensProjectPreview({ projectId }: { projectId: string }) {
  const meta = WORK_CARD_META[projectId];
  const [imgFailed, setImgFailed] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const previewSrc = meta?.hasLensPreview ? `/previews/${projectId}.webp` : null;

  useEffect(() => {
    setImgFailed(false);
    setImgLoaded(false);
  }, [projectId]);

  if (previewSrc && !imgFailed) {
    return (
      <div className="relative h-full w-full bg-[#111110]">
        <img
          src={previewSrc}
          alt=""
          decoding="async"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgFailed(true)}
          style={{ objectPosition: meta?.lensObjectPosition ?? '50% 50%' }}
          className={`h-full w-full object-cover transition-opacity duration-250 ${
            imgLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>
    );
  }

  if (projectId === 'investment-case') {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#111110] px-10 py-8 text-center text-[#F4F4F2]">
        <span className="font-mono-tech text-[9px] uppercase tracking-[0.16em] text-[#8A8A85]">
          DCF // 10-K · $0.00
        </span>
        <svg viewBox="0 0 200 68" className="w-full h-14" fill="none" aria-hidden="true">
          <path
            d="M2 58 L36 48 L70 52 L106 30 L144 34 L172 14 L198 18"
            stroke="#F4F4F2"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M2 62 L198 62" stroke="#262626" strokeWidth="1" />
          <circle cx="172" cy="14" r="3.5" fill="#F4F4F2" />
        </svg>
        <span className="font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[#D8D8D2]">
          50+ Tests · .XLSX
        </span>
      </div>
    );
  }

  if (projectId === 'krishna-corridor') {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 bg-[#141413] px-10 py-8 text-center text-[#F4F4F2]">
        <span className="font-mono-tech text-[9px] uppercase tracking-[0.16em] text-[#8A8A85]">
          18 Hubs · -34% States
        </span>
        <svg viewBox="0 0 200 96" className="w-full h-20" fill="none" aria-hidden="true">
          <line x1="22" y1="68" x2="72" y2="28" stroke="#444440" strokeWidth="1.2" />
          <line x1="72" y1="28" x2="128" y2="54" stroke="#F4F4F2" strokeWidth="2" />
          <line x1="22" y1="68" x2="88" y2="76" stroke="#444440" strokeWidth="1.2" />
          <line x1="88" y1="76" x2="128" y2="54" stroke="#444440" strokeWidth="1.2" />
          <line x1="128" y1="54" x2="178" y2="26" stroke="#F4F4F2" strokeWidth="2" />
          <line x1="72" y1="28" x2="178" y2="26" stroke="#444440" strokeWidth="1.2" strokeDasharray="3 3" />
          {[[22,68],[72,28],[88,76],[128,54],[178,26]].map(([cx,cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r={idx === 1 || idx === 3 || idx === 4 ? 5 : 3.5} fill={idx === 1 || idx === 3 || idx === 4 ? '#F4F4F2' : '#6E6E6A'} />
          ))}
        </svg>
        <span className="font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[#D8D8D2]">
          7 DAA Engines · 26 Links
        </span>
      </div>
    );
  }

  if (projectId === 'hack-ranker') {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#0F0F0E] px-10 py-8 text-center text-[#F4F4F2]">
        <span className="font-mono-tech text-[9px] uppercase tracking-[0.16em] text-[#8A8A85]">
          SQL // Python
        </span>
        <div className="space-y-1 font-mono-tech text-[10px] leading-relaxed text-[#D8D8D2]">
          <p className="text-[#8A8A85]">SELECT rank, score</p>
          <p>FROM submissions</p>
          <p className="text-[#F4F4F2]">ORDER BY latency</p>
        </div>
        <span className="font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[#D8D8D2]">
          PostgreSQL · Pass
        </span>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#151514] px-10 py-8 text-center text-[#F4F4F2]">
      <span className="font-mono-tech text-[9px] uppercase tracking-[0.16em] text-[#8A8A85]">
        Figma · Tokens
      </span>
      <div className="grid w-full grid-cols-2 gap-2">
        <div className="h-10 rounded-lg border border-[#323230] bg-[#1E1E1C] p-2">
          <div className="h-1.5 w-8 rounded-full bg-[#F4F4F2]/80" />
        </div>
        <div className="h-10 rounded-lg border border-[#323230] bg-[#1E1E1C] p-2">
          <div className="h-1.5 w-6 rounded-full bg-[#8A8A85]" />
        </div>
        <div className="col-span-2 h-8 rounded-lg border border-[#323230] bg-[#F4F4F2] px-2.5 flex items-center justify-between">
          <div className="h-1.5 w-12 rounded-full bg-[#0D0D0D]" />
          <div className="h-2.5 w-2.5 rounded-full bg-[#0D0D0D]" />
        </div>
      </div>
      <span className="font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[#D8D8D2]">
        Campus UX · SRM AP
      </span>
    </div>
  );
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
  const telemetry = useTelemetry();
  const [isFinePointer, setIsFinePointer] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(pointer: fine)');
    setIsFinePointer(mq.matches);
    const onChange = () => setIsFinePointer(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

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
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [specProjectId, setSpecProjectId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const param = new URLSearchParams(window.location.search).get('project');
    return param && DEFAULT_PROJECTS.some((p) => p.id === param) ? param : null;
  });
  const [linkCopied, setLinkCopied] = useState(false);
  const lastForcedSeqRef = useRef<number>(0);
  const specTriggerRef = useRef<HTMLButtonElement | null>(null);
  const closeSpecBtnRef = useRef<HTMLButtonElement | null>(null);
  const slabRef = useRef<HTMLDivElement | null>(null);
  const eyePupilRef = useRef<HTMLSpanElement | null>(null);
  const lensRef = useRef<HTMLDivElement | null>(null);
  const listWrapRef = useRef<HTMLDivElement | null>(null);

  const filteredProjects = useMemo(
    () =>
      selected === 'All'
        ? resolvedProjects
        : resolvedProjects.filter((p) => p.track === selected),
    [resolvedProjects, selected]
  );

  const trackLabels: Record<WorkTrack, string> = {
    All: convT.tracks.all,
    'AI & Full-Stack': convT.tracks.aiFullStack,
    'Data & Quant': convT.tracks.dataQuant,
    'UI/UX Systems': convT.tracks.uiuxSystems,
  };

  useEffect(() => {
    if (!forcedFilter || forcedFilter.seq === lastForcedSeqRef.current) return;
    lastForcedSeqRef.current = forcedFilter.seq;
    setSelected(forcedFilter.track);
  }, [forcedFilter]);

  const activeSpecProject = useMemo(
    () => resolvedProjects.find((p) => p.id === specProjectId) ?? null,
    [resolvedProjects, specProjectId]
  );

  const openSpecModal = useCallback((projectId: string, trigger?: HTMLButtonElement | null) => {
    if (trigger) specTriggerRef.current = trigger;
    setLinkCopied(false);
    setSpecProjectId(projectId);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('project', projectId);
      window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    }
  }, []);

  const closeSpecDrawer = useCallback(() => {
    setSpecProjectId(null);
    setLinkCopied(false);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (url.searchParams.has('project')) {
        url.searchParams.delete('project');
        window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
      }
    }
    window.requestAnimationFrame(() => specTriggerRef.current?.focus({ preventScroll: true }));
  }, []);

  const handleCopyDeepLink = async () => {
    if (typeof window === 'undefined' || !activeSpecProject) return;
    const url = new URL(window.location.href);
    url.searchParams.set('project', activeSpecProject.id);
    const ok = await copyTextSafely(url.toString());
    if (ok) {
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 1800);
    }
  };

  // Focus close button & Escape dismissal when Spec Sheet modal opens
  useEffect(() => {
    if (!activeSpecProject) return;
    window.requestAnimationFrame(() => closeSpecBtnRef.current?.focus({ preventScroll: true }));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeSpecDrawer();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeSpecProject, closeSpecDrawer]);

  // Cursor-tracking eye pupil emblem (desktop fine pointer only)
  useEffect(() => {
    const pupil = eyePupilRef.current;
    const slab = slabRef.current;
    if (!pupil || !slab || prefersReducedMotion || !isFinePointer) return;

    const qx = gsap.quickTo(pupil, 'x', { duration: 0.25, ease: 'power3.out' });
    const qy = gsap.quickTo(pupil, 'y', { duration: 0.25, ease: 'power3.out' });

    const onMove = (e: PointerEvent) => {
      const rect = slab.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
      qx(nx * 7);
      qy(ny * 7);
    };
    const onLeave = () => {
      qx(0);
      qy(0);
    };
    slab.addEventListener('pointermove', onMove, { passive: true });
    slab.addEventListener('pointerleave', onLeave, { passive: true });
    return () => {
      slab.removeEventListener('pointermove', onMove);
      slab.removeEventListener('pointerleave', onLeave);
    };
  }, [prefersReducedMotion, isFinePointer]);

  // Floating 250px Circular Hover Lens (desktop fine pointer only)
  useEffect(() => {
    const lens = lensRef.current;
    const listWrap = listWrapRef.current;
    if (!lens || !listWrap || prefersReducedMotion || !isFinePointer) return;

    const qx = gsap.quickTo(lens, 'x', { duration: 0.35, ease: 'power3.out' });
    const qy = gsap.quickTo(lens, 'y', { duration: 0.35, ease: 'power3.out' });

    const onMove = (e: PointerEvent) => {
      qx(e.clientX - 125);
      qy(e.clientY - 125);
    };

    listWrap.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      listWrap.removeEventListener('pointermove', onMove);
    };
  }, [prefersReducedMotion, isFinePointer]);

  const showLens = isFinePointer && !prefersReducedMotion && hoveredId !== null;
  const eyeCaption =
    lang === 'ja'
      ? '厳選プロジェクト。行にホバーするとレンズでプレビューできます。'
      : 'A selection. Hover over a line: the lens previews the project.';

  const WORK_WATERMARKS: Record<string, string> = {
    'investment-case': 'INVESTMENT CASE // QUANT',
    'krishna-corridor': 'KRISHNA CORRIDOR // DAA',
    'hack-ranker': 'HACKRANKER // AI',
    'srm-portal': 'SRM PORTAL // UI/UX',
  };
  const workWatermarkLabel =
    (hoveredId && WORK_WATERMARKS[hoveredId]) || 'SELECTED WORK // 01–04';

  return (
    <div
      ref={slabRef}
      data-role-filtered-work=""
      data-work-slab="dark"
      className="relative overflow-hidden rounded-[28px] border border-[#262626] bg-[#0D0D0D] px-6 py-10 sm:px-10 sm:py-14 text-[#F4F4F2]"
    >
      <div className="arch-grid-overlay arch-grid-overlay--dark" aria-hidden="true" />
      <ReactiveWatermarkLayer
        label={workWatermarkLabel}
        containerRef={slabRef}
        variant="dark"
        cssPrefix="work"
      />
      {/* Editorial Header */}
      <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between border-b border-[#262626] pb-8">
        <div>
          <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-[#8A8A85]">
            {convT.workEyebrow}
          </p>
          <h2 className="mt-2 font-display text-[clamp(2.25rem,4.4vw,3.6rem)] font-bold tracking-[-0.035em] leading-[0.98] text-[#F4F4F2]">
            <span className="block">{lang === 'ja' ? '制作実績' : 'Selected work'}</span>
            <span className="block font-editorial-serif text-[1.06em] text-[#8A8A85]">
              {lang === 'ja' ? 'recent.' : 'recent.'}
            </span>
          </h2>
        </div>

        {/* Cursor-Tracking Eye/Lens Emblem + Caption */}
        <div className="flex flex-col items-start md:items-end gap-3">
          <div
            aria-hidden="true"
            className="relative flex h-[52px] w-[52px] items-center justify-center rounded-full border border-white/20 bg-[#F4F4F2] shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
          >
            <span
              ref={eyePupilRef}
              className="relative flex h-6 w-6 items-center justify-center rounded-full bg-[#0D0D0D] will-change-transform"
            >
              <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[#F4F4F2]" />
            </span>
          </div>
          <p className="max-w-[260px] md:text-right text-[13px] leading-[1.45] text-[#8A8A85]">
            {eyeCaption}
          </p>
        </div>
      </div>

      {/* Filter Pills with Smooth Sliding Active Pill */}
      <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label={convT.filterAria}>
        {TRACKS.map((track) => {
          const active = selected === track;
          return (
            <button
              key={track}
              type="button"
              data-no-tactile=""
              onClick={() => setSelected(track)}
              aria-pressed={active}
              data-track-filter={track}
              className={`relative rounded-full px-4 py-1.5 font-mono-tech text-[12px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'text-[#0D0D0D]'
                  : 'border border-[#262626] text-[#8A8A85] hover:border-[#6E6E6A] hover:text-[#F4F4F2]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="work-active-filter-pill"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { duration: 0.32, ease: [0.65, 0, 0.35, 1] }
                  }
                  className="absolute inset-0 rounded-full bg-[#F4F4F2]"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">{trackLabels[track]}</span>
            </button>
          );
        })}
      </div>

      {/* Editorial Numbered Project Rows */}
      <div
        ref={listWrapRef}
        onPointerLeave={() => setHoveredId(null)}
        className="mt-8 border-t border-[#262626]"
      >
        <AnimatePresence initial={false}>
          {filteredProjects.map((project, idx) => {
            const isHovered = hoveredId === project.id;
            const isSiblingDimmed = hoveredId !== null && hoveredId !== project.id;
            const rowNum = String(idx + 1).padStart(2, '0');
            const meta = WORK_CARD_META[project.id];

            return (
              <motion.article
                key={project.id}
                layout={!prefersReducedMotion}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{
                  opacity: isSiblingDimmed ? 0.45 : 1,
                  y: 0,
                }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: prefersReducedMotion ? 0.12 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                data-flip-id={project.id}
                data-project-track={project.track}
                data-state="done"
                onPointerEnter={() => setHoveredId(project.id)}
                className={`group grid grid-cols-1 md:grid-cols-[56px_minmax(0,1.45fr)_minmax(0,1.05fr)_auto_auto] items-start md:items-center gap-4 md:gap-6 border-b border-[#262626] px-2 sm:px-4 py-7 sm:py-8 transition-colors duration-200 ${
                  isHovered ? 'bg-[#151515]' : 'bg-transparent'
                }`}
              >
                {/* 1. Italic Serif Index */}
                <span className="font-serif italic text-[18px] text-[#6E6E6A] tabular-nums">
                  {rowNum}
                </span>

                {/* 2. Large Project Title */}
                <a
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`font-display text-[clamp(1.6rem,3vw,2.6rem)] font-bold tracking-[-0.03em] leading-[1.06] transition-all duration-200 ${
                    isHovered
                      ? 'text-[#F4F4F2] translate-x-2'
                      : 'text-[#8A8A85] md:text-[#6E6E6A] group-hover:text-[#F4F4F2]'
                  }`}
                >
                  {project.title}
                </a>

                {/* 3. Concise Summary */}
                <p
                  className={`text-[13.5px] leading-[1.55] transition-colors duration-200 ${
                    isHovered ? 'text-[#D8D8D2]' : 'text-[#8A8A85]'
                  }`}
                >
                  {project.summary}
                </p>

                {/* 4. Discipline Tags + Italic Serif Year */}
                <div className="flex flex-row md:flex-col items-center md:items-end gap-2 md:gap-1 shrink-0">
                  <span
                    data-project-tag=""
                    className="font-mono-tech text-[12px] text-[#8A8A85] whitespace-nowrap"
                  >
                    {meta?.chips.slice(0, 2).join(' · ') ?? trackLabels[project.track]}
                  </span>
                  <span className="font-serif italic text-[15px] text-[#6E6E6A] tabular-nums">
                    {project.year}
                  </span>
                </div>

                {/* 5. Spec Sheet Trigger + Morphing Arrow */}
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    aria-expanded={specProjectId === project.id}
                    onClick={(e) => openSpecModal(project.id, e.currentTarget)}
                    className="rounded-full border border-[#262626] bg-[#141413] px-3.5 py-1.5 font-mono-tech text-[12px] font-medium text-[#F4F4F2] transition hover:border-[#F4F4F2]/60 cursor-pointer"
                  >
                    {lang === 'ja' ? '仕様' : 'Spec'}
                  </button>

                  <a
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${convT.openLiveSite} — ${project.title}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#262626] text-[#F4F4F2] transition-all duration-200 group-hover:border-[#F4F4F2] group-hover:bg-[#F4F4F2] group-hover:text-[#0D0D0D]"
                  >
                    {isHovered ? (
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 translate-x-0.5" aria-hidden="true" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    )}
                  </a>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Split-Button Closing Footer Inside 02 / WORK */}
      <div className="relative z-10 mt-10 flex flex-col gap-5 border-t border-[#262626] pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-[14px] leading-[1.55] text-[#8A8A85]">
          {lang === 'ja'
            ? 'その他の開発物・経路探索実験・ソースコードはGitHubで公開しています。'
            : 'More builds, routing experiments, and open-source code live on GitHub.'}
        </p>

        <a
          href={getAllowlistedLink('githubProfile')}
          target="_blank"
          rel="noopener noreferrer"
          data-work-github-split=""
          className="inline-flex shrink-0 items-center self-start sm:self-auto rounded-xl bg-[#F4F4F2] text-[#0D0D0D] transition hover:opacity-90"
        >
          <span className="px-5 py-3 text-[13.5px] font-semibold tracking-[-0.01em] whitespace-nowrap">
            {lang === 'ja' ? 'すべてのプロジェクトを見る' : 'See all projects'}
          </span>
          <span
            aria-hidden="true"
            className="h-6 w-px bg-[#0D0D0D]/20"
          />
          <span className="flex items-center justify-center px-3.5 py-3">
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </a>
      </div>

      {/* Signature 250px Floating Circular Hover Lens (Desktop pointer: fine only) */}
      {typeof document !== 'undefined' &&
        isFinePointer &&
        !prefersReducedMotion &&
        createPortal(
          <div
            ref={lensRef}
            aria-hidden="true"
            data-work-hover-lens=""
            className="pointer-events-none fixed left-0 top-0 z-40 h-[250px] w-[250px] overflow-hidden rounded-full border border-white/20 shadow-[0_28px_64px_rgba(0,0,0,0.65)] transition-[opacity,transform] duration-200 will-change-transform"
            style={{
              opacity: showLens ? 1 : 0,
            }}
          >
            <div
              className="h-full w-full transition-transform duration-250 ease-out"
              style={{ transform: showLens ? 'scale(1)' : 'scale(0.65)' }}
            >
              {hoveredId && <LensProjectPreview projectId={hoveredId} />}
            </div>
          </div>,
          document.body
        )}

      {/* Monochrome Spec Sheet Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {activeSpecProject && (
              <motion.div
                key="spec-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: prefersReducedMotion ? 0.1 : 0.22 }}
                onClick={closeSpecDrawer}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="spec-modal-title"
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
                  transition={{ duration: prefersReducedMotion ? 0.1 : 0.26, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="glass-dark glass-rim-sheen w-full max-w-lg rounded-[24px] p-6 sm:p-8 text-[#F4F4F2]"
                >
                  <div className="flex items-start justify-between gap-4 border-b border-[#262626] pb-4">
                    <div>
                      <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#8A8A85]">
                        {convT.specSheetBtn} // {trackLabels[activeSpecProject.track]}
                      </p>
                      <h3 id="spec-modal-title" className="mt-1 font-display text-2xl font-bold text-[#F4F4F2]">
                        {activeSpecProject.title}
                      </h3>
                      {telemetry?.deployments?.[activeSpecProject.id] && (
                        <span
                          data-spec-telemetry=""
                          className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#262626] bg-[#141413] px-2.5 py-0.5 font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#EAEAE6] tabular-nums"
                        >
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 rounded-full ${
                              telemetry.deployments[activeSpecProject.id].status === 'online'
                                ? 'bg-[#F4F4F2]'
                                : 'bg-[#6E6E6A]'
                            }`}
                          />
                          <span>
                            {telemetry.deployments[activeSpecProject.id].status.toUpperCase()} ·{' '}
                            {telemetry.deployments[activeSpecProject.id].latencyMs}ms
                          </span>
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handleCopyDeepLink}
                        data-spec-copy-link=""
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#262626] px-3 py-1.5 font-mono-tech text-[11px] font-medium text-[#F4F4F2] transition hover:border-[#F4F4F2]/60 cursor-pointer"
                      >
                        {linkCopied ? (
                          <>
                            <Check className="h-3 w-3 text-[#4ADE80]" aria-hidden="true" />
                            <span>{lang === 'ja' ? 'コピー済' : 'Copied'}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>{lang === 'ja' ? 'リンクをコピー' : 'Copy link'}</span>
                          </>
                        )}
                      </button>

                      <button
                        ref={closeSpecBtnRef}
                        type="button"
                        onClick={closeSpecDrawer}
                        aria-label={lang === 'ja' ? '閉じる' : 'Close spec sheet'}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#262626] text-[#F4F4F2] transition hover:border-[#F4F4F2] cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {WORK_CARD_META[activeSpecProject.id]?.hasLensPreview && (
                    <div className="mt-4 overflow-hidden rounded-xl border border-[#262626] bg-[#141413]">
                      <img
                        src={`/previews/${activeSpecProject.id}.webp`}
                        alt={`${activeSpecProject.title} preview`}
                        loading="lazy"
                        style={{
                          objectPosition:
                            WORK_CARD_META[activeSpecProject.id]?.lensObjectPosition ?? '50% 50%',
                        }}
                        className="aspect-[16/10] w-full object-cover"
                      />
                    </div>
                  )}

                  <p className="mt-4 text-[14.5px] leading-[1.6] text-[#D8D8D2]">
                    {activeSpecProject.summary}
                  </p>

                  <dl className="mt-5 space-y-3 border-t border-[#262626] pt-4 text-[13px]">
                    {(
                      (SPEC_KEY_BY_ID[activeSpecProject.id]
                        ? convT.projectSpecs[SPEC_KEY_BY_ID[activeSpecProject.id]]
                        : undefined) ??
                      activeSpecProject.specs ??
                      []
                    ).map((spec, idx) => (
                      <motion.div
                        key={spec.label}
                        initial={prefersReducedMotion ? undefined : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.22,
                          delay: prefersReducedMotion ? 0 : idx * 0.03,
                        }}
                        className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4"
                      >
                        <dt className="font-mono-tech text-[11px] uppercase tracking-wider text-[#8A8A85]">
                          {spec.label}
                        </dt>
                        <dd className="font-mono-tech text-[12px] text-[#F4F4F2] sm:text-right">
                          {spec.value}
                        </dd>
                      </motion.div>
                    ))}
                  </dl>

                  <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-[#262626] pt-5">
                    <a
                      href={activeSpecProject.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F4F2] px-5 py-2 font-mono-tech text-[12px] font-semibold text-[#0D0D0D] transition hover:opacity-90"
                    >
                      <span>{convT.openLiveSite}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <a
                      href={activeSpecProject.repoUrl ?? activeSpecProject.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#262626] px-4 py-2 font-mono-tech text-[12px] font-medium text-[#F4F4F2] transition hover:border-[#F4F4F2]/60"
                    >
                      {convT.sourceProfile}
                    </a>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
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
      window.setTimeout(() => setCopied(false), 1800);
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
        <Check className="h-3.5 w-3.5 text-[#4ADE80]" />
      ) : (
        <Copy className="h-3.5 w-3.5 text-[var(--bp-ink)]" />
      )}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}
