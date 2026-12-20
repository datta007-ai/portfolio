import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type Lenis from 'lenis';
import type { DisciplineDoorId, SelectedWorkItem, WindowId } from './data/portfolioData';
import { ensureJaTranslations, LanguageMode, translations } from './data/translations';
import { getValidatedLanguage, saveValidatedLanguage } from './lib/security';
import type { LaunchOriginOffset } from './lib/motionPrinciples';
import { publishLenisVelocity } from './lib/lenisBridge';
import { useAnyExternalScrollLock } from './lib/scrollLock';
import { IntroGate } from './components/intro/IntroGate';
import { Navbar } from './components/Navbar';
import { ScrollNameBackdrop } from './components/ScrollNameBackdrop';
import { BlueprintFieldCanvas } from './components/BlueprintFieldCanvas';
import { LiquidScrollTopButton } from './components/controls/LiquidScrollTopButton';
import { BlueprintInspector } from './components/devtools/BlueprintInspector';
import type { DoorNavigationCommand, ScrollTargetId } from './components/doors/DoorsShowcaseSection';

const HeroSection = lazy(() =>
  import('./components/HeroSection').then((m) => ({ default: m.HeroSection }))
);

const MotionShell = lazy(() =>
  import('./components/MotionShell').then((m) => ({ default: m.MotionShell }))
);
const PullCordSwitch = lazy(() =>
  import('./components/controls/PullCordSwitch').then((m) => ({ default: m.PullCordSwitch }))
);
const BlueprintRuler = lazy(() =>
  import('./components/PortfolioMotionPolish').then((m) => ({ default: m.BlueprintRuler }))
);
const ScrollProgressHairline = lazy(() =>
  import('./components/PortfolioMotionPolish').then((m) => ({ default: m.ScrollProgressHairline }))
);

const EditorialSections = lazy(() =>
  import('./components/sections/EditorialSections').then((m) => ({ default: m.EditorialSections }))
);
const FullscreenMenuOverlay = lazy(() =>
  import('./components/controls/FullscreenMenuOverlay').then((m) => ({
    default: m.FullscreenMenuOverlay,
  }))
);
const AbilityCardModal = lazy(() =>
  import('./components/modals/AbilityCardModal').then((m) => ({ default: m.AbilityCardModal }))
);
const CaseStudyModal = lazy(() =>
  import('./components/CaseStudyModal').then((m) => ({ default: m.CaseStudyModal }))
);
const AppWindowManager = lazy(() =>
  import('./components/AppWindowManager').then((m) => ({ default: m.AppWindowManager }))
);

function shouldSkipIntroOnLoad(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dismissed = sessionStorage.getItem('portfolio_intro_dismissed') === '1';
    const hasDoorDeepLink = /^#(web|app|uiux|graphic)$/.test(window.location.hash);
    return reduced || dismissed || hasDoorDeepLink;
  } catch {
    return false;
  }
}

