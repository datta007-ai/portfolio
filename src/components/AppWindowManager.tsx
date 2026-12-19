import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useDragControls, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Maximize2, Minimize2, Minus, X } from 'lucide-react';
import { WindowId } from '../data/portfolioData';
import { isAllowlistedHttpsUrl } from '../data/links';
import { translations, LanguageMode } from '../data/translations';
import {
  buildArcWindowVariants,
  FOLLOW_THROUGH_DELAY_SEC,
  LaunchOriginOffset,
  SLOW_IN_OUT_EASE,
  SNAPPY_TRANSITION,
} from '../lib/motionPrinciples';
import { getWindowLiveUrl, renderWindowIcon } from './dockAppsMeta';
import { useScrollLock } from '../lib/scrollLock';
import { ProjectsApp } from './apps/ProjectsApp';
import { FigmaLabApp } from './apps/FigmaLabApp';
import { GitHubApp, LinkedInApp } from './apps/SocialDevApps';
import { ResumeApp } from './apps/ResumeApp';
import { AboutMeWindow, ContactWindow, NihongoWindow } from './apps/DesktopAppModals';

interface AppWindowManagerProps {
  lang: LanguageMode;
  openApps: WindowId[];
  minimizedApps: WindowId[];
  focusedApp: WindowId | null;
  windowOrder: WindowId[];
  originMap: Partial<Record<WindowId, LaunchOriginOffset>>;
  onFocusApp: (id: WindowId) => void;
  onCloseApp: (id: WindowId) => void;
  onMinimizeApp: (id: WindowId) => void;
  onReplayIntro: () => void;
}

interface SingleWindowProps {
  windowId: WindowId;
  lang: LanguageMode;
  zIndex: number;
  cascadeIndex: number;
  isMaximized: boolean;
  isMobile: boolean;
  launchOrigin?: LaunchOriginOffset;
  onToggleMaximize: () => void;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onReplayIntro: () => void;
  reducedMotion: boolean;
}

