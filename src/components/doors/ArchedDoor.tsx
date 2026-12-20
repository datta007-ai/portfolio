import React from 'react';
import { motion } from 'framer-motion';
import { DisciplineDoorConfig } from '../../data/portfolioData';

interface ArchedDoorProps {
  config: DisciplineDoorConfig;
  nameplate: string;
  clickToEnterLabel: string;
  isClosedInteractive: boolean;
  isSelected: boolean;
  isDimmed: boolean;
  isHoveredCrack: boolean;
  isSwingingOpen: boolean;
  initialLeafRotateY?: number;
  reducedMotion: boolean;
  onHoverStart?: () => void;
  onHoverEnd?: () => void;
  onSelect: () => void;
}

export const ArchedDoor: React.FC<ArchedDoorProps> = ({
  config,
  nameplate,
  clickToEnterLabel,
  isClosedInteractive,
  isSelected,
  isDimmed,
  isHoveredCrack,
  isSwingingOpen,
  initialLeafRotateY = 0,
  reducedMotion,
  onHoverStart,
  onHoverEnd,
  onSelect,
}) => {
  const leafRotateY = isSwingingOpen ? -78 : isHoveredCrack ? -10 : 0;

  return (
    <motion.button
      type="button"
      data-door-id={config.id}
      onClick={onSelect}
      onMouseEnter={isClosedInteractive ? onHoverStart : undefined}
      onMouseLeave={isClosedInteractive ? onHoverEnd : undefined}
      onFocus={isClosedInteractive ? onHoverStart : undefined}
      onBlur={isClosedInteractive ? onHoverEnd : undefined}
      disabled={!isClosedInteractive}
      aria-label={`${nameplate} — ${clickToEnterLabel}`}
      animate={{
        opacity: isDimmed ? 0.55 : 1,
        filter: isDimmed ? 'saturate(0.65)' : 'saturate(1)',
      }}
      transition={{ duration: reducedMotion ? 0.05 : 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative block w-full max-w-[260px] mx-auto select-none text-left focus:outline-none ${
        isClosedInteractive ? 'cursor-pointer' : 'cursor-default'
      }`}
    >
      {/* Floating dark cursor pill beside latch when hovered/focused */}
      {isClosedInteractive && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -top-4 left-1/2 z-30 -translate-x-1/2 transition-all duration-200 ${
            isHoveredCrack
              ? 'translate-y-0 opacity-100'
              : 'translate-y-1.5 opacity-0 group-focus-visible:translate-y-0 group-focus-visible:opacity-100'
          }`}
        >
          <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[#1A1818] px-3.5 py-1.5 font-mono-tech text-[10px] tracking-[0.06em] text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(26,24,24,0.45)]">
            {clickToEnterLabel}
          </span>
        </span>
      )}

      {/* Tall Slender Stepped White Arched Casing anchored flush onto Floor Baseboard */}
      <div
        className={`relative aspect-[9/19] w-full rounded-t-[999px] rounded-b-none border border-b-0 bg-[#F4F1ED] p-[9px] sm:p-[11px] pb-0 transition-shadow duration-300 ${
          isSelected
            ? 'border-[#FFFFFF] shadow-[0_28px_54px_-14px_rgba(26,24,24,0.34)]'
            : isHoveredCrack
            ? 'border-[#FFFFFF] shadow-[0_0_46px_rgba(251,250,248,0.92),0_18px_36px_-14px_rgba(26,24,24,0.26)]'
            : 'border-[#E6E2DC] shadow-[0_8px_22px_-12px_rgba(26,24,24,0.2),inset_0_1px_2px_rgba(255,255,255,0.95)]'
        }`}
      >
        {/* Inner Stepped Casing Trim Groove */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[4px] bottom-0 rounded-t-[999px] border border-b-0 border-[#DDD8D0]/80"
        />

        {/* Architectural Plinth Base Blocks at Left/Right Baseboard Meeting Point */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 bottom-0 z-20 h-4 w-[10px] sm:w-[12px] border-t border-black/10 bg-[#ECE8E2]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 z-20 h-4 w-[10px] sm:w-[12px] border-t border-black/10 bg-[#ECE8E2]"
        />

        {/* Full-Height Inner Doorway Opening & High-Perspective 3D Leaf Hinge */}
        <div
          style={{ perspective: '2400px' }}
          className="relative h-full w-full overflow-hidden rounded-t-[999px] bg-[#FBFAF8] shadow-[inset_0_8px_22px_rgba(26,24,24,0.22)]"
        >
          {/* Warm Bright Interior Doorway Revealed Right Beside Latch As Door Cracks Open */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-t-[999px] bg-gradient-to-b from-[#FFFFFF] via-[#FBFAF8] to-[#F7EFE0]"
          >
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#F5D6A0]/45 to-transparent" />
          </div>

          {/* Full-Height Continuous Vertically Fluted 3D Door Leaf Hinged Flush Left */}
          <motion.div
            initial={
              initialLeafRotateY !== 0 && !reducedMotion
                ? { rotateY: initialLeafRotateY }
                : false
            }
            animate={{ rotateY: leafRotateY }}
            transition={
              reducedMotion
                ? { duration: 0.01 }
                : { duration: isSwingingOpen || initialLeafRotateY !== 0 ? 0.56 : 0.32, ease: [0.22, 1, 0.36, 1] }
            }
            style={{
              transformOrigin: 'left center',
              transformStyle: 'preserve-3d',
              backgroundColor: config.wallColorHex,
              backgroundImage:
                'linear-gradient(180deg, rgba(0,0,0,0.22) 0%, rgba(255,255,255,0.03) 26%, rgba(0,0,0,0.08) 100%), repeating-linear-gradient(90deg, rgba(255,255,255,0.045) 0px, rgba(255,255,255,0.045) 1px, rgba(0,0,0,0.13) 1px, rgba(0,0,0,0.13) 7px)',
            }}
            className="relative z-10 flex h-full w-full flex-col items-center justify-center rounded-t-[999px] shadow-[inset_0_4px_14px_rgba(0,0,0,0.32),inset_4px_0_10px_rgba(0,0,0,0.22),inset_-4px_0_10px_rgba(0,0,0,0.22)]"
          >
            {/* Centered Two-Line Brushed Brass Nameplate (Exact Reference Plaque Proportions) */}
            <div className="relative z-10 -translate-y-16 sm:-translate-y-24 w-[76%] max-w-[144px]">
              <div className="relative flex items-center justify-center rounded-[2px] border border-[#6C531B]/65 bg-gradient-to-b from-[#EDE0B2] via-[#CAAF64] to-[#A4863C] px-2.5 py-2 text-center shadow-[0_5px_12px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.7)]">
                <span
                  aria-hidden="true"
                  className="absolute left-1.5 top-1/2 h-1 w-1 -translate-y-1/2 rounded-full bg-[#684E17]/75"
                />
                <span
                  aria-hidden="true"
                  className="absolute right-1.5 top-1/2 h-1 w-1 -translate-y-1/2 rounded-full bg-[#684E17]/75"
                />
                <span className="max-w-[96px] font-mono-tech text-[9.5px] sm:text-[10.5px] font-semibold uppercase tracking-[0.11em] text-[#1A1406] leading-[1.22]">
                  {nameplate}
                </span>
              </div>
            </div>

            {/* Brushed Brass Horizontal Lever Boss + Separate Escutcheon Keyhole */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-3.5 sm:right-4 top-[57%] z-20 flex flex-col items-center gap-2"
            >
              {/* Boss + Lever */}
              <div className="relative flex items-center justify-end">
                <span className="block h-4 w-4 rounded-full border border-[#5D4615]/70 bg-gradient-to-br from-[#F4E6BA] to-[#987932] shadow-sm" />
                <div
                  className={`absolute right-2 h-[6.5px] w-8 sm:w-9 origin-right rounded-full border border-[#6D541D]/55 bg-gradient-to-b from-[#F7ECC8] via-[#CFAF61] to-[#987932] shadow-[0_3px_6px_rgba(0,0,0,0.38)] transition-transform duration-[140ms] ease-out ${
                    isSwingingOpen || isSelected
                      ? '-rotate-[18deg]'
                      : isHoveredCrack
                      ? '-rotate-[14deg]'
                      : 'group-hover:-rotate-[14deg] group-active:-rotate-[18deg]'
                  }`}
                />
              </div>

              {/* Separate Vertical Keyhole Plate */}
              <div className="flex h-6 w-3 items-center justify-center rounded-full border border-[#5D4615]/60 bg-gradient-to-b from-[#EAD79B] via-[#B8974A] to-[#7D6123] shadow-xs">
                <span className="h-2.5 w-1 rounded-full bg-[#1F1604]/90" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.button>
  );
};
