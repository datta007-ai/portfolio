import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { RotateCw, X } from 'lucide-react';
import { portfolioData } from '../../data/portfolioData';
import { LanguageMode, translations } from '../../data/translations';

interface AbilityCardModalProps {
  isOpen: boolean;
  lang: LanguageMode;
  onClose: () => void;
}

const DIAMOND_SLOTS = 10;

// Ornate Baroque SVG Corner Scroll Flourish matching exact gold filigree card edges
const GoldCornerScroll: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={`w-6 h-6 text-[#E2C275] ${className}`}>
    <path
      d="M2 24C2 12 9 4 24 2C17 6 12 10 9 16C12 13 17 11 22 11C15 15 11 19 8 24H2Z"
      fill="currentColor"
      fillOpacity="0.88"
    />
    <circle cx="6.5" cy="6.5" r="2" fill="#FFF3C4" />
  </svg>
);

export const AbilityCardModal: React.FC<AbilityCardModalProps> = ({
  isOpen,
  lang,
  onClose,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 35 });
  const [dragYaw, setDragYaw] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [imgSrc, setImgSrc] = useState<string>(portfolioData.profile.portraitUrl);

  const dragRef = useRef<{ active: boolean; startX: number; baseYaw: number }>({
    active: false,
    startX: 0,
    baseYaw: 0,
  });
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  const t = translations[lang].abilityCardModal;

  useEffect(() => {
    if (!isOpen) {
      setIsFlipped(false);
      setDragYaw(0);
      setTilt({ rx: 0, ry: 0, mx: 50, my: 35 });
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
  }, [isOpen, onClose]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.startX;
      setDragYaw(dragRef.current.baseYaw + dx * 0.45);
    }

    setTilt({
      rx: Math.max(-14, Math.min(14, -ny * 12)),
      ry: Math.max(-14, Math.min(14, nx * 12)),
      mx: Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)),
      my: Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100)),
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { active: true, startX: e.clientX, baseYaw: dragYaw };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  const handlePointerLeave = () => {
    if (!dragRef.current.active) {
      setTilt((prev) => ({ ...prev, rx: 0, ry: 0 }));
    }
  };

  if (typeof document === 'undefined') return null;

  const totalRotateY = (isFlipped ? 180 : 0) + tilt.ry + dragYaw;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label={t.title}
          data-lenis-prevent=""
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.08 : 0.28 }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#140F0A]/[0.96] p-4 sm:p-8 text-[#F5F4F0] backdrop-blur-xl overflow-y-auto overscroll-contain focus:outline-none"
        >
          {/* Ambient Golden Embers */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 opacity-65"
            style={{
              backgroundImage:
                'radial-gradient(circle at 22% 28%, rgba(226,184,96,0.22) 0%, transparent 44%), radial-gradient(circle at 78% 72%, rgba(212,158,72,0.18) 0%, transparent 46%)',
            }}
          />

          {/* Top Bar (Exact DATTA AYYAGARI / Ability card left + Flip/Close right) */}
          <div className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between gap-3">
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#E6CE92]">
                {portfolioData.profile.nameUpper}
              </p>
              <p className="font-bodoni-italic text-sm italic text-[#CBB89D]">
                {t.title}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsFlipped((f) => !f)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DFC075]/35 bg-[#DFC075]/10 px-3.5 py-2 font-mono-tech text-[11px] text-[#F6E6B8] transition hover:border-[#DFC075] hover:bg-[#DFC075] hover:text-[#141413] cursor-pointer"
              >
                <RotateCw className="h-3.5 w-3.5" />
                <span>{t.flipBtn}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 font-mono-tech text-[11px] text-[#FFFFFF] transition hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--surface)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                <span>{t.close}</span>
              </button>
            </div>
          </div>

          {/* 3D Interactive Collector Card */}
          <div className="relative z-10 my-5 flex flex-1 items-center justify-center">
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerLeave}
              onDoubleClick={() => setIsFlipped((f) => !f)}
              style={{ perspective: '1400px' }}
              className="w-full max-w-[356px] sm:max-w-[392px] cursor-grab active:cursor-grabbing select-none"
            >
              <motion.div
                animate={{
                  rotateX: prefersReducedMotion ? 0 : tilt.rx,
                  rotateY: prefersReducedMotion ? (isFlipped ? 180 : 0) : totalRotateY,
                }}
                transition={{ duration: prefersReducedMotion ? 0.1 : 0.45, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformStyle: 'preserve-3d' }}
                className="relative aspect-[3/4.3] w-full rounded-[22px] shadow-[0_0_80px_rgba(226,194,117,0.34),0_28px_60px_rgba(0,0,0,0.65)]"
              >
                {/* ==================== FRONT FACE (Exact Antique Rose-Bronze Metallic Patina & Ornate Gold Scrolls) ==================== */}
                <div
                  style={{ backfaceVisibility: 'hidden' }}
                  className="absolute inset-0 overflow-hidden rounded-[22px] border-[4px] border-[#E7C675] bg-gradient-to-br from-[#9D777B] via-[#795A61] to-[#523B41] p-2.5 text-[#1A1308] shadow-[inset_0_0_18px_rgba(255,244,200,0.45)]"
                >
                  {/* Specular Holographic Prism Foil Reflection Tracking Cursor */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-30 opacity-50 mix-blend-screen"
                    style={{
                      background: `radial-gradient(circle at ${tilt.mx}% ${tilt.my}%, rgba(255,246,204,0.72) 0%, rgba(226,194,117,0.22) 32%, transparent 65%)`,
                    }}
                  />

                  {/* Corner Ornate Baroque Scrollwork */}
                  <GoldCornerScroll className="absolute top-1.5 left-1.5 z-20" />
                  <GoldCornerScroll className="absolute top-1.5 right-1.5 z-20 -scale-x-100" />
                  <GoldCornerScroll className="absolute bottom-1.5 left-1.5 z-20 -scale-y-100" />
                  <GoldCornerScroll className="absolute bottom-1.5 right-1.5 z-20 scale-[-1]" />

                  {/* Inner Embossed Gold Double Rim */}
                  <div className="relative flex h-full flex-col justify-between rounded-[16px] border-2 border-[#D4B161]/85 bg-gradient-to-b from-[#8A676C]/80 via-[#6B4E54]/85 to-[#4F373D]/95 p-2.5">
                    {/* Top Embossed Cream Name Crest Banner */}
                    <div className="relative rounded-md border-[1.5px] border-[#9B7729] bg-gradient-to-b from-[#FAF3DC] via-[#EFE1BC] to-[#D8BF84] px-3 py-1.5 text-center shadow-[0_3px_10px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.8)]">
                      <span className="font-display text-lg sm:text-[21px] font-black tracking-tight text-[#211709]">
                        {portfolioData.profile.name}
                      </span>
                    </div>

                    {/* Sunburst Conic Prismatic Foil Portrait Window */}
                    <div className="relative my-2 flex-1 overflow-hidden rounded-[6px] border-[2.5px] border-[#D9B664] bg-[#2D2129] shadow-[inset_0_0_24px_rgba(0,0,0,0.45)]">
                      {/* Conic Sunburst Rays */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 opacity-85"
                        style={{
                          background: `repeating-conic-gradient(from ${tilt.mx * 1.4}deg at 54% 46%, rgba(253,230,138,0.42) 0deg 8deg, rgba(252,165,165,0.28) 8deg 16deg, rgba(147,197,253,0.34) 16deg 24deg, rgba(196,181,253,0.26) 24deg 32deg)`,
                        }}
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0"
                        style={{
                          background:
                            'radial-gradient(circle at 52% 45%, rgba(255,244,210,0.25) 0%, rgba(29,21,25,0.68) 78%)',
                        }}
                      />
                      <img
                        src={imgSrc}
                        width={896}
                        height={1101}
                        alt={portfolioData.profile.name}
                        onError={() => setImgSrc(portfolioData.profile.fallbackPortraitUrl)}
                        draggable={false}
                        loading="lazy"
                        decoding="async"
                        style={{ filter: 'contrast(1.08) saturate(0.88)' }}
                        className="relative z-10 h-full w-full object-contain object-bottom pt-1"
                      />
                    </div>

                    {/* Ornate Gold Center Mini-Crest Ribbon */}
                    <div className="mx-auto mb-1.5 h-3.5 w-[74%] rounded-full border border-[#B08C3E] bg-gradient-to-b from-[#FAF1D7] to-[#D8C088] shadow-xs flex items-center justify-center">
                      <span className="font-mono-tech text-[8px] font-bold tracking-[0.22em] text-[#5E4514]">
                        UI/UX · DATA · AI
                      </span>
                    </div>

                    {/* Parchment Gold-Framed Skill Scores Table */}
                    <div className="relative rounded-lg border-[1.5px] border-[#B08C3E] bg-gradient-to-b from-[#F5EBD2] via-[#EEE0B9] to-[#DCC287] px-3 py-2.5 shadow-[inset_0_2px_6px_rgba(120,88,28,0.2)]">
                      <div className="space-y-1.5">
                        {t.stats.map((stat, idx) => {
                          const filledPips = Math.round(stat.score / 10);
                          return (
                            <React.Fragment key={stat.label}>
                              {idx === 2 && (
                                <div className="my-1 flex items-center justify-center gap-2 opacity-60">
                                  <span className="h-px flex-1 bg-[#8C6A24]" />
                                  <span className="text-[8px] text-[#6E5015]">✦</span>
                                  <span className="h-px flex-1 bg-[#8C6A24]" />
                                </div>
                              )}
                              <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-bold text-[#1E1609]">
                                <span className="truncate font-display tracking-tight">
                                  {stat.label}
                                </span>
                                <div className="flex shrink-0 items-center gap-1.5">
                                  <span
                                    aria-hidden="true"
                                    className="inline-flex items-center gap-[2px] text-[8px] text-[#2F2107]"
                                  >
                                    {Array.from({ length: DIAMOND_SLOTS }).map((_, i) => (
                                      <span
                                        key={i}
                                        className={i < filledPips ? 'opacity-95' : 'opacity-30'}
                                      >
                                        {i < filledPips ? '♦' : '◇'}
                                      </span>
                                    ))}
                                  </span>
                                  <span className="w-5 text-right font-display text-[13px] font-black">
                                    {stat.score}
                                  </span>
                                </div>
                              </div>
                            </React.Fragment>
                          );
                        })}
                      </div>
                    </div>

                    {/* Bottom Collector Metadata Ribbon */}
                    <div className="mt-2 flex items-center justify-between gap-1 rounded-full border border-[#9E7C31]/75 bg-gradient-to-b from-[#EFE3C2] to-[#D8C18A] px-3 py-1 font-mono-tech text-[9px] font-semibold text-[#231908]">
                      <span>{t.metaLeft}</span>
                      <span className="opacity-45">·</span>
                      <span>{t.metaMid}</span>
                      <span className="opacity-45">·</span>
                      <span>{t.metaRight}</span>
                    </div>
                  </div>
                </div>

                {/* ==================== BACK FACE (Astrolabe Emblem) ==================== */}
                <div
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                  className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-[22px] border-[4px] border-[#E7C675] bg-[#161310] p-4"
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 opacity-22"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(45deg, rgba(223,192,117,0.34) 0px, rgba(223,192,117,0.34) 1px, transparent 1px, transparent 10px), repeating-linear-gradient(-45deg, rgba(223,192,117,0.34) 0px, rgba(223,192,117,0.34) 1px, transparent 1px, transparent 10px)',
                    }}
                  />

                  <div className="relative flex h-full w-full flex-col items-center justify-between rounded-[16px] border-2 border-[#C8A455]/80 p-4 text-center">
                    <span className="font-mono-tech text-[10px] tracking-[0.24em] text-[#DFC075]">
                      MMXXVI // ARCHIVE
                    </span>

                    <svg
                      viewBox="0 0 180 180"
                      className="h-44 w-44 text-[#DFC075]"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle cx="90" cy="90" r="78" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
                      <circle cx="90" cy="90" r="64" stroke="currentColor" strokeWidth="1.75" />
                      <circle cx="90" cy="90" r="40" stroke="currentColor" strokeWidth="1" opacity="0.7" />
                      {Array.from({ length: 12 }).map((_, i) => (
                        <line
                          key={i}
                          x1="90"
                          y1="14"
                          x2="90"
                          y2="24"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          transform={`rotate(${i * 30} 90 90)`}
                        />
                      ))}
                      <path
                        d="M90 28 L97 83 L152 90 L97 97 L90 152 L83 97 L28 90 L83 83 Z"
                        fill="currentColor"
                        fillOpacity="0.24"
                        stroke="currentColor"
                        strokeWidth="1.4"
                      />
                      <text
                        x="90"
                        y="94"
                        textAnchor="middle"
                        fill="currentColor"
                        fontSize="13"
                        fontWeight="800"
                        letterSpacing="2"
                      >
                        DATTA
                      </text>
                    </svg>

                    <span className="font-mono-tech text-[10px] tracking-[0.18em] text-[#C8A455]">
                      {t.backHint}
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          <p className="relative z-10 text-center font-mono-tech text-[10px] sm:text-[11px] tracking-[0.2em] text-[#B8A58C]">
            {t.hint}
          </p>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