const SingleAppWindow: React.FC<SingleWindowProps> = ({
  windowId,
  lang,
  zIndex,
  cascadeIndex,
  isMaximized,
  isMobile,
  launchOrigin,
  onToggleMaximize,
  onFocus,
  onClose,
  onMinimize,
  onReplayIntro,
  reducedMotion,
}) => {
  const dragControls = useDragControls();
  const dockText = translations[lang].dock;
  const appMeta = dockText.apps[windowId];
  const liveUrl = getWindowLiveUrl(windowId);

  const renderWindowBody = () => {
    switch (windowId) {
      case 'projects':
        return <ProjectsApp lang={lang} />;
      case 'figma':
        return <FigmaLabApp lang={lang} isWindowVisible={true} />;
      case 'linkedin':
        return <LinkedInApp lang={lang} />;
      case 'github':
        return <GitHubApp lang={lang} />;
      case 'resume':
        return <ResumeApp lang={lang} onReplayIntro={onReplayIntro} />;
      case 'about_txt':
        return <AboutMeWindow lang={lang} />;
      case 'contact':
        return <ContactWindow lang={lang} />;
      case 'nihongo':
        return <NihongoWindow lang={lang} />;
    }
  };

  if (isMobile) {
    return (
      <motion.div
        role="dialog"
        aria-label={appMeta.title}
        initial={reducedMotion ? { opacity: 1 } : { y: '100%' }}
        animate={{ y: 0 }}
        exit={reducedMotion ? { opacity: 0 } : { y: '100%' }}
        transition={{ duration: 0.34, ease: SLOW_IN_OUT_EASE }}
        style={{ zIndex: Math.max(46, Math.min(54, zIndex)) }}
        className="no-print fixed inset-x-0 bottom-0 h-[88dvh] flex flex-col overflow-hidden rounded-t-[20px] border-t border-[var(--border)] bg-[var(--surface-card)] text-[var(--ink)] shadow-[0_-16px_44px_rgba(17,17,17,0.14)]"
      >
        <div className="border-b border-[var(--border)] bg-[var(--surface-subtle)]/95 backdrop-blur-md px-4 pt-2.5 pb-3">
          <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-[var(--border)]" />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[#E63946] shrink-0">{renderWindowIcon(windowId, 'h-4 w-4')}</span>
              <span className="font-mono-tech text-xs font-medium text-[var(--ink)] truncate">
                {appMeta.title}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {liveUrl && isAllowlistedHttpsUrl(liveUrl) && (
                <a
                  href={liveUrl}
                  rel="noopener noreferrer"
                  role="button"
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--btn-secondary-bg)] px-2.5 py-1 font-mono-tech text-[10px] font-medium text-[var(--btn-secondary-ink)]"
                >
                  {dockText.liveShort} <ArrowUpRight className="h-3 w-3" />
                </a>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label={dockText.closeWindow}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--btn-secondary-bg)] text-[var(--btn-secondary-ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div
          data-lenis-prevent=""
          className="window-scroll flex-1 overflow-y-auto overscroll-contain bg-[var(--surface-card)] p-4"
        >
          {renderWindowBody()}
        </div>
      </motion.div>
    );
  }

  const restOffset = isMaximized
    ? { x: 0, y: 0 }
    : {
        x: (cascadeIndex % 4) * 18 - (cascadeIndex % 4 > 0 ? 12 : 0),
        y: (cascadeIndex % 4) * 14 - (cascadeIndex % 4 > 0 ? 10 : 0),
      };
  const arcVariants = buildArcWindowVariants(
    isMaximized ? null : launchOrigin,
    reducedMotion,
    restOffset.x,
    restOffset.y
  );

  return (
    <div
      style={{ zIndex }}
      className={`no-print pointer-events-none fixed inset-0 flex ${
        isMaximized ? 'items-stretch justify-stretch pt-[82px] pb-[86px] px-6' : 'items-center justify-center p-6'
      }`}
    >
      <motion.div
        role="dialog"
        aria-label={appMeta.title}
        drag={!isMaximized && !reducedMotion}
        dragListener={false}
        dragControls={dragControls}
        dragMomentum={false}
        dragElastic={0.04}
        onPointerDown={onFocus}
        variants={arcVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        style={
          isMaximized
            ? { width: '100%', height: '100%' }
            : {
                width: 'min(920px, calc(100vw - 48px))',
                maxHeight: 'calc(100dvh - 172px)',
              }
        }
        className="pointer-events-auto relative flex flex-col overflow-hidden rounded-[14px] border border-[var(--border)] bg-[var(--surface-card)] text-[var(--ink)] shadow-[0_28px_72px_-16px_rgba(17,17,17,0.20)]"
      >
        <div
          onPointerDown={(e) => {
            onFocus();
            if (!isMaximized && !reducedMotion) {
              dragControls.start(e);
            }
          }}
          className={`flex items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface-subtle)]/95 backdrop-blur-md px-4 py-2.5 select-none ${
            isMaximized ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
          }`}
        >
          <div className="flex items-center gap-2 shrink-0" onPointerDown={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={onClose}
              aria-label={dockText.closeWindow}
              className="group flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#FF5F57] border border-black/15 text-black/0 hover:text-black/75 transition-colors duration-150 cursor-pointer"
            >
              <X className="h-2.5 w-2.5" />
            </button>
            <button
              type="button"
              onClick={onMinimize}
              aria-label={dockText.minimizeWindow}
              className="group flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#FEBC2E] border border-black/15 text-black/0 hover:text-black/75 transition-colors duration-150 cursor-pointer"
            >
              <Minus className="h-2.5 w-2.5" />
            </button>
            <button
              type="button"
              onClick={onToggleMaximize}
              aria-label={dockText.maximizeWindow}
              className="group flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#28C840] border border-black/15 text-black/0 hover:text-black/75 transition-colors duration-150 cursor-pointer"
            >
              {isMaximized ? <Minimize2 className="h-2 w-2" /> : <Maximize2 className="h-2 w-2" />}
            </button>
          </div>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={
              reducedMotion ? { duration: 0 } : { ...SNAPPY_TRANSITION, delay: FOLLOW_THROUGH_DELAY_SEC }
            }
            className="flex items-center gap-2 min-w-0"
          >
            <span className="text-[#E63946] shrink-0">{renderWindowIcon(windowId, 'h-3.5 w-3.5')}</span>
            <span className="font-mono-tech text-[11px] font-medium tracking-wide text-[var(--ink)] truncate">
              {appMeta.title}
            </span>
          </motion.div>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, x: 6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={
              reducedMotion ? { duration: 0 } : { ...SNAPPY_TRANSITION, delay: FOLLOW_THROUGH_DELAY_SEC }
            }
            className="flex items-center gap-2 shrink-0"
            onPointerDown={(e) => e.stopPropagation()}
          >
            {liveUrl && isAllowlistedHttpsUrl(liveUrl) && (
              <a
                href={liveUrl}
                rel="noopener noreferrer"
                role="button"
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--btn-secondary-bg)] px-3 py-1 font-mono-tech text-[10px] font-medium text-[var(--btn-secondary-ink)] hover:border-[#E63946] hover:text-[#E63946]"
              >
                <span>{dockText.openLiveSameTab}</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
            )}
            <span className="rounded-[2px] border border-[var(--border)] bg-[var(--surface-card)] px-1.5 py-0.5 font-mono-tech text-[9px] text-[var(--mute)]">
              {dockText.escHint}
            </span>
          </motion.div>
        </div>

        <div
          data-lenis-prevent=""
          className="window-scroll flex-1 overflow-y-auto overscroll-contain bg-[var(--surface-card)] p-5 sm:p-6"
        >
          {renderWindowBody()}
        </div>
      </motion.div>
    </div>
  );
};

export const AppWindowManager: React.FC<AppWindowManagerProps> = ({
  lang,
  openApps,
  minimizedApps,
  focusedApp,
  windowOrder,
  originMap,
  onFocusApp,
  onCloseApp,
  onMinimizeApp,
  onReplayIntro,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [maximizedMap, setMaximizedMap] = useState<Partial<Record<WindowId, boolean>>>({});
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && focusedApp && openApps.includes(focusedApp)) {
        e.preventDefault();
        onCloseApp(focusedApp);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusedApp, openApps, onCloseApp]);

  const visibleApps = openApps.filter((id) => !minimizedApps.includes(id));

  useScrollLock('mobile-app-sheet', isMobile && visibleApps.length > 0);

  return (
    <AnimatePresence>
      {visibleApps.map((id, idx) => {
        const orderPos = windowOrder.indexOf(id);
        const zIndex = 46 + (orderPos >= 0 ? orderPos : idx);
        return (
          <SingleAppWindow
            key={id}
            windowId={id}
            lang={lang}
            zIndex={zIndex}
            cascadeIndex={idx}
            isMaximized={Boolean(maximizedMap[id])}
            isMobile={isMobile}
            launchOrigin={originMap[id]}
            onToggleMaximize={() =>
              setMaximizedMap((prev) => ({ ...prev, [id]: !prev[id] }))
            }
            onFocus={() => onFocusApp(id)}
            onClose={() => onCloseApp(id)}
            onMinimize={() => onMinimizeApp(id)}
            onReplayIntro={onReplayIntro}
            reducedMotion={prefersReducedMotion}
          />
        );
      })}
    </AnimatePresence>
  );
};
