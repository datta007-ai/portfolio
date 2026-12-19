import React, { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface PullCordSwitchProps {
  isDark: boolean;
  ariaLabel: string;
  onToggle: () => void;
}

export const PullCordSwitch: React.FC<PullCordSwitchProps> = ({
  isDark,
  ariaLabel,
  onToggle,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [pullY, setPullY] = useState(0);
  const [swayDeg, setSwayDeg] = useState(0);
  const draggingRef = useRef<{ startY: number; active: boolean; maxDelta: number }>({
    startY: 0,
    active: false,
    maxDelta: 0,
  });

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = { startY: e.clientY, active: true, maxDelta: 0 };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current.active) return;
    const dy = Math.max(0, Math.min(48, e.clientY - draggingRef.current.startY));
    draggingRef.current.maxDelta = Math.max(draggingRef.current.maxDelta, dy);
    setPullY(prefersReducedMotion ? 0 : dy);
  };

  const triggerPullFeedback = () => {
    if (!prefersReducedMotion) {
      setPullY(22);
      setSwayDeg(isDark ? -6 : 6);
      window.setTimeout(() => {
        setPullY(0);
        setSwayDeg(0);
      }, 240);
    }
    onToggle();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current.active) return;
    draggingRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer already released
    }

    const draggedDistance = draggingRef.current.maxDelta;
    setPullY(0);

    // Toggle if pulled >= 18px downward OR simple deliberate click (< 6px drag)
    if (draggedDistance >= 18 || draggedDistance < 6) {
      triggerPullFeedback();
    }
  };

  return (
    <div className="no-print fixed right-4 md:right-8 top-14 z-[45] max-h-[38vh] pointer-events-none select-none">
      <motion.button
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label={ariaLabel}
        title={ariaLabel}
        data-no-tactile=""
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerPullFeedback();
          }
        }}
        whileHover={prefersReducedMotion ? undefined : { y: 4 }}
        animate={{
          y: pullY,
          rotate: swayDeg,
        }}
        transition={
          prefersReducedMotion
            ? { duration: 0.05 }
            : { type: 'spring', stiffness: 320, damping: 16 }
        }
        style={{ transformOrigin: 'top center' }}
        className="pointer-events-auto group flex max-h-[36vh] flex-col items-center cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946] rounded-b-full px-1.5 pb-1"
      >
        {/* Top Bracket Eyelet */}
        <span
          aria-hidden="true"
          className="h-1.5 w-3.5 shrink-0 rounded-sm border border-black/25 bg-[#CFC8BA] shadow-xs"
        />

        {/* Braided Twine Cord (stretches gracefully within viewport max-h-[38vh]) */}
        <div
          aria-hidden="true"
          style={{
            height: `min(${Math.round(64 + pullY * 0.45)}px, 22vh)`,
            backgroundImage:
              'repeating-linear-gradient(45deg, #D5CBB8 0px, #D5CBB8 2px, #8E7E63 2px, #8E7E63 4px)',
          }}
          className="w-[3.5px] shrink-0 shadow-[1px_2px_4px_rgba(0,0,0,0.22)] transition-[height] duration-75"
        />

        {/* Brass Collar Ferrules */}
        <span
          aria-hidden="true"
          className="h-1.5 w-2 rounded-full bg-gradient-to-r from-[#D5B76E] via-[#F2E0A6] to-[#9E7D34] shadow-xs"
        />

        {/* Sculpted Walnut Wooden Teardrop Pull Knob */}
        <span
          aria-hidden="true"
          className="relative -mt-0.5 block h-7 w-4 rounded-t-[45%] rounded-b-[65%] border border-[#3E2411]/60 shadow-[0_8px_14px_rgba(0,0,0,0.34),inset_-2px_-3px_5px_rgba(0,0,0,0.35),inset_2px_2px_4px_rgba(243,210,168,0.45)] transition-transform duration-150 group-hover:scale-105"
          style={{
            background: isDark
              ? 'radial-gradient(circle at 35% 30%, #F4C886, #A86A36 60%, #573114 100%)'
              : 'radial-gradient(circle at 35% 30%, #C6864E, #7A4721 62%, #43230C 100%)',
          }}
        >
          {/* Warm glow pinpoint when Studio Dark Mode is ON */}
          {isDark && (
            <span className="absolute inset-x-1 bottom-1 h-1 rounded-full bg-[#FBBF24]/80 blur-[1px]" />
          )}
        </span>
      </motion.button>
    </div>
  );
};
