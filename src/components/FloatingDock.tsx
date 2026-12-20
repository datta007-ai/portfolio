import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AppId, WindowId } from '../data/portfolioData';
import { translations, LanguageMode } from '../data/translations';
import { DOCK_APP_ORDER, renderWindowIcon } from './dockAppsMeta';
import {
  FOLLOW_THROUGH_DELAY_SEC,
  LaunchOriginOffset,
  SLOW_IN_OUT_EASE,
  SNAPPY_TRANSITION,
  SQUASH_STRETCH_PRESS,
  SQUASH_STRETCH_SPRING,
} from '../lib/motionPrinciples';

interface FloatingDockProps {
  lang: LanguageMode;
  introDismissed: boolean;
  dockVisible: boolean;
  openApps: WindowId[];
  minimizedApps: WindowId[];
  focusedApp: WindowId | null;
  onSelectApp: (id: AppId, origin?: LaunchOriginOffset) => void;
}

export const FloatingDock: React.FC<FloatingDockProps> = ({
  lang,
  introDismissed,
  dockVisible,
  openApps,
  minimizedApps,
  focusedApp,
  onSelectApp,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const t = translations[lang].dock;
  const [hoveredId, setHoveredId] = useState<AppId | null>(null);

  const handleTrigger = (e: React.MouseEvent<HTMLButtonElement>, id: AppId) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const origin: LaunchOriginOffset = {
      x: rect.left + rect.width * 0.5 - window.innerWidth * 0.5,
      y: rect.top + rect.height * 0.5 - window.innerHeight * 0.5,
    };
    onSelectApp(id, origin);
  };

  const visible = dockVisible && (introDismissed || prefersReducedMotion);

  return (
    <nav
      aria-label={t.ariaLabel}
      aria-hidden={!visible}
      className={`no-print fixed bottom-5 left-1/2 -translate-x-1/2 z-40 transition-all duration-300 ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-6 pointer-events-none'
      }`}
    >
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { y: 36, opacity: 0 }}
        animate={visible ? { y: 0, opacity: 1 } : { y: 20, opacity: 0 }}
        transition={{ duration: 0.45, ease: SLOW_IN_OUT_EASE }}
        className="flex h-14 items-center gap-1.5 sm:gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-card)]/90 px-2.5 sm:px-3 backdrop-blur-xl shadow-[0_14px_38px_-14px_rgba(17,17,17,0.18)]"
      >
        {DOCK_APP_ORDER.map((id) => {
          const isOpen = openApps.includes(id);
          const isFocused = focusedApp === id && !minimizedApps.includes(id);
          const isHovered = hoveredId === id;
          const label = t.apps[id].label;

          return (
            <div key={id} className="relative flex flex-col items-center">
              <AnimatePresence>
                {isHovered && (
                  <motion.div
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 4, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 2, scale: 0.96 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { ...SNAPPY_TRANSITION, delay: FOLLOW_THROUGH_DELAY_SEC }
                    }
                    className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[2px] border border-[var(--border)] bg-[var(--btn-primary-bg)] px-2.5 py-1 font-mono-tech text-[10px] font-medium text-[var(--btn-primary-ink)] shadow-sm"
                  >
                    {label}
                  </motion.div>
                )}
              </AnimatePresence>

              {isHovered && !prefersReducedMotion && (
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.85, opacity: 0.45 }}
                  animate={{ scale: 1.35, opacity: 0 }}
                  transition={{ duration: 0.55, ease: SLOW_IN_OUT_EASE }}
                  className="pointer-events-none absolute inset-0 rounded-full border border-[var(--ink)]"
                />
              )}

              <motion.button
                type="button"
                data-no-tactile=""
                onClick={(e) => handleTrigger(e, id)}
                onMouseEnter={() => setHoveredId(id)}
                onMouseLeave={() => setHoveredId(null)}
                whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.04 }}
                whileTap={prefersReducedMotion ? undefined : SQUASH_STRETCH_PRESS}
                transition={SQUASH_STRETCH_SPRING}
                aria-label={label}
                aria-pressed={isFocused}
                tabIndex={visible ? 0 : -1}
                className={`relative z-10 flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border cursor-pointer transition-colors ${
                  isFocused
                    ? 'border-[var(--btn-primary-bg)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] shadow-sm'
                    : isOpen
                    ? 'border-[var(--ink)]/40 bg-[var(--surface-subtle)] text-[var(--ink)]'
                    : 'border-transparent bg-transparent text-[var(--ink)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                }`}
              >
                {renderWindowIcon(id, 'h-[18px] w-[18px]')}
              </motion.button>

              {isOpen && (
                <motion.span
                  aria-hidden="true"
                  initial={prefersReducedMotion ? false : { scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { delay: FOLLOW_THROUGH_DELAY_SEC, type: 'spring', stiffness: 460, damping: 22 }
                  }
                  className={`absolute -bottom-0.5 h-1 w-1 rounded-full ${
                    isFocused ? 'bg-[var(--ink)]' : 'bg-[var(--ink)]'
                  }`}
                />
              )}
            </div>
          );
        })}
      </motion.div>
    </nav>
  );
};