export function App() {
  const [introOpen, setIntroOpen] = useState<boolean>(() => !shouldSkipIntroOnLoad());
  const [heroMounted, setHeroMounted] = useState<boolean>(() => shouldSkipIntroOnLoad());
  const [introDismissed, setIntroDismissed] = useState<boolean>(() => shouldSkipIntroOnLoad());
  const [flipState, setFlipState] = useState<unknown>(null);
  const [revealKey, setRevealKey] = useState<number>(0);

  const [lang, setLang] = useState<LanguageMode>('en');
  const [showBackToTop, setShowBackToTop] = useState<boolean>(false);
  const [activeCaseStudy, setActiveCaseStudy] = useState<SelectedWorkItem | null>(null);
  const [doorWorkspaceOpen, setDoorWorkspaceOpen] = useState<boolean>(false);
  const [activeDoorId, setActiveDoorId] = useState<DisciplineDoorId | null>(null);
  const [doorCommand, setDoorCommand] = useState<DoorNavigationCommand | null>(null);
  const [fullscreenMenuOpen, setFullscreenMenuOpen] = useState<boolean>(false);
  const [abilityCardOpen, setAbilityCardOpen] = useState<boolean>(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [isHireHovered, setIsHireHovered] = useState<boolean>(false);
  const [isContactSubmitting, setIsContactSubmitting] = useState<boolean>(false);
  const [navOverDark, setNavOverDark] = useState<boolean>(false);
  const reactionActive = isHireHovered || isContactSubmitting;

  const [openApps, setOpenApps] = useState<WindowId[]>([]);
  const [minimizedApps, setMinimizedApps] = useState<WindowId[]>([]);
  const [windowOrder, setWindowOrder] = useState<WindowId[]>([]);
  const [focusedApp, setFocusedApp] = useState<WindowId | null>(null);
  const [originMap, setOriginMap] = useState<Partial<Record<WindowId, LaunchOriginOffset>>>({});

  const lenisRef = useRef<Lenis | null>(null);
  const scrollTriggerRefreshRef = useRef<(() => void) | null>(null);
  const savedHomeScrollYRef = useRef<number | null>(null);
  const prevDoorWorkspaceOpenRef = useRef<boolean>(false);
  const [studioHostEl, setStudioHostEl] = useState<HTMLElement | null>(null);
  const externalScrollLocked = useAnyExternalScrollLock();

  useEffect(() => {
    if (getValidatedLanguage() === 'ja') {
      document.documentElement.lang = 'ja';
      void ensureJaTranslations().then(() => setLang('ja'));
    }
  }, []);

  const handleSetLang = useCallback((next: LanguageMode) => {
    saveValidatedLanguage(next);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = next;
    }
    if (next === 'ja') {
      void ensureJaTranslations().then(() => setLang('ja'));
      return;
    }
    setLang(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;

    // Load heavy CJK Noto Sans JP font stylesheet strictly on demand when JA mode is activated
    if (lang === 'ja' && typeof document !== 'undefined') {
      const jpFontId = 'studio-jp-fonts';
      if (!document.getElementById(jpFontId)) {
        const link = document.createElement('link');
        link.id = jpFontId;
        link.rel = 'stylesheet';
        link.href =
          'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&display=swap';
        document.head.appendChild(link);
      }
    }
  }, [lang]);

  // Single source of truth: sync `theme` ("light" | "dark") to `<html data-theme>` and refresh ScrollTrigger cleanly
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    const raf = window.requestAnimationFrame(() => {
      scrollTriggerRefreshRef.current?.();
    });
    return () => {
      window.cancelAnimationFrame(raf);
    };
  }, [theme]);

  // Dynamically load & sync Lenis + ScrollTrigger only after IntroGate closes (zero blocking boot cost)
  useEffect(() => {
    if (!introDismissed) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let cancelled = false;
    let cleanup: (() => void) | null = null;
    const raf = window.requestAnimationFrame(() => {
      void Promise.all([import('lenis'), import('gsap'), import('gsap/ScrollTrigger')]).then(
        ([{ default: LenisCtor }, { default: gsapMod }, { ScrollTrigger: ScrollTriggerMod }]) => {
          if (cancelled) return;
          gsapMod.registerPlugin(ScrollTriggerMod);
          const lenis = new LenisCtor({
            duration: 1.15,
            smoothWheel: true,
            allowNestedScroll: true,
            prevent: (node) => Boolean(node?.closest?.('[data-lenis-prevent]')),
          });
          lenisRef.current = lenis;
          scrollTriggerRefreshRef.current = () => ScrollTriggerMod.refresh();

          lenis.on('scroll', (instance: { velocity: number }) => {
            ScrollTriggerMod.update();
            publishLenisVelocity(instance.velocity);
          });
          const tick = (time: number) => {
            lenis.raf(time * 1000);
          };
          gsapMod.ticker.add(tick);
          gsapMod.ticker.lagSmoothing(0);

          cleanup = () => {
            publishLenisVelocity(0);
            gsapMod.ticker.remove(tick);
            lenis.destroy();
            lenisRef.current = null;
            scrollTriggerRefreshRef.current = null;
          };
        }
      );
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      cleanup?.();
    };
  }, [introDismissed]);

  // Show subtle circular Back-to-top button once scrolled down (rAF-throttled)
  useEffect(() => {
    let raf = 0;
    const syncBackTop = () => {
      raf = 0;
      const vh = window.innerHeight || 800;
      const next = window.scrollY > vh * 0.45;
      setShowBackToTop((prev) => (prev === next ? prev : next));
    };
    const scheduleSync = () => {
      if (raf !== 0) return;
      raf = window.requestAnimationFrame(syncBackTop);
    };
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });
    return () => {
      if (raf !== 0) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
    };
  }, [doorWorkspaceOpen]);

  const handleDismissIntro = useCallback((capturedFlip?: unknown) => {
    if (capturedFlip) {
      setFlipState(capturedFlip);
    }
    setHeroMounted(true);
    setIntroOpen(false);
    setIntroDismissed(true);
    setRevealKey((k) => k + 1);
  }, []);

  const handleConsumeFlipState = useCallback(() => {
    setFlipState(null);
  }, []);

  const executeDirectScroll = useCallback((id: ScrollTargetId) => {
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    lenisRef.current?.start();

    window.requestAnimationFrame(() => {
      lenisRef.current?.resize();
      if (id === 'top') {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { force: true, duration: 0.72 });
        } else {
          window.scrollTo({
            top: 0,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
              ? 'auto'
              : 'smooth',
          });
        }
        return;
      }

      const target = document.getElementById(id);
      if (!target) return;
      const topPos = Math.max(
        0,
        target.getBoundingClientRect().top + window.scrollY - (id === 'doors' ? 12 : 72)
      );
      if (lenisRef.current) {
        lenisRef.current.scrollTo(topPos, { force: true, duration: 0.75 });
      } else {
        window.scrollTo({
          top: topPos,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'auto'
            : 'smooth',
        });
      }
    });
  }, []);

  const handleRequestFocusDoors = useCallback(() => {
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    lenisRef.current?.start();
    lenisRef.current?.resize();
    const target = document.getElementById('doors');
    if (!target) return;
    const topPos = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 24);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(topPos, { force: true, duration: 0.34 });
    } else {
      window.scrollTo({
        top: topPos,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
      });
    }
  }, []);

  const handleScrollToSection = useCallback(
    (id: ScrollTargetId) => {
      if (doorWorkspaceOpen) {
        // Exit current room cleanly back to hallway first, then scroll to destination
        setDoorCommand((prev) => ({ type: 'exit_to', target: id, seq: (prev?.seq ?? 0) + 1 }));
      } else {
        executeDirectScroll(id);
      }
    },
    [doorWorkspaceOpen, executeDirectScroll]
  );

  const handleOpenDoorDirect = useCallback((doorId: DisciplineDoorId) => {
    setDoorCommand((prev) => ({ type: 'open', doorId, seq: (prev?.seq ?? 0) + 1 }));
  }, []);

  const handleDoorWorkspaceOpenChange = useCallback(
    (isOpen: boolean, capturedHomeScrollY?: number) => {
      if (isOpen && typeof capturedHomeScrollY === 'number' && capturedHomeScrollY > 0) {
        savedHomeScrollYRef.current = capturedHomeScrollY;
      }
      setDoorWorkspaceOpen(isOpen);
    },
    []
  );

  // Sync root window scroll synchronously when swapping between Home hallway and window-scrolled Door Studio
  useLayoutEffect(() => {
    const wasOpen = prevDoorWorkspaceOpenRef.current;
    prevDoorWorkspaceOpenRef.current = doorWorkspaceOpen;

    if (!wasOpen && doorWorkspaceOpen) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      lenisRef.current?.scrollTo(0, { immediate: true, force: true });
      lenisRef.current?.resize();
      return;
    }

    if (wasOpen && !doorWorkspaceOpen) {
      const doorsEl = document.getElementById('doors');
      const fallbackDoorsY = doorsEl
        ? Math.max(0, doorsEl.getBoundingClientRect().top + window.scrollY - 24)
        : 0;
      const restoreY =
        savedHomeScrollYRef.current !== null && savedHomeScrollYRef.current > 0
          ? savedHomeScrollYRef.current
          : fallbackDoorsY;
      window.scrollTo({ top: restoreY, behavior: 'auto' });
      lenisRef.current?.scrollTo(restoreY, { immediate: true, force: true });
      lenisRef.current?.resize();
      scrollTriggerRefreshRef.current?.();
    }
  }, [doorWorkspaceOpen]);

  // Lock background scroll (html + body) & Lenis smooth wheel ONLY while a modal or transition veil is open
  const anyModalOrTransitionLock =
    fullscreenMenuOpen ||
    abilityCardOpen ||
    Boolean(activeCaseStudy) ||
    externalScrollLocked;

  useEffect(() => {
    if (anyModalOrTransitionLock) {
      lenisRef.current?.stop();
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      lenisRef.current?.start();
      window.requestAnimationFrame(() => lenisRef.current?.resize());
    }
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [anyModalOrTransitionLock]);

  const focusApp = useCallback((id: WindowId) => {
    setFocusedApp(id);
    setWindowOrder((prev) => [...prev.filter((item) => item !== id), id]);
  }, []);

  const handleOpenWindow = useCallback(
    (id: WindowId, origin?: LaunchOriginOffset) => {
      if (origin) {
        setOriginMap((prev) => ({ ...prev, [id]: origin }));
      }
      setOpenApps((prev) => (prev.includes(id) ? prev : [...prev, id]));
      setMinimizedApps((prev) => prev.filter((item) => item !== id));
      focusApp(id);
    },
    [focusApp]
  );

  const handleCloseApp = useCallback(
    (id: WindowId) => {
      setOpenApps((prev) => prev.filter((item) => item !== id));
      setMinimizedApps((prev) => prev.filter((item) => item !== id));
      setWindowOrder((prev) => {
        const next = prev.filter((item) => item !== id);
        setFocusedApp((current) => {
          if (current !== id) return current;
          const visibleNext = next.filter((item) => !minimizedApps.includes(item));
          return visibleNext[visibleNext.length - 1] ?? null;
        });
        return next;
      });
    },
    [minimizedApps]
  );

  const handleMinimizeApp = useCallback(
    (id: WindowId) => {
      setMinimizedApps((prev) => (prev.includes(id) ? prev : [...prev, id]));
      setFocusedApp((current) => {
        if (current !== id) return current;
        const visibleRemaining = windowOrder.filter(
          (item) => item !== id && openApps.includes(item) && !minimizedApps.includes(item)
        );
        return visibleRemaining[visibleRemaining.length - 1] ?? null;
      });
    },
    [windowOrder, openApps, minimizedApps]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        introOpen ||
        activeCaseStudy ||
        doorWorkspaceOpen ||
        anyModalOrTransitionLock ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.shiftKey
      )
        return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      if (key === 'p') {
        e.preventDefault();
        handleOpenWindow('projects');
      } else if (key === 'l') {
        e.preventDefault();
        handleOpenWindow('linkedin');
      } else if (key === 'g') {
        e.preventDefault();
        handleOpenWindow('github');
      } else if (key === 'r') {
        e.preventDefault();
        handleOpenWindow('resume');
      } else if (key === 'a') {
        e.preventDefault();
        handleOpenWindow('about_txt');
      } else if (key === 'c') {
        e.preventDefault();
        handleOpenWindow('contact');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [introOpen, activeCaseStudy, doorWorkspaceOpen, anyModalOrTransitionLock, handleOpenWindow]);

  const isUnknownRoute =
    typeof window !== 'undefined' &&
    window.location.pathname !== '/' &&
    window.location.pathname !== '/index.html';

  if (isUnknownRoute) {
    return (
      <main className="flex min-h-[100dvh] w-full flex-col items-center justify-center bg-[#F6F7F4] px-6 text-center text-[#0D0D0D]">
        <p className="font-mono-tech text-[12px] font-medium uppercase tracking-[0.2em] text-[#6E6E6A]">
          404 // OFF THE GRID
        </p>
        <h1 className="mt-3 font-display text-[clamp(2.2rem,5vw,3.8rem)] font-bold tracking-[-0.035em] leading-[1.02]">
          Page not found.
        </h1>
        <p className="mt-3 max-w-md text-[15px] leading-[1.6] text-[#6E6E6A]">
          The route you opened doesn&apos;t exist on this studio canvas.
        </p>
        <a
          href="/"
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#0D0D0D] px-6 py-3 font-mono-tech text-[12px] font-medium text-[#F6F7F4] transition hover:opacity-90"
        >
          Return to 01 / HERO →
        </a>
      </main>
    );
  }

  return (
    <div
      className={`studio-canvas relative min-h-screen w-full overflow-x-clip bg-[var(--bg)] text-[var(--ink)] selection:bg-[var(--ink)] selection:text-[#FFFFFF] ${
        lang === 'ja' ? 'font-jp' : ''
      }`}
    >
      <Suspense fallback={null}>
        <ScrollProgressHairline />
      </Suspense>
      <IntroGate
        isOpen={introOpen}
        lang={lang}
        onStartExit={() => setHeroMounted(true)}
        onDismiss={handleDismissIntro}
      />

      {/* Low-Opacity Dual-Track Scrolling Name & Role Background + Cursor-Reactive Blueprint Field */}
      <BlueprintFieldCanvas
        paused={doorWorkspaceOpen || !introDismissed || anyModalOrTransitionLock}
        isDark={theme === 'dark'}
      />
      <ScrollNameBackdrop paused={doorWorkspaceOpen || !introDismissed} />

      {/* Hanging Wooden Pull-Cord Switch & Scroll-Linked Blueprint Ruler (Hide cleanly inside doors & modals) */}
      {introDismissed && !doorWorkspaceOpen && !anyModalOrTransitionLock && (
        <Suspense fallback={null}>
          <MotionShell>
            <PullCordSwitch
              isDark={theme === 'dark'}
              overDark={navOverDark}
              ariaLabel={translations[lang].headerExt.pullCordAria}
              onToggle={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            />
            <BlueprintRuler />
          </MotionShell>
        </Suspense>
      )}

      <Navbar
        lang={lang}
        theme={theme}
        introDismissed={introDismissed}
        flipState={flipState}
        activeDoorId={activeDoorId}
        inDoorStudio={doorWorkspaceOpen}
        reactionActive={reactionActive}
        onConsumeFlipState={handleConsumeFlipState}
        onSetLang={handleSetLang}
        onOpenFullscreenMenu={() => setFullscreenMenuOpen(true)}
        onOpenDoorDirect={handleOpenDoorDirect}
        onScrollToSection={handleScrollToSection}
        onOverDarkChange={setNavOverDark}
      />

      <main ref={setStudioHostEl} className="relative z-10 w-full">
        <div className={doorWorkspaceOpen ? 'hidden' : 'block'}>
          {heroMounted ? (
            <Suspense fallback={<div className="min-h-[100dvh] w-full bg-[var(--bg)]" />}>
              <HeroSection
                lang={lang}
                theme={theme}
                introDismissed={introDismissed}
                revealKey={revealKey}
                paused={doorWorkspaceOpen || anyModalOrTransitionLock || introOpen}
                reactionActive={reactionActive}
                onHireHoverChange={setIsHireHovered}
                onOpenAbilityCard={() => setAbilityCardOpen(true)}
                onNavigateSection={(sec) => handleScrollToSection(sec)}
              />
            </Suspense>
          ) : (
            <div className="min-h-[100dvh] w-full bg-[var(--bg)]" aria-hidden="true" />
          )}

          {introDismissed && (
            <Suspense fallback={null}>
              <MotionShell>
                <EditorialSections
                  lang={lang}
                  theme={theme}
                  doorCommand={doorCommand}
                  isDoorStudioOpen={doorWorkspaceOpen}
                  studioHostEl={studioHostEl}
                  onActiveDoorChange={setActiveDoorId}
                  onDoorWorkspaceOpenChange={handleDoorWorkspaceOpenChange}
                  onRequestFocusDoors={handleRequestFocusDoors}
                  onExitNavigationComplete={executeDirectScroll}
                  onOpenDoorDirect={handleOpenDoorDirect}
                  onNavigateSection={(sec) => handleScrollToSection(sec)}
                  onSelectCaseStudy={setActiveCaseStudy}
                  onOpenWindow={handleOpenWindow}
                  onContactSubmittingChange={setIsContactSubmitting}
                />
              </MotionShell>
            </Suspense>
          )}
        </div>
      </main>

      {/* Floating Bottom-Right WebGL Liquid-Metal Scroll-to-Top Arrow */}
      {showBackToTop && !anyModalOrTransitionLock && introDismissed && (
        <LiquidScrollTopButton
          onClick={() => executeDirectScroll('top')}
          ariaLabel="Scroll to top"
          title={translations[lang].headerExt.backToTop}
        />
      )}

      {/* Zero-idle-cost Shift+D Blueprint Inspector HUD */}
      <BlueprintInspector />

      <Suspense fallback={null}>
        <MotionShell>
          {fullscreenMenuOpen && (
            <FullscreenMenuOverlay
              isOpen={fullscreenMenuOpen}
              lang={lang}
              onClose={() => setFullscreenMenuOpen(false)}
              onNavigateSection={(target) => handleScrollToSection(target)}
              onOpenDoorDirect={handleOpenDoorDirect}
            />
          )}

          {abilityCardOpen && (
            <AbilityCardModal
              isOpen={abilityCardOpen}
              lang={lang}
              onClose={() => setAbilityCardOpen(false)}
            />
          )}

          {activeCaseStudy && (
            <CaseStudyModal
              item={activeCaseStudy}
              lang={lang}
              onClose={() => setActiveCaseStudy(null)}
            />
          )}

          {openApps.length > 0 && (
            <AppWindowManager
              lang={lang}
              openApps={openApps}
              minimizedApps={minimizedApps}
              focusedApp={focusedApp}
              windowOrder={windowOrder}
              originMap={originMap}
              onFocusApp={focusApp}
              onCloseApp={handleCloseApp}
              onMinimizeApp={handleMinimizeApp}
            />
          )}
        </MotionShell>
      </Suspense>
    </div>
  );
}

export default App;
