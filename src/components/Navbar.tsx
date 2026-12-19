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
      className={`no-print fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        inDoorStudio
          ? 'bg-[#FBFAF8]/94 backdrop-blur-sm shadow-[0_1px_0_rgba(26,24,24,0.08)] py-3.5'
          : stuck
          ? 'bg-[#E8E4E0]/92 backdrop-blur-sm shadow-[0_1px_0_rgba(26,24,24,0.08)] py-3.5'
          : 'bg-transparent py-5 sm:py-6'
      }`}
    >
      <div className="mx-auto flex max-w-[88rem] items-center justify-between gap-4 px-5 sm:px-8 xl:px-14">
        {/* Left Navigation Area (clean text nav without DA circular icon) */}
        <div className="flex items-center gap-3.5 shrink-0">
          {/* Compact Bordered MENU Button below 1240px */}
          <button
            type="button"
            onClick={onOpenFullscreenMenu}
            aria-label={t.menuOpen}
            className="min-[1240px]:hidden inline-flex items-center gap-2 rounded-[14px] border border-[#1A1818]/20 bg-[#F2EEEB]/90 px-3.5 py-2 font-mono-tech text-[11px] font-medium uppercase tracking-[0.12em] text-[#1A1818] transition hover:border-[#1A1818] cursor-pointer"
          >
            <Menu className="h-3.5 w-3.5" />
            <span>{ext.menuBtn}</span>
          </button>

          {/* Clean Flat Horizontal Links on >= 1240px Desktop */}
          <nav
            aria-label="Primary Navigation"
            className="hidden min-[1240px]:flex items-center gap-5 text-[14px] font-normal text-[#1A1818]/85 whitespace-nowrap"
          >
            <button
              type="button"
              onClick={() => onScrollToSection('top')}
              className="transition hover:text-[#1A1818] cursor-pointer"
            >
              {ext.navHome}
            </button>
            <button
              type="button"
              onClick={() => onOpenDoorDirect('web')}
              className={`transition hover:text-[#1A1818] cursor-pointer ${
                activeDoorId === 'web'
                  ? 'underline underline-offset-4 decoration-2 decoration-[#E63946] text-[#1A1818]'
                  : ''
              }`}
            >
              {ext.navWeb}
            </button>
            <button
              type="button"
              onClick={() => onOpenDoorDirect('app')}
              className={`transition hover:text-[#1A1818] cursor-pointer ${
                activeDoorId === 'app'
                  ? 'underline underline-offset-4 decoration-2 decoration-[#E63946] text-[#1A1818]'
                  : ''
              }`}
            >
              {ext.navApp}
            </button>
            <button
              type="button"
              onClick={() => onOpenDoorDirect('uiux')}
              className={`transition hover:text-[#1A1818] cursor-pointer ${
                activeDoorId === 'uiux'
                  ? 'underline underline-offset-4 decoration-2 decoration-[#E63946] text-[#1A1818]'
                  : ''
              }`}
            >
              {ext.navUiUx}
            </button>
            <button
              type="button"
              onClick={() => onOpenDoorDirect('graphic')}
              className={`transition hover:text-[#1A1818] cursor-pointer ${
                activeDoorId === 'graphic'
                  ? 'underline underline-offset-4 decoration-2 decoration-[#E63946] text-[#1A1818]'
                  : ''
              }`}
            >
              {ext.navGraphic}
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection('experience')}
              className="transition hover:text-[#1A1818] cursor-pointer"
            >
              {ext.navStory}
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection('contact')}
              className="transition hover:text-[#1A1818] cursor-pointer"
            >
              {ext.navContact}
            </button>
          </nav>
        </div>

        {/* Right Utility Cluster (EN|JA, Replay ID, Live Local Time Chip — offset cleanly from right PullCord) */}
        <div className="flex items-center gap-2 mr-7 sm:mr-9 shrink-0">
          {/* Replay ID Compact Icon */}
          <button
            type="button"
            onClick={onReplayIntro}
            title={t.replayId}
            aria-label={t.replayIdAria}
            className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#1A1818]/18 bg-[#F2EEEB]/90 text-[#1A1818]/75 transition hover:border-[#E63946] hover:text-[#E63946] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          {/* Compact Bilingual Toggle EN | JA */}
          <div
            role="group"
            aria-label="Language switch"
            className="inline-flex items-center rounded-full border border-[#1A1818]/18 bg-[#F2EEEB]/92 p-0.5"
          >
            {(['en', 'ja'] as const).map((code) => {
              const active = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onSetLang(code)}
                  aria-pressed={active}
                  className={`flex h-6 min-w-[30px] items-center justify-center rounded-full px-2 font-mono-tech text-[10px] font-medium uppercase tracking-wider transition cursor-pointer ${
                    active
                      ? code === 'ja'
                        ? 'bg-[#E63946] text-[#FFFFFF]'
                        : 'bg-[#1A1818] text-[#E8E4E0]'
                      : 'text-[#857878] hover:text-[#1A1818]'
                  }`}
                >
                  {code.toUpperCase()}
                </button>
              );
            })}
          </div>

          {/* Exact Frosted Reference Local Time Pill */}
          <div className="hidden md:inline-flex items-center gap-2 rounded-[14px] border border-[#C4B0B0]/45 bg-[#F2EEEB]/90 px-3.5 py-1.5 font-mono-tech text-[11px] text-[#857878] whitespace-nowrap">
            <span>{ext.localTime}</span>
            <span className="font-semibold text-[#1A1818]">{clockText}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
