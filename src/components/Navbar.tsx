import { useEffect, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';
import { Menu } from 'lucide-react';
import { DisciplineDoorId } from '../data/portfolioData';
import { translations, LanguageMode } from '../data/translations';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface NavbarProps {
  lang: LanguageMode;
  theme?: 'light' | 'dark';
  introDismissed: boolean;
  flipState: unknown;
  activeDoorId?: DisciplineDoorId | null;
  inDoorStudio?: boolean;
  reactionActive?: boolean;
  onConsumeFlipState: () => void;
  onSetLang: (next: LanguageMode) => void;
  onOpenFullscreenMenu: () => void;
  onOpenDoorDirect: (doorId: DisciplineDoorId) => void;
  onScrollToSection: (id: 'top' | 'doors' | 'experience' | 'contact') => void;
}

type NavStopKey = 'home' | 'web' | 'app' | 'uiux' | 'graphic' | 'story' | 'contact';

const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
let jaTimeFmt: Intl.DateTimeFormat | null = null;
let jaDateFmt: Intl.DateTimeFormat | null = null;

function formatHeaderClock(lang: LanguageMode): string {
  try {
    const now = new Date();
    if (lang === 'ja') {
      jaTimeFmt ??= new Intl.DateTimeFormat('ja-JP', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: false,
      });
      jaDateFmt ??= new Intl.DateTimeFormat('ja-JP', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
      return `${jaTimeFmt.format(now)} · ${jaDateFmt.format(now)}`;
    }
    const hours = now.getHours();
    const mins = String(now.getMinutes()).padStart(2, '0');
    const hour12 = hours % 12 || 12;
    const period = hours >= 12 ? 'pm' : 'am';
    return `${hour12}:${mins}${period} · ${now.getDate()} ${MONTHS_EN[now.getMonth()]} ${now.getFullYear()}`;
  } catch {
    return '11:30pm · 7 Dec 2026';
  }
}

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  theme = 'light',
  introDismissed,
  flipState,
  activeDoorId = null,
  inDoorStudio = false,
  reactionActive = false,
  onConsumeFlipState,
  onSetLang,
  onOpenFullscreenMenu,
  onOpenDoorDirect,
  onScrollToSection,
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [clockText, setClockText] = useState<string>(() => formatHeaderClock(lang));
  const [stuck, setStuck] = useState(false);
  const [scrollRatio, setScrollRatio] = useState(0);
  const [scrollNavKey, setScrollNavKey] = useState<NavStopKey>('home');

  const activeNavKey: NavStopKey =
    inDoorStudio && activeDoorId ? activeDoorId : scrollNavKey;

  useEffect(() => {
    setClockText(formatHeaderClock(lang));
    const timer = window.setInterval(() => setClockText(formatHeaderClock(lang)), 15000);
    return () => window.clearInterval(timer);
  }, [lang]);

  useEffect(() => {
    const stickTrigger = ScrollTrigger.create({
      start: 36,
      end: 99999,
      onEnter: () => setStuck(true),
      onLeaveBack: () => setStuck(false),
    });

    const gradientTrigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const quantized = Math.round(self.progress * 20) / 20;
        setScrollRatio((prev) => (prev === quantized ? prev : quantized));
      },
    });

    if (!introDismissed || inDoorStudio) {
      return () => {
        stickTrigger.kill();
        gradientTrigger.kill();
      };
    }

    const sectionStops: readonly { id: string; key: NavStopKey }[] = [
      { id: 'hero', key: 'home' },
      { id: 'work', key: 'home' },
      { id: 'proof', key: 'story' },
      { id: 'contact', key: 'contact' },
    ];

    if (prefersReducedMotion && typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const match = sectionStops.find((s) => s.id === entry.target.id);
            if (match) setScrollNavKey(match.key);
          });
        },
        { rootMargin: '-35% 0px -45% 0px', threshold: 0.05 }
      );
      sectionStops.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (el) io.observe(el);
      });
      return () => {
        stickTrigger.kill();
        gradientTrigger.kill();
        io.disconnect();
      };
    }

    const triggers = sectionStops.map(({ id, key }) => {
      const el = document.getElementById(id);
      if (!el) return null;
      return ScrollTrigger.create({
        trigger: el,
        start: 'top center',
        end: 'bottom center',
        invalidateOnRefresh: true,
        onEnter: () => setScrollNavKey(key),
        onEnterBack: () => setScrollNavKey(key),
      });
    });

    return () => {
      stickTrigger.kill();
      gradientTrigger.kill();
      triggers.forEach((t) => t?.kill());
    };
  }, [introDismissed, inDoorStudio, prefersReducedMotion]);

  useEffect(() => {
    if (!introDismissed || !flipState) return;
    onConsumeFlipState();
  }, [introDismissed, flipState, onConsumeFlipState]);

  const t = translations[lang].nav;
  const ext = translations[lang].headerExt;

  const isDarkBar = theme === 'dark';
  const shift = Math.round(scrollRatio * 100);
  const headerGradientStyle: React.CSSProperties | undefined =
    stuck || inDoorStudio
      ? {
          backgroundImage: isDarkBar
            ? `linear-gradient(90deg, rgba(13,13,13,0.92) 0%, rgba(24,24,22,0.88) ${Math.max(20, 100 - shift)}%, rgba(17,17,17,0.92) 100%)`
            : `linear-gradient(90deg, rgba(246,247,244,0.9) 0%, rgba(239,236,230,0.88) ${Math.max(20, 100 - shift)}%, rgba(235,233,228,0.92) 100%)`,
        }
      : undefined;

  const navLinkClass = (active: boolean) =>
    `whitespace-nowrap transition-colors duration-200 cursor-pointer ${
      active
        ? 'text-[var(--ink)] font-medium underline underline-offset-[6px] decoration-[1px] decoration-[var(--ink)]'
        : 'text-[var(--mute)] hover:text-[var(--ink)]'
    }`;

  return (
    <header
      style={headerGradientStyle}
      className={`no-print fixed top-0 inset-x-0 z-40 transition-all duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
        inDoorStudio || stuck
          ? 'backdrop-blur-[8px] shadow-[0_1px_0_var(--border)] py-3.5'
          : 'bg-transparent py-4 sm:py-5'
      }`}
    >
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-[clamp(20px,6vw,96px)]">
        {/* Left Navigation Area — clean 1px underline active state, zero sub-dot */}
        <div
          className="flex items-center gap-3.5 shrink-0"
          data-reacting={reactionActive ? 'true' : 'false'}
        >
          {/* Compact Bordered MENU Button below 1240px */}
          <button
            type="button"
            onClick={onOpenFullscreenMenu}
            aria-label={t.menuOpen}
            className="min-[1240px]:hidden inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--clock-bg)] px-3.5 py-1.5 font-mono-tech text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--ink)] backdrop-blur-[6px] transition hover:border-[var(--ink)] whitespace-nowrap cursor-pointer"
          >
            <Menu className="h-3.5 w-3.5" />
            <span>{ext.menuBtn}</span>
          </button>

          {/* Clean Flat Horizontal Links on >= 1240px Desktop */}
          <nav
            aria-label="Primary Navigation"
            className="hidden min-[1240px]:flex flex-nowrap items-center gap-5 text-[12.5px] sm:text-[13px] font-medium tracking-[-0.005em] whitespace-nowrap"
          >
            <button
              type="button"
              onClick={() => onScrollToSection('top')}
              className={navLinkClass(activeNavKey === 'home')}
            >
              {ext.navHome}
            </button>
            <button
              type="button"
              onClick={() => onOpenDoorDirect('web')}
              className={navLinkClass(activeDoorId === 'web')}
            >
              {ext.navWeb}
            </button>
            <button
              type="button"
              onClick={() => onOpenDoorDirect('app')}
              className={navLinkClass(activeDoorId === 'app')}
            >
              {ext.navApp}
            </button>
            <button
              type="button"
              onClick={() => onOpenDoorDirect('uiux')}
              className={navLinkClass(activeDoorId === 'uiux')}
            >
              {ext.navUiUx}
            </button>
            <button
              type="button"
              onClick={() => onOpenDoorDirect('graphic')}
              className={navLinkClass(activeDoorId === 'graphic')}
            >
              {ext.navGraphic}
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection('experience')}
              className={navLinkClass(activeNavKey === 'story')}
            >
              {ext.navStory}
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection('contact')}
              className={navLinkClass(activeNavKey === 'contact')}
            >
              {ext.navContact}
            </button>
          </nav>
        </div>

        {/* Right Utility Cluster (EN|JA & Local time — Replay ID removed) */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Language switch"
            className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--clock-bg)] p-0.5 backdrop-blur-[6px]"
          >
            {(['en', 'ja'] as const).map((code) => {
              const active = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onSetLang(code)}
                  aria-pressed={active}
                  className={`flex h-6 min-w-[30px] items-center justify-center rounded-full px-2 font-mono-tech text-[10px] font-medium uppercase tracking-wider whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'bg-[var(--ink)] text-[var(--surface)]'
                      : 'text-[var(--mute)] hover:text-[var(--ink)]'
                  }`}
                >
                  {code.toUpperCase()}
                </button>
              );
            })}
          </div>

          <div className="hidden md:inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--clock-bg)] px-3 py-1 font-mono-tech text-[10.5px] sm:text-[11px] text-[var(--clock-ink)] backdrop-blur-[6px] whitespace-nowrap">
            <span style={{ color: 'var(--clock-label)' }}>{ext.localTime}</span>
            <span className="font-semibold">{clockText}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
