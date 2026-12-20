import React, { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface RoleFlipbookProps {
  roles: readonly string[];
  className?: string;
  paused?: boolean;
}

const SPIRAL_RINGS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

export const RoleFlipbook: React.FC<RoleFlipbookProps> = ({
  roles,
  className = '',
  paused = false,
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [flipCount, setFlipCount] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion || paused || roles.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % roles.length);
      setFlipCount((c) => c + 1);
    }, 2500);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, paused, roles.length]);

  const handleAdvance = () => {
    setIndex((prev) => (prev + 1) % roles.length);
    setFlipCount((c) => c + 1);
  };

  const currentRole = roles[index] ?? roles[0];
  const counterLabel = `${String(index + 1).padStart(2, '0')} / ${String(roles.length).padStart(2, '0')}`;

  return (
    <div className={`relative select-none ${className}`}>
      <button
        type="button"
        onClick={handleAdvance}
        className="group relative block w-full text-left cursor-pointer focus:outline-none"
      >
        <span className="sr-only">Switch role from </span>
        {/* Reference 3D Tilted Container (rotateX(10deg) rotateY(-9deg)) */}
        <div
          style={{
            perspective: '1000px',
            transform: prefersReducedMotion
              ? undefined
              : 'perspective(900px) rotateX(10deg) rotateY(-9deg)',
          }}
          className="relative transition-transform duration-300 group-hover:scale-[1.015]"
        >
          {/* 12 Metallic Wire Spiral Rings along Top Binding Holes */}
          <div
            aria-hidden="true"
            className="relative z-30 mx-auto -mb-3 flex w-[89%] items-center justify-between px-1"
          >
            {SPIRAL_RINGS.map((ring) => (
              <span
                key={ring}
                className="block h-5 sm:h-6 w-[7px] rounded-full border border-[#737373]/80 bg-gradient-to-b from-[#FFFFFF] via-[#D6D6D6] to-[#6E6E6E]"
              />
            ))}
          </div>

          {/* Dark Easel Stand / Angled Backing behind Stack */}
          <div
            aria-hidden="true"
            style={{
              background: 'linear-gradient(180deg, #3A3A3A 0%, #050505 100%)',
            }}
            className="absolute inset-x-1 top-3 -bottom-3 rounded-2xl shadow-[0_22px_38px_-10px_rgba(26,24,24,0.45)]"
          />

          {/* Stacked Paper Edges */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0.5 top-2 -bottom-1.5 rounded-2xl border border-black/15 bg-[#E6E2DC]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-1 -bottom-0.5 rounded-2xl border border-black/12 bg-[#F1EEE9]"
          />

          {/* Flipping Top Paper Leaf (CSS 3D compositor flip, zero Framer Motion boot cost) */}
          <div
            key={`${flipCount}-${currentRole}`}
            style={{
              transformOrigin: 'top center',
              backfaceVisibility: 'hidden',
            }}
            className={`relative z-10 flex min-h-[82px] sm:min-h-[104px] flex-col justify-between rounded-2xl border border-black/12 bg-[#FAF8F5] px-5 sm:px-6 pt-5 pb-3 shadow-[0_8px_18px_rgba(26,24,24,0.12)] ${
              !prefersReducedMotion && flipCount > 0 ? 'role-flipbook-enter' : ''
            }`}
          >
            {/* Binding Hole Dots */}
            <div
              aria-hidden="true"
              className="flex items-center justify-between px-0.5 opacity-25"
            >
              {SPIRAL_RINGS.map((slot) => (
                <span key={slot} className="h-1.5 w-1.5 rounded-full bg-[#1A1818]" />
              ))}
            </div>

            <div className="mt-1.5 flex items-end justify-between gap-2">
              <span className="font-display text-xl sm:text-[27px] lg:text-[31px] font-bold tracking-[-0.03em] text-[#1A1818] leading-none whitespace-nowrap">
                {currentRole}
              </span>
              <span
                aria-hidden="true"
                className="shrink-0 font-mono-tech text-[10px] sm:text-[11px] tracking-[0.12em] text-[#6B6060]"
              >
                {counterLabel}
              </span>
            </div>
          </div>
        </div>
      </button>
    </div>
  );
};
