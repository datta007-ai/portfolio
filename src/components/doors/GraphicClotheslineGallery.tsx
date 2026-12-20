import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { LanguageMode, translations } from '../../data/translations';
import { useScrollLock } from '../../lib/scrollLock';

interface GraphicClotheslineGalleryProps {
  lang: LanguageMode;
}

interface PosterItem {
  id: string;
  num: string;
  category: string;
  title: string;
  desc: string;
  tags: readonly string[];
  theme: 'swiss' | 'transit' | 'fintech' | 'portal';
  quote: string;
}

export const GraphicClotheslineGallery: React.FC<GraphicClotheslineGalleryProps> = ({
  lang,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [selectedPosterId, setSelectedPosterId] = useState<string | null>(null);
  const lightboxRef = useRef<HTMLDivElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const t = translations[lang].graphicGallery;
  const selectedPoster: PosterItem | null =
    (t.posters.find((p) => p.id === selectedPosterId) as PosterItem | undefined) ?? null;

  useScrollLock('graphic-poster-lightbox', Boolean(selectedPoster));

  useEffect(() => {
    if (!selectedPoster) {
      if (lastTriggerRef.current && lastTriggerRef.current.isConnected) {
        lastTriggerRef.current.focus({ preventScroll: true });
        lastTriggerRef.current = null;
      }
      return;
    }

    lastTriggerRef.current = document.activeElement as HTMLElement | null;
    lightboxRef.current?.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setSelectedPosterId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [selectedPoster]);

  const renderPosterArtwork = (poster: PosterItem) => {
    if (poster.theme === 'swiss') {
      return (
        <div className="flex h-full flex-col justify-between bg-[#F8F7F4] p-4 text-[#111111]">
          <div className="flex items-center justify-between border-b border-black/15 pb-2">
            <span className="font-mono-tech text-[9px] uppercase tracking-widest text-[var(--ink)]">
              01 // SWISS
            </span>
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--ink)]" />
          </div>
          <p className="font-display text-3xl font-black tracking-tighter leading-none">
            Aa Bb
          </p>
          <p className="font-bodoni-italic text-sm italic text-[#111111]/85 leading-snug">
            {poster.quote}
          </p>
          <div className="grid grid-cols-4 gap-1 pt-2 border-t border-black/15">
            <span className="h-3 rounded-xs bg-[#F8F7F4] border border-black/20" />
            <span className="h-3 rounded-xs bg-[#111111]" />
            <span className="h-3 rounded-xs bg-[var(--ink)]" />
            <span className="h-3 rounded-xs bg-[#5C5C5C]" />
          </div>
        </div>
      );
    }

    if (poster.theme === 'transit') {
      return (
        <div className="flex h-full flex-col justify-between bg-[#1E2E4A] p-4 text-[#F8F7F4]">
          <span className="font-mono-tech text-[9px] uppercase tracking-widest text-[#93C5FD]">
            18 HUBS // 7 ENGINES
          </span>
          <svg viewBox="0 0 120 70" className="w-full h-24 text-[var(--ink)]" fill="none" aria-hidden="true">
            <path d="M12 52 Q 42 14, 68 38 T 108 18" stroke="currentColor" strokeWidth="2.5" />
            <path d="M16 24 L 54 48 L 96 44" stroke="#93C5FD" strokeWidth="1.2" strokeDasharray="3 3" />
            <circle cx="12" cy="52" r="4" fill="#F8F7F4" />
            <circle cx="68" cy="38" r="4.5" fill="currentColor" />
            <circle cx="108" cy="18" r="4" fill="#F8F7F4" />
          </svg>
          <p className="font-mono-tech text-[10px] leading-snug text-white/90">
            {poster.quote}
          </p>
        </div>
      );
    }

    if (poster.theme === 'fintech') {
      return (
        <div className="flex h-full flex-col justify-between bg-[#141413] p-4 text-[#F5F4F0] border border-white/10">
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-[9px] uppercase tracking-widest text-[#DFC075]">
              EDGAR XBRL
            </span>
            <span className="font-mono-tech text-[9px] text-[#34D399]">+24.8%</span>
          </div>
          <div className="space-y-1.5 my-2">
            <div className="h-2 w-4/5 rounded-xs bg-[var(--ink)]" />
            <div className="h-2 w-3/5 rounded-xs bg-white/30" />
            <div className="h-2 w-11/12 rounded-xs bg-[#DFC075]" />
          </div>
          <p className="font-mono-tech text-[10px] leading-snug text-[#D6D3D1]">
            {poster.quote}
          </p>
        </div>
      );
    }

    return (
      <div className="flex h-full flex-col justify-between bg-[#EFECE5] p-4 text-[#111111]">
        <span className="font-mono-tech text-[9px] uppercase tracking-widest text-[#5C5C5C]">
          FIGMA // COMPONENT KIT
        </span>
        <div className="grid grid-cols-2 gap-1.5 my-2">
          <div className="rounded-md bg-[#FFFFFF] p-2 border border-black/10 h-10" />
          <div className="rounded-md bg-[#111111] p-2 h-10" />
          <div className="col-span-2 rounded-md bg-[#FFFFFF] p-2 border border-black/10 h-9 flex items-center justify-between">
            <span className="h-2 w-12 rounded bg-[var(--ink)]" />
            <span className="h-2 w-6 rounded bg-black/20" />
          </div>
        </div>
        <p className="font-mono-tech text-[9.5px] leading-snug text-[#111111]">
          {poster.quote}
        </p>
      </div>
    );
  };

  return (
    <div className="mt-2">
      {/* Cue Header Line */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-3 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#5C5C5C]">
          <span className="h-px w-8 bg-[#111111]/40" />
          <span>{t.scrollHint}</span>
        </span>
        <span className="font-mono-tech text-[11px] text-[#5C5C5C]">{t.pinHint}</span>
      </div>

      {/* Dark Exhibition Wall with Taut Overhead Clothesline Wire & Clothespins */}
      <div className="relative overflow-hidden rounded-[24px] border border-black/15 bg-[#141413] px-5 sm:px-8 pt-6 pb-8 text-[#F5F4F0] shadow-[0_24px_60px_-24px_rgba(17,17,17,0.45)]">
        {/* Top Exhibition Meta Row */}
        <div className="mb-7 flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#A8A29E]">
              01 — EXHIBITION LINE · DESIGN & SYSTEMS
            </span>
            <h3 className="mt-1 font-display text-2xl sm:text-3xl font-black tracking-tight text-[#FFFFFF]">
              Curated <span className="text-[#A8A29E]">Specimens</span>
            </h3>
          </div>
        </div>

        {/* Continuous Horizontal Wire Behind Clothespins */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[18px] z-10 h-[2px] bg-gradient-to-r from-white/15 via-white/45 to-white/15"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 relative z-20">
            {t.posters.map((poster) => (
              <motion.button
                key={poster.id}
                type="button"
                onClick={() => setSelectedPosterId(poster.id)}
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : { y: -4, rotate: poster.num === '02' || poster.num === '04' ? 1.2 : -1.2 }
                }
                transition={{ duration: 0.2 }}
                className="group relative flex flex-col items-center text-left focus:outline-none cursor-pointer"
              >
                {/* Wooden Clothespin Clip Hanging from Wire */}
                <div
                  aria-hidden="true"
                  className="relative z-30 mb-[-10px] flex h-9 w-3.5 flex-col items-center justify-between rounded-[2px] border border-[#5D3C1D] bg-gradient-to-b from-[#DDA971] via-[#BA8149] to-[#8C592B] shadow-[0_4px_10px_rgba(0,0,0,0.5)]"
                >
                  <span className="mt-3 h-1 w-full bg-[#24160A]/45" />
                  <span className="mb-1 h-1 w-1 rounded-full bg-[#4A2E14]" />
                </div>

                {/* Framed Hanging Poster Print */}
                <div className="w-full aspect-[4/4.6] overflow-hidden rounded-sm border-[5px] border-[#FFFFFF] bg-[#FFFFFF] shadow-[0_20px_40px_rgba(0,0,0,0.55)] transition-shadow duration-300 group-hover:shadow-[0_26px_48px_rgba(230,57,70,0.28)]">
                  {renderPosterArtwork(poster)}
                </div>

                {/* Below Poster Label */}
                <div className="mt-3 w-full">
                  <span className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-[#A8A29E]">
                    {poster.num} // {poster.category}
                  </span>
                  <p className="mt-0.5 font-display text-sm font-bold text-[#F5F4F0] group-hover:text-[var(--ink)] transition-colors">
                    {poster.title}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Lightbox Modal when Clicking Any Clipped Poster */}
      <AnimatePresence>
        {selectedPoster && (
          <motion.div
            ref={lightboxRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={selectedPoster.title}
            data-lenis-prevent=""
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPosterId(null)}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overscroll-contain bg-black/80 p-4 sm:p-8 backdrop-blur-md focus:outline-none"
          >
            <motion.div
              initial={prefersReducedMotion ? undefined : { scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg overflow-hidden rounded-[22px] border border-white/15 bg-[#191816] text-[#F5F4F0] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <div>
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[var(--ink)]">
                    {selectedPoster.num} // {selectedPoster.category}
                  </span>
                  <h4 className="font-display text-lg font-bold text-[#FFFFFF]">
                    {selectedPoster.title}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPosterId(null)}
                  aria-label={t.closeLightbox}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#FFFFFF] hover:bg-[var(--ink)] hover:text-[var(--surface)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-6">
                <div className="mx-auto aspect-[4/4.3] w-full max-w-[300px] overflow-hidden rounded-sm border-[6px] border-[#FFFFFF] shadow-xl">
                  {renderPosterArtwork(selectedPoster)}
                </div>

                <p className="mt-5 text-sm leading-relaxed text-[#D6D3D1]">
                  {selectedPoster.desc}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {selectedPoster.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-mono-tech text-[10px] text-[#E7E5E4]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
