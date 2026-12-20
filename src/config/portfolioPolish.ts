import type { DisciplineDoorId } from '../data/portfolioData';
import type { WorkTrack } from '../components/RecruiterConversion';

/**
 * Single source of truth for polish-additions mappings:
 * - Door -> Selected Work GSAP Flip filter
 * - Door / track colours for subtle dots & cover gradient fallbacks
 * - Canonical Resume path and nav scroll targets
 */
export const RESUME_URL = '/resume.pdf';

export const DOOR_TO_WORK_FILTER: Record<DisciplineDoorId, WorkTrack> = {
  web: 'AI & Full-Stack',
  app: 'AI & Full-Stack',
  uiux: 'UI/UX Systems',
  graphic: 'All',
};

export const DOOR_ACCENT_HEX: Record<DisciplineDoorId, string> = {
  web: '#1E2E4A',     // Deep Navy
  app: '#431E2E',     // Deep Plum
  uiux: '#61735D',    // Muted Sage
  graphic: '#A44B2A', // Warm Terracotta
};

export const TRACK_DOT_COLOR: Record<WorkTrack, string> = {
  All: '#111111',
  'AI & Full-Stack': '#431E2E', // Plum
  'Data & Quant': '#1E2E4A',    // Navy
  'UI/UX Systems': '#61735D',   // Sage
};

export const TRACK_COVER_GRADIENT: Record<Exclude<WorkTrack, 'All'>, string> = {
  'Data & Quant':
    'linear-gradient(135deg, rgba(30, 46, 74, 0.22) 0%, rgba(30, 46, 74, 0.08) 55%, rgba(246, 247, 244, 0.9) 100%)',
  'AI & Full-Stack':
    'linear-gradient(135deg, rgba(67, 30, 46, 0.22) 0%, rgba(67, 30, 46, 0.08) 55%, rgba(246, 247, 244, 0.9) 100%)',
  'UI/UX Systems':
    'linear-gradient(135deg, rgba(97, 115, 93, 0.24) 0%, rgba(97, 115, 93, 0.09) 55%, rgba(246, 247, 244, 0.9) 100%)',
};

export interface WorkCardMeta {
  slug: string;
  /** Set true once public/projects/<slug>.webp exists (avoids 404 console errors) */
  hasCover?: boolean;
  /** Set true once public/previews/<id>.webp exists for the 250px hover lens */
  hasLensPreview?: boolean;
  /** Focal crop inside the 250px circular hover lens */
  lensObjectPosition?: string;
  /** Up to 3 tech chips strictly derived from text already in the site's project descriptions */
  chips: readonly string[];
  /** Result line strictly using facts already present on the site (omit if none) */
  resultEn?: string;
  resultJa?: string; // TODO review JA
  /** Optional distinct Figma URL if different from live URL */
  figmaUrl?: string;
}

export const WORK_CARD_META: Record<string, WorkCardMeta> = {
  'investment-case': {
    slug: 'the-investment-case',
    hasCover: false, // TODO(datta): add public/projects/the-investment-case.webp and set true
    hasLensPreview: true,
    lensObjectPosition: '52% 24%',
    chips: ['FastAPI', 'React/TS', 'SEC EDGAR XBRL'],
    resultEn: '50+ automated tests · $0.00 balance check',
    resultJa: '50件以上の自動テスト · $0.00貸借一致', // TODO review JA
  },
  'krishna-corridor': {
    slug: 'krishna-corridor',
    hasCover: false, // TODO(datta): add public/projects/krishna-corridor.webp and set true
    hasLensPreview: true,
    lensObjectPosition: '72% 58%',
    chips: ['React/TS', '3D Graph UI', 'DAA Engines'],
    resultEn: '7 graph search engines across 18 hubs · -34% search states',
    resultJa: '18拠点で7つのグラフ探索エンジン · 探索状態-34%', // TODO review JA
  },
  'hack-ranker': {
    slug: 'hackranker',
    hasCover: false, // TODO(datta): add public/projects/hackranker.webp and set true
    hasLensPreview: false, // TODO(datta): add public/previews/hackranker.webp and set true
    chips: ['Python', 'SQL', 'PostgreSQL'],
  },
  'srm-portal': {
    slug: 'srm-portal-redesign',
    hasCover: false, // TODO(datta): add public/projects/srm-portal-redesign.webp and set true
    hasLensPreview: false, // TODO(datta): add public/previews/srm-portal.webp and set true
    chips: ['Figma', 'Design Systems', 'Prototyping'],
    // Note: live URL already equals https://www.figma.com/@ayyagari_f2977c; omit duplicate figmaUrl
  },
};

export const NAV_SECTION_TARGETS = {
  home: 'top',
  work: 'work',
  doors: 'doors',
  story: 'experience',
  contact: 'contact',
} as const;
