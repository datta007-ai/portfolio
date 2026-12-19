import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { SelectedWorkItem } from '../data/portfolioData';
import { isAllowlistedHttpsUrl } from '../data/links';
import { translations, LanguageMode } from '../data/translations';
import { SLOW_IN_OUT_EASE } from '../lib/motionPrinciples';
import { useScrollLock } from '../lib/scrollLock';

interface CaseStudyModalProps {
  item: SelectedWorkItem | null;
  lang: LanguageMode;
  onClose: () => void;
}

export const CaseStudyModal: React.FC<CaseStudyModalProps> = ({
  item,
  lang,
  onClose,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const workT = translations[lang].workSection;
  const isJa = lang === 'ja';
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  useScrollLock('case-study-modal', Boolean(item));

  useEffect(() => {
    if (!item) {
      if (lastFocusRef.current && lastFocusRef.current.isConnected) {
        lastFocusRef.current.focus({ preventScroll: true });
        lastFocusRef.current = null;
      }
      return;
    }

    lastFocusRef.current = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [item, onClose]);

  const safeHref = item && isAllowlistedHttpsUrl(item.liveUrl) ? item.liveUrl : undefined;

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label={isJa ? item.titleJa : item.titleEn}
          data-lenis-prevent=""
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
          onClick={onClose}
          className="no-print fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overscroll-contain bg-black/25 p-4 sm:p-6 backdrop-blur-xs focus:outline-none"
        >
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.34, ease: SLOW_IN_OUT_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[680px] overflow-hidden rounded-[16px] border border-black/12 bg-[#FFFFFF] text-[#111111] shadow-[0_28px_72px_-16px_rgba(17,17,17,0.22)]"
          >
            {/* Header Bar */}
            <div className="flex items-center justify-between gap-3 border-b border-black/10 bg-[#F8F7F4] px-5 py-3.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="rounded-[2px] border border-[#E63946]/30 bg-[#E63946]/10 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-[#E63946]">
                  {item.number}
                </span>
                <span className="font-mono-tech text-xs font-medium uppercase tracking-wider text-[#5C5C5C] truncate">
                  {workT.modalTitle}
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={workT.backToProjects}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-black/12 bg-[#FFFFFF] text-[#111111] hover:border-[#E63946] hover:text-[#E63946] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Content */}
            <div className="window-scroll max-h-[75dvh] overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-5">
              <div>
                <h3 className="text-2xl font-bold tracking-tight text-[#111111]">
                  {isJa ? item.titleJa : item.titleEn}
                </h3>
                <p className="mt-1 font-mono-tech text-xs text-[#E63946]">
                  {isJa ? item.roleJa : item.roleEn} · {isJa ? item.subtitleJa : item.subtitleEn}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-[2px] border border-black/12 bg-[#F8F7F4] px-2.5 py-0.5 font-mono-tech text-[10px] text-[#111111]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-3 border-t border-black/10 pt-4">
                <div className="border border-black/10 bg-[#F8F7F4] p-4">
                  <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-widest text-[#E63946]">
                    {workT.problemLabel}
                  </span>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#111111]">
                    {isJa ? item.caseStudy.problemJa : item.caseStudy.problemEn}
                  </p>
                </div>

                <div className="border border-black/10 bg-[#FFFFFF] p-4">
                  <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-widest text-[#111111]">
                    {workT.decisionLabel}
                  </span>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#111111]">
                    {isJa ? item.caseStudy.decisionJa : item.caseStudy.decisionEn}
                  </p>
                </div>

                <div className="border border-[#E63946]/25 bg-[#F8F7F4] p-4">
                  <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-widest text-[#E63946]">
                    {workT.outcomeLabel}
                  </span>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#111111]">
                    {isJa ? item.caseStudy.outcomeJa : item.caseStudy.outcomeEn}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-black/14 bg-[#F8F7F4] px-4 py-2 font-mono-tech text-[11px] font-medium uppercase tracking-wider text-[#111111] hover:border-black/30 cursor-pointer"
                >
                  {workT.backToProjects}
                </button>

                {safeHref && (
                  <a
                    href={safeHref}
                    rel="noopener noreferrer"
                    role="button"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-5 py-2.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#FFFFFF] hover:bg-[#E63946]"
                  >
                    <span>{workT.liveBtn}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
