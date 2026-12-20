import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDown, RotateCw } from 'lucide-react';
import { portfolioProfile } from '../../data/portfolioProfile';
import { translations, LanguageMode } from '../../data/translations';
import type { generateLocalQrMatrix } from '../../lib/qrGenerator';

type QrMatrix = ReturnType<typeof generateLocalQrMatrix>;

const BARCODE_PATH_D = [
  [0, 2], [4, 1], [7, 3], [12, 1.5], [16, 2.5], [21, 1], [24, 3.5],
  [30, 1.5], [34, 2], [39, 1], [42, 3], [47, 1.5], [51, 2.5], [56, 1],
  [59, 3.5], [65, 1.5], [69, 2.5], [74, 1], [78, 3], [83, 1.5], [88, 3],
]
  .map(([bx, bw]) => `M${bx} 0h${bw}v24H${bx}z`)
  .join('');

interface LanyardProps {
  lang: LanguageMode;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  cardRef: React.RefObject<HTMLDivElement | null>;
  isDragging: boolean;
  pullProgress: number;
  showHintChip: boolean;
  isExiting: boolean;
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => boolean;
  onKeyOpen: () => void;
}

export const Lanyard: React.FC<LanyardProps> = ({
  lang,
  canvasRef,
  cardRef,
  isDragging,
  pullProgress,
  showHintChip,
  isExiting,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onKeyOpen,
}) => {
  const profile = portfolioProfile;
  const t = translations[lang].intro;
  const [imgSrc, setImgSrc] = useState<string>(profile.portraitUrl);
  const [flipped, setFlipped] = useState(false);
  const [qrMatrix, setQrMatrix] = useState<QrMatrix | null>(null);

  const siteUrl = useMemo(() => {
    if (typeof window !== 'undefined' && window.location.origin) {
      return window.location.origin;
    }
    return 'https://vercel.app';
  }, []);

  useEffect(() => {
    if (!flipped || qrMatrix) return;
    let cancelled = false;
    void import('../../lib/qrGenerator').then((m) => {
      if (!cancelled) {
        setQrMatrix(m.generateLocalQrMatrix(siteUrl));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [flipped, qrMatrix, siteUrl]);

  const qrPathD = useMemo(() => {
    if (!qrMatrix) return '';
    const segs: string[] = [];
    for (let r = 0; r < qrMatrix.modules.length; r++) {
      const row = qrMatrix.modules[r];
      for (let c = 0; c < row.length; c++) {
        if (row[c]) segs.push(`M${c + 2} ${r + 2}h1v1h-1z`);
      }
    }
    return segs.join('');
  }, [qrMatrix]);

  const handleCardPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const wasClick = onPointerUp(e);
    if (wasClick) {
      setFlipped((prev) => !prev);
    }
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-20"
        aria-hidden="true"
      />

      <div
        ref={cardRef}
        tabIndex={0}
        role="button"
        title={t.pullUnlock}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={handleCardPointerUp}
        onPointerCancel={(e) => {
          onPointerUp(e);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
            e.preventDefault();
            onKeyOpen();
          } else if (e.key === 'f' || e.key === 'F') {
            e.preventDefault();
            setFlipped((prev) => !prev);
          }
        }}
        style={{
          left: 0,
          top: 0,
          perspective: '1200px',
          transformOrigin: '50% 0%',
          transform: 'translate3d(50vw, -450px, 0) translate(-50%, 0)',
        }}
        className={`fixed z-30 w-[260px] select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)] rounded-[16px] will-change-transform ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Inner GSAP Flip Target Container (`data-flip-id="id-card-badge"`) */}
        <span className="sr-only">{t.pullUnlock} — </span>
        <div
          data-flip-id="id-card-badge"
          aria-hidden="true"
          className="relative h-[380px] w-[260px] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)]"
          style={{
            transformStyle: 'preserve-3d',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          }}
        >
          {/* FRONT FACE */}
          <div
            className="absolute inset-0 overflow-hidden rounded-[16px] border border-black/12 bg-[#FFFFFF] p-4 shadow-[0_14px_28px_rgba(17,17,17,0.12)] flex flex-col justify-between"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <div
              data-holo-foil=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 opacity-30"
              style={{
                background:
                  'linear-gradient(125deg, transparent 24%, rgba(247, 182, 194, 0.45) 45%, rgba(255, 255, 255, 0.75) 52%, rgba(230, 57, 70, 0.2) 60%, transparent 76%)',
              }}
            />

            <div>
              <div className="mx-auto mb-2.5 flex h-2.5 w-11 items-center justify-center rounded-full border border-black/15 bg-[#F5F4F0]">
                <span className="h-0.5 w-6 rounded-full bg-black/20" />
              </div>
              <div className="flex items-center justify-between border-b border-black/10 pb-2">
                <span className="font-mono-tech text-[10px] font-medium uppercase tracking-[0.16em] text-[#111111]">
                  {t.licenseTitle}
                </span>
                <span className="font-mono-tech text-[10px] font-medium text-[var(--ink)]">
                  {profile.monogram}-2026
                </span>
              </div>
            </div>

            <div className="my-2 flex flex-col items-center text-center">
              <div className="relative h-[132px] w-[112px] overflow-hidden rounded-[12px] border border-black/10 bg-[#F8F7F4]">
                <picture>
                  <source type="image/avif" srcSet="/portrait-640.avif" />
                  <source type="image/webp" srcSet="/portrait-640.webp" />
                  <img
                    src={imgSrc === profile.fallbackPortraitUrl ? profile.fallbackPortraitUrl : '/portrait-640.webp'}
                    width={112}
                    height={132}
                    alt={profile.name}
                    onError={() => setImgSrc(profile.fallbackPortraitUrl)}
                    draggable={false}
                    decoding="async"
                    className="h-full w-full object-cover object-top"
                  />
                </picture>
                <div
                  aria-hidden="true"
                  className="absolute bottom-1.5 right-1.5 flex h-7 w-7 rotate-[-6deg] items-center justify-center rounded-[2px] border-2 border-[var(--ink)] bg-white/95 font-pixel text-[8px] font-bold text-[var(--ink)]"
                >
                  DA
                </div>
              </div>

              <h2 className="mt-3 text-lg font-black tracking-tight text-[#111111] leading-none">
                {profile.nameUpper}
              </h2>
              <p className="mt-1.5 font-mono-tech text-[10px] tracking-[0.14em] text-[var(--ink)] font-medium">
                {t.role}
              </p>
              <p className="mt-1 font-mono-tech text-[10px] text-[#5C5C5C]">
                {t.specialtyValue}
              </p>
            </div>

            <div className="border-t border-black/10 pt-2.5">
              <div className="flex items-end justify-between gap-2">
                <div>
                  <span className="block font-mono-tech text-[8.5px] uppercase tracking-wider text-[#5C5C5C]">
                    PASS ID
                  </span>
                  <span className="font-mono-tech text-[11px] font-semibold tracking-widest text-[#111111]">
                    DA-2026
                  </span>
                </div>

                <svg width="92" height="24" viewBox="0 0 92 24" aria-hidden="true" className="opacity-85">
                  <path d={BARCODE_PATH_D} fill="#111111" />
                </svg>
              </div>

              {pullProgress > 4 && (
                <div className="mt-2">
                  <div className="h-1 w-full overflow-hidden rounded-full bg-black/10">
                    <div
                      className={`h-full transition-all duration-150 ${
                        pullProgress >= 95 ? 'bg-[var(--ink)] scale-y-125' : 'bg-[#111111]'
                      }`}
                      style={{ width: `${pullProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* BACK FACE (LOCAL QR - rendered only when flipped) */}
          <div
            className="absolute inset-0 overflow-hidden rounded-[16px] border border-black/12 bg-[#FFFFFF] p-5 shadow-[0_14px_28px_rgba(17,17,17,0.12)] flex flex-col items-center justify-between text-center"
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            <div className="w-full flex items-center justify-between border-b border-black/10 pb-2">
              <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#111111]">
                SCAN SITE QR
              </span>
              <RotateCw className="h-3.5 w-3.5 text-[#5C5C5C]" />
            </div>

            <div className="my-auto rounded-xl border border-black/10 bg-[#F8F7F4] p-3">
              {qrMatrix && (
                <svg
                  viewBox={`0 0 ${qrMatrix.size + 4} ${qrMatrix.size + 4}`}
                  className="h-36 w-36"
                  role="img"
                  aria-label={`QR Code for ${siteUrl}`}
                >
                  <rect width={qrMatrix.size + 4} height={qrMatrix.size + 4} fill="#FFFFFF" />
                  <path d={qrPathD} fill="#111111" />
                </svg>
              )}
            </div>

            <div className="w-full border-t border-black/10 pt-2.5 font-mono-tech text-[10px] text-[#5C5C5C]">
              <p className="truncate text-[#111111] font-medium">{siteUrl}</p>
              <p className="mt-0.5 text-[9px] text-[var(--ink)]">{t.idleHint}</p>
            </div>
          </div>
        </div>

        {showHintChip && !isExiting && (
          <div className="pointer-events-none mt-3 flex justify-center">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#C81E2E] px-3 py-1 font-mono-tech text-[10px] font-medium text-[#FFFFFF] shadow-md animate-bounce">
              <span>{t.pullUnlock}</span>
              <ArrowDown className="h-3 w-3" />
            </div>
          </div>
        )}
      </div>
    </>
  );
};
