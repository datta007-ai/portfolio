import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Sparkles, X, ArrowRight } from 'lucide-react';
import { DisciplineDoorId } from '../../data/portfolioData';
import { LanguageMode, translations } from '../../data/translations';

interface FullscreenMenuOverlayProps {
  isOpen: boolean;
  lang: LanguageMode;
  onClose: () => void;
  onNavigateSection: (target: 'top' | 'about' | 'doors' | 'experience' | 'contact') => void;
  onOpenDoorDirect: (doorId: DisciplineDoorId) => void;
}

function getFormattedTimeShort(lang: LanguageMode): string {
  try {
    return new Intl.DateTimeFormat(lang === 'ja' ? 'ja-JP' : 'en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: lang !== 'ja',
    }).format(new Date());
  } catch {
    return '10:45 PM';
  }
}

export const FullscreenMenuOverlay: React.FC<FullscreenMenuOverlayProps> = ({
  isOpen,
  lang,
  onClose,
  onNavigateSection,
  onOpenDoorDirect,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [timeText, setTimeText] = useState<string>(() => getFormattedTimeShort(lang));
  const menuRef = useRef<HTMLDivElement | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const menuT = translations[lang].fullscreenMenu;

  useEffect(() => {
    setTimeText(getFormattedTimeShort(lang));
    if (!isOpen) return;
    const timer = window.setInterval(() => setTimeText(getFormattedTimeShort(lang)), 15000);
    return () => window.clearInterval(timer);
  }, [isOpen, lang]);

  useEffect(() => {
    if (!isOpen) {
      if (lastFocusRef.current && lastFocusRef.current.isConnected) {
        lastFocusRef.current.focus({ preventScroll: true });
        lastFocusRef.current = null;
      }
      return;
    }

    lastFocusRef.current = document.activeElement as HTMLElement | null;
    menuRef.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [isOpen, onClose]);

  const handleAction = (action: string) => {
    onClose();
    if (action.startsWith('door-')) {
      const id = action.replace('door-', '') as DisciplineDoorId;
      onOpenDoorDirect(id);
      return;
    }
    onNavigateSection(action as 'top' | 'about' | 'doors' | 'experience' | 'contact');
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={menuRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Full Navigation Directory"
          data-lenis-prevent=""
          initial={reducedTo(prefersReducedMotion, { opacity: 1 }, { opacity: 0 })}
          animate={{ opacity: 1 }}
          exit={reducedTo(prefersReducedMotion, { opacity: 0 }, { opacity: 0 })}
          transition={{ duration: prefersReducedMotion ? 0.08 : 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#141413]/[0.98] px-5 sm:px-10 py-6 sm:py-8 text-[#F5F4F0] backdrop-blur-xl overflow-y-auto overscroll-contain focus:outline-none"
        >
          {/* Top Bar: Spark Identity + Close */}
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
            <div className="inline-flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-[var(--ink)]" aria-hidden="true" />
              <span className="font-display text-sm sm:text-base font-bold tracking-tight text-[#F5F4F0]">
                {menuT.badge}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F5F4F0] transition hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--surface)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>{menuT.closeBtn}</span>
            </button>
          </div>

          {/* Center Giant Numbered Directory Items */}
          <nav
            aria-label="Fullscreen Navigation Menu"
            className="mx-auto my-8 w-full max-w-6xl flex-1 flex flex-col justify-center"
          >
            <ul className="space-y-1.5 sm:space-y-2">
              {menuT.items.map((item, idx) => (
                <motion.li
                  key={item.num}
                  initial={prefersReducedMotion ? undefined : { opacity: 0, x: -18 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.05 }
                      : { duration: 0.36, delay: 0.03 * idx, ease: [0.16, 1, 0.3, 1] }
                  }
                >
                  <button
                    type="button"
                    onClick={() => handleAction(item.action)}
                    className="group flex w-full items-baseline gap-4 sm:gap-6 py-1 text-left transition-transform duration-200 hover:translate-x-3 cursor-pointer"
                  >
                    <span className="font-mono-tech text-xs sm:text-sm text-[#78716C] group-hover:text-[var(--ink)] transition-colors">
                      {item.num}
                    </span>
                    <span className="font-display text-3xl sm:text-5xl lg:text-[52px] font-black tracking-[-0.03em] text-[#E7E5E4] group-hover:text-[#FFFFFF] leading-[1.08] transition-colors">
                      {item.label}
                    </span>
                  </button>
                </motion.li>
              ))}
            </ul>
          </nav>

          {/* Bottom Strip: Local Time + Hire Me */}
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between border-t border-white/12 pt-5">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#A8A29E]">
              {menuT.localTimePrefix} — {timeText}
            </span>

            <button
              type="button"
              onClick={() => handleAction('contact')}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-2.5 font-mono-tech text-xs font-semibold uppercase tracking-[0.12em] text-[#F5F4F0] transition hover:border-[#F5F4F0] hover:bg-[#F5F4F0] hover:text-[#141413] cursor-pointer"
            >
              <span>{menuT.hireMeBtn}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

function reducedTo<T>(reduced: boolean, a: T, b: T): T {
  return reduced ? a : b;
}
