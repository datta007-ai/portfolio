import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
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
  onScrollToSection: (id: 'top' | 'work' | 'doors' | 'experience' | 'contact') => void;
  onOverDarkChange?: (overDark: boolean) => void;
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
  onOverDarkChange,
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [clockText, setClockText] = useState<string>(() => formatHeaderClock(lang));
  const [stuck, setStuck] = useState(false);
  const [scrollRatio, setScrollRatio] = useState(0);
  const [scrollNavKey, setScrollNavKey] = useState<NavStopKey>('home');
  const [navOverDark, setNavOverDark] = useState(false);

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
      setNavOverDark(false);
      onOverDarkChange?.(false);
      return () => {
        stickTrigger.kill();
        gradientTrigger.kill();
      };
    }

    // Reliable scroll-spy + dark-section detection synced to real viewport positions
    let rafId = 0;
    const syncSpy = () => {
      rafId = 0;
      const probeY = Math.round(window.innerHeight * 0.34);
      const navProbeY = 72;

      const contactEl = document.getElementById('contact');
      const isOverContact = Boolean(
        contactEl &&
          contactEl.getBoundingClientRect().top <= navProbeY &&
          contactEl.getBoundingClientRect().bottom >= 0
      );
      setNavOverDark(isOverContact);
      onOverDarkChange?.(isOverContact);

      const orderedStops: readonly { id: string; key: NavStopKey }[] = [
        { id: 'contact', key: 'contact' },
        { id: 'experience', key: 'story' },
        { id: 'proof', key: 'story' },
        { id: 'doors', key: 'home' },
        { id: 'hero', key: 'home' },
      ];

      let nextKey: NavStopKey = 'home';
      for (const stop of orderedStops) {
        const el = document.getElementById(stop.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > 40) {
          nextKey = stop.key;
          break;
        }
      }
      setScrollNavKey(nextKey);
    };

    const onScrollOrResize = () => {
      if (rafId === 0) rafId = window.requestAnimationFrame(syncSpy);
    };

    syncSpy();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      stickTrigger.kill();
      gradientTrigger.kill();
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [introDismissed, inDoorStudio, prefersReducedMotion, onOverDarkChange]);

  useEffect(() => {
    if (!introDismissed || !flipState) return;
    onConsumeFlipState();
  }, [introDismissed, flipState, onConsumeFlipState]);

  const t = translations[lang].nav;
  const ext = translations[lang].headerExt;

  const isDarkBar = theme === 'dark' || navOverDark;
  const shift = Math.round(scrollRatio * 100);
  const headerGradientStyle: React.CSSProperties | undefined =
    stuck || inDoorStudio || navOverDark
      ? {
          backgroundImage: isDarkBar
            ? `linear-gradient(90deg, rgba(13,13,13,0.92) 0%, rgba(24,24,22,0.88) ${Math.max(20, 100 - shift)}%, rgba(17,17,17,0.92) 100%)`
            : `linear-gradient(90deg, rgba(246,247,244,0.9) 0%, rgba(239,236,230,0.88) ${Math.max(20, 100 - shift)}%, rgba(235,233,228,0.92) 100%)`,
          ...(navOverDark && theme !== 'dark'
            ? ({
                '--ink': '#F4F4F2',
                '--mute': '#B5B5B0',
                '--surface': '#0D0D0D',
                '--border': 'rgba(244, 244, 242, 0.2)',
                '--clock-bg': 'rgba(23, 23, 23, 0.88)',
                '--clock-ink': '#F4F4F2',
                '--clock-label': '#A8A8A3',
              } as React.CSSProperties)
            : {}),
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
      data-over-dark={isDarkBar ? 'true' : 'false'}
      style={headerGradientStyle}
      className={`no-print fixed top-0 inset-x-0 z-40 transition-all duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
        inDoorStudio || stuck || navOverDark
          ? 'backdrop-blur-[8px] shadow-[0_1px_0_var(--border)] py-3.5'
          : 'bg-transparent py-4 sm:py-5'
      }`}
    >
      <div className="polish-container flex items-center justify-between gap-3">
        {/* Left Navigation Area — wordmark + flat links, clean 1px underline active state */}
        <div
          className="flex items-center gap-3 shrink-0 min-w-0"
          data-reacting={reactionActive ? 'true' : 'false'}
        >
          {/* Compact Bordered MENU Button below 1280px */}
          <button
            type="button"
            onClick={onOpenFullscreenMenu}
            aria-label={t.menuOpen}
            className="min-[1280px]:hidden inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--clock-bg)] px-3.5 py-1.5 font-mono-tech text-[13px] font-medium uppercase tracking-[0.08em] text-[var(--ink)] backdrop-blur-[6px] transition hover:border-[var(--ink)] whitespace-nowrap cursor-pointer"
          >
            <Menu className="h-3.5 w-3.5" />
            <span>{ext.menuBtn}</span>
          </button>

          {/* Clean Flat Horizontal Links on >= 1280px Desktop */}
          <nav
            aria-label="Primary Navigation"
            className="hidden min-[1280px]:flex flex-nowrap items-center gap-4 text-[13px] font-medium tracking-[-0.005em] whitespace-nowrap"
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

        {/* Right Utility Cluster (EN|JA & Local time) */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Language switch"
            className="relative inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--clock-bg)] p-0.5 backdrop-blur-[6px]"
          >
            {(['en', 'ja'] as const).map((code) => {
              const active = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  data-no-tactile=""
                  onClick={() => onSetLang(code)}
                  aria-pressed={active}
                  className={`relative flex h-6 min-w-[30px] items-center justify-center rounded-full px-2 font-mono-tech text-[13px] font-medium uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'text-[var(--surface)]'
                      : 'text-[var(--mute)] hover:text-[var(--ink)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-lang-active-pill"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 520, damping: 36 }
                      }
                      className="absolute inset-0 rounded-full bg-[var(--ink)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{code.toUpperCase()}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden xl:inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--clock-bg)] px-3 py-1 font-mono-tech text-[13px] text-[var(--clock-ink)] backdrop-blur-[6px] whitespace-nowrap">
            <span style={{ color: 'var(--clock-label)' }}>{ext.localTime}</span>
            <span className="font-semibold tabular-nums">{clockText}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
