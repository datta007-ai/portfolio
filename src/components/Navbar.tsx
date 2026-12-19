import { useEffect, useState } from 'react';
import { Menu, RotateCcw } from 'lucide-react';
import { DisciplineDoorId } from '../data/portfolioData';
import { translations, LanguageMode } from '../data/translations';

interface NavbarProps {
  lang: LanguageMode;
  introDismissed: boolean;
  flipState: unknown;
  activeDoorId?: DisciplineDoorId | null;
  inDoorStudio?: boolean;
  reactionActive?: boolean;
  onConsumeFlipState: () => void;
  onSetLang: (next: LanguageMode) => void;
  onReplayIntro: () => void;
  onOpenFullscreenMenu: () => void;
  onOpenDoorDirect: (doorId: DisciplineDoorId) => void;
  onScrollToSection: (id: 'top' | 'doors' | 'experience' | 'contact') => void;
}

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
  introDismissed,
  flipState,
  activeDoorId = null,
  inDoorStudio = false,
  reactionActive = false,
  onConsumeFlipState,
  onSetLang,
  onReplayIntro,
  onOpenFullscreenMenu,
  onOpenDoorDirect,
  onScrollToSection,
}) => {
  const [clockText, setClockText] = useState<string>(() => formatHeaderClock(lang));
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    setClockText(formatHeaderClock(lang));
    const timer = window.setInterval(() => setClockText(formatHeaderClock(lang)), 15000);
    return () => window.clearInterval(timer);
  }, [lang]);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      raf = 0;
      const next = window.scrollY > 36;
      setStuck((prev) => (prev === next ? prev : next));
    };
    const schedule = () => {
      if (raf !== 0) return;
      raf = window.requestAnimationFrame(onScroll);
    };
    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      if (raf !== 0) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
    };
  }, []);

  useEffect(() => {
    if (!introDismissed || !flipState) return;
    onConsumeFlipState();
  }, [introDismissed, flipState, onConsumeFlipState]);

  const t = translations[lang].nav;
  const ext = translations[lang].headerExt;

  return (
    <header
      className={`no-print fixed top-0 inset-x-0 z-40 transition-all duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
        inDoorStudio
          ? 'bg-[var(--nav-studio-bg)] backdrop-blur-sm shadow-[0_1px_0_var(--border)] py-3.5'
          : stuck
          ? 'bg-[var(--nav-stuck-bg)] backdrop-blur-sm shadow-[0_1px_0_var(--border)] py-3.5'
          : 'bg-transparent py-4 sm:py-5'
      }`}
    >
      <div className="mx-auto flex max-w-[88rem] items-center justify-between gap-4 px-5 sm:px-8 xl:px-14">
        {/* Left Navigation Area (active nav indicator paired with .nav-dot-pulse) */}
        <div
          className="flex items-center gap-3.5 shrink-0"
          data-reacting={reactionActive ? 'true' : 'false'}
        >
          {/* Compact Bordered MENU Button below 1240px */}
          <button
            type="button"
            onClick={onOpenFullscreenMenu}
            aria-label={t.menuOpen}
            className="min-[1240px]:hidden inline-flex items-center gap-2 rounded-[14px] border border-[var(--border)] bg-[var(--btn-secondary-bg)] px-3.5 py-2 font-mono-tech text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--btn-secondary-ink)] transition hover:border-[var(--ink)] whitespace-nowrap cursor-pointer"
          >
            <Menu className="h-3.5 w-3.5" />
            <span>{ext.menuBtn}</span>
            <span className="nav-dot-pulse" aria-hidden="true" />
          </button>

          {/* Clean Flat Horizontal Links on >= 1240px Desktop */}
          <nav
            aria-label="Primary Navigation"
            className="hidden min-[1240px]:flex flex-nowrap items-center gap-5 text-[14px] font-medium text-[var(--ink)] whitespace-nowrap"
          >
            <button
              type="button"
              onClick={() => onScrollToSection('top')}
              className="inline-flex items-center gap-2 whitespace-nowrap transition hover:text-[#E63946] cursor-pointer"
            >
              <span className="nav-dot-pulse" aria-hidden="true" />
              <span>{ext.navHome}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenDoorDirect('web')}
              className={`whitespace-nowrap transition hover:text-[#E63946] cursor-pointer ${
                activeDoorId === 'web'
                  ? 'underline underline-offset-4 decoration-2 decoration-[#E63946]'
                  : ''
              }`}
            >
              {ext.navWeb}
            </button>
            <button
              type="button"
              onClick={() => onOpenDoorDirect('app')}
              className={`whitespace-nowrap transition hover:text-[#E63946] cursor-pointer ${
                activeDoorId === 'app'
                  ? 'underline underline-offset-4 decoration-2 decoration-[#E63946]'
                  : ''
              }`}
            >
              {ext.navApp}
            </button>
            <button
              type="button"
              onClick={() => onOpenDoorDirect('uiux')}
              className={`whitespace-nowrap transition hover:text-[#E63946] cursor-pointer ${
                activeDoorId === 'uiux'
                  ? 'underline underline-offset-4 decoration-2 decoration-[#E63946]'
                  : ''
              }`}
            >
              {ext.navUiUx}
            </button>
            <button
              type="button"
              onClick={() => onOpenDoorDirect('graphic')}
              className={`whitespace-nowrap transition hover:text-[#E63946] cursor-pointer ${
                activeDoorId === 'graphic'
                  ? 'underline underline-offset-4 decoration-2 decoration-[#E63946]'
                  : ''
              }`}
            >
              {ext.navGraphic}
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection('experience')}
              className="whitespace-nowrap transition hover:text-[#E63946] cursor-pointer"
            >
              {ext.navStory}
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection('contact')}
              className="whitespace-nowrap transition hover:text-[#E63946] cursor-pointer"
            >
              {ext.navContact}
            </button>
          </nav>
        </div>

        {/* Right Utility Cluster (Replay ID, EN|JA, High-Contrast Clock Pill — cleanly above top-14 cord) */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Replay ID Compact Icon (crisp #111111 / var(--ink) stroke) */}
          <button
            type="button"
            onClick={onReplayIntro}
            title={t.replayId}
            aria-label={t.replayIdAria}
            className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--btn-secondary-bg)] text-[var(--ink)] transition hover:border-[#E63946] hover:text-[#E63946] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
          </button>

          {/* Compact Bilingual Toggle EN | JA */}
          <div
            role="group"
            aria-label="Language switch"
            className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--btn-secondary-bg)] p-0.5"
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
                      ? code === 'ja'
                        ? 'bg-[#E63946] text-white'
                        : 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)]'
                      : 'text-[var(--mute)] hover:text-[var(--ink)]'
                  }`}
                >
                  {code.toUpperCase()}
                </button>
              );
            })}
          </div>

          {/* High-Contrast Local Time Pill */}
          <div className="hidden md:inline-flex items-center gap-2 rounded-[14px] border border-[var(--border)] bg-[var(--clock-bg)] px-3.5 py-1.5 font-mono-tech text-[11px] text-[var(--clock-ink)] shadow-xs whitespace-nowrap">
            <span style={{ color: 'var(--clock-label)' }}>{ext.localTime}</span>
            <span className="font-semibold">{clockText}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
