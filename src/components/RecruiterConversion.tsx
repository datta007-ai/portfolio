'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { getAllowlistedLink } from '../data/links';
import { copyTextSafely, getContactEmail } from '../lib/security';
import { LanguageMode, translations } from '../data/translations';

gsap.registerPlugin(Flip);

export type WorkTrack = 'All' | 'AI & Full-Stack' | 'Data & Quant' | 'UI/UX Systems';

export interface ProjectItem {
  id: string;
  title: string;
  track: Exclude<WorkTrack, 'All'>;
  summary: string;
  href: string;
}

const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'investment-case',
    title: 'THE INVESTMENT CASE',
    track: 'Data & Quant',
    summary:
      'FastAPI + React/TS DCF valuation platform with SEC EDGAR XBRL, Finnhub, FRED, and .xlsx export.',
    href: getAllowlistedLink('theInvestmentCase'),
  },
  {
    id: 'krishna-corridor',
    title: 'Krishna Corridor // DAA Routing Lab',
    track: 'AI & Full-Stack',
    summary: 'Interactive Design and Analysis of Algorithms routing lab deployed on Vercel.',
    href: getAllowlistedLink('krishnaCorridor'),
  },
  {
    id: 'hackranker',
    title: 'HackRanker',
    track: 'AI & Full-Stack',
    summary: 'Developer evaluation and ranking workflow built with modern web tooling.',
    href: getAllowlistedLink('githubProfile'),
  },
  {
    id: 'srm-portal',
    title: 'SRM Portal Redesign',
    track: 'UI/UX Systems',
    summary: 'Architectural campus portal redesign and component system crafted in Figma.',
    href: getAllowlistedLink('srmPortalFigma'),
  },
];

const TRACKS: WorkTrack[] = ['All', 'AI & Full-Stack', 'Data & Quant', 'UI/UX Systems'];

export function RoleFilteredWorkGrid({
  lang = 'en',
  projects,
}: {
  lang?: LanguageMode;
  projects?: ProjectItem[];
}) {
  const convT = translations[lang].conversionPack;
  const resolvedProjects = projects ?? [
    {
      ...DEFAULT_PROJECTS[0],
      summary: convT.projectSummaries.investmentCase,
    },
    {
      ...DEFAULT_PROJECTS[1],
      summary: convT.projectSummaries.krishnaCorridor,
    },
    {
      ...DEFAULT_PROJECTS[2],
      summary: convT.projectSummaries.hackRanker,
    },
    {
      ...DEFAULT_PROJECTS[3],
      summary: convT.projectSummaries.srmPortal,
    },
  ];

  const [selected, setSelected] = useState<WorkTrack>('All');
  const gridRef = useRef<HTMLDivElement | null>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);

  const ordered =
    selected === 'All'
      ? resolvedProjects
      : [...resolvedProjects].sort((a, b) =>
          a.track === selected ? -1 : b.track === selected ? 1 : 0
        );

  const trackLabels: Record<WorkTrack, string> = {
    All: convT.tracks.all,
    'AI & Full-Stack': convT.tracks.aiFullStack,
    'Data & Quant': convT.tracks.dataQuant,
    'UI/UX Systems': convT.tracks.uiuxSystems,
  };

  const handleSelect = (track: WorkTrack) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced && gridRef.current) {
      const cards = gridRef.current.querySelectorAll<HTMLElement>('[data-flip-id]');
      flipStateRef.current = Flip.getState(cards);
    }
    setSelected(track);
  };

  useLayoutEffect(() => {
    const state = flipStateRef.current;
    if (!state) return;
    flipStateRef.current = null;
    Flip.from(state, {
      duration: 0.45,
      ease: 'power2.out',
      stagger: 0.04,
      absolute: false,
    });
  }, [selected]);

  return (
    <div className="space-y-5" data-role-filtered-work="">
      <div className="flex flex-wrap gap-2" role="group" aria-label={convT.filterAria}>
        {TRACKS.map((track) => {
          const active = selected === track;
          return (
            <button
              key={track}
              type="button"
              onClick={() => handleSelect(track)}
              aria-pressed={active}
              data-track-filter={track}
              className={`rounded-full px-4 py-1.5 font-mono-tech text-xs font-medium transition cursor-pointer ${
                active
                  ? 'bg-[var(--bp-navy)] text-[var(--bp-navy-ink)]'
                  : 'border border-[var(--bp-line)] bg-[var(--bp-card)] text-[var(--bp-ink)] hover:border-[#FF5A36]'
              }`}
            >
              {trackLabels[track]}
            </button>
          );
        })}
      </div>

      <div ref={gridRef} className="work-grid">
        {ordered.map((project) => {
          const highlighted = selected !== 'All' && project.track === selected;
          return (
            <a
              key={project.id}
              data-flip-id={project.id}
              data-project-track={project.track}
              href={project.href}
              rel="noopener noreferrer"
              className={`group rounded-2xl border bg-[var(--bp-card)] p-5 text-[var(--bp-ink)] transition hover:border-[#FF5A36] ${
                highlighted
                  ? 'border-[#FF5A36]/65 shadow-[0_8px_24px_-14px_rgba(255,90,54,0.35)]'
                  : 'border-[var(--bp-line)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tech text-[11px] font-medium uppercase tracking-wider text-[var(--steel)]">
                  {trackLabels[project.track]}
                </span>
                <ArrowUpRight className="h-4 w-4 text-[var(--bp-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF5A36]" />
              </div>
              <h3 className="mt-1.5 font-display text-lg font-semibold tracking-tight text-[var(--bp-ink)]">
                {project.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--bp-muted)]">
                {project.summary}
              </p>
            </a>
          );
        })}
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
      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--bp-line)] bg-[var(--bp-card)] px-4 py-2.5 font-mono-tech text-xs font-medium text-[var(--bp-ink)] transition hover:border-[#3B6FA8] cursor-pointer"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-[#16A34A]" />
      ) : (
        <Copy className="h-3.5 w-3.5 text-[#3B6FA8]" />
      )}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}
