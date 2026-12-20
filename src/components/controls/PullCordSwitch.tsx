import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface PullCordSwitchProps {
  isDark: boolean;
  overDark?: boolean;
  ariaLabel: string;
  onToggle: () => void;
}

const REST_CORD_PX = 76;
const MAX_PULL_PX = 34;
const TRIGGER_PULL_PX = 18;

/**
 * Top-anchored pendulum pull-cord switch driven through GSAP's shared ticker.
 * Maintains natural cord proportions with damped free pendulum swing,
 * pointer pull-to-toggle support, and static reduced-motion fallback.
 */
export const PullCordSwitch: React.FC<PullCordSwitchProps> = ({
  isDark,
  overDark = false,
  ariaLabel,
  onToggle,
}) => {
  const lightCord = isDark || overDark;
  const prefersReducedMotion = usePrefersReducedMotion();
  const rigRef = useRef<HTMLButtonElement | null>(null);
  const cordRef = useRef<HTMLDivElement | null>(null);

  const physicsRef = useRef({
    angle: 0,
    angVel: 0,
    pullY: 0,
    targetPullY: 0,
    dragging: false,
    startX: 0,
    startY: 0,
    maxDeltaY: 0,
  });

  useEffect(() => {
    const rigEl = rigRef.current;
    const cordEl = cordRef.current;
    if (!rigEl || !cordEl) return;

    if (prefersReducedMotion) {
      physicsRef.current.angle = 0;
      physicsRef.current.angVel = 0;
      physicsRef.current.pullY = 0;
      gsap.set(rigEl, { rotation: 0, scaleX: 1, scaleY: 1 });
      cordEl.style.height = `${REST_CORD_PX}px`;
      return;
    }

    const tick = () => {
      const p = physicsRef.current;
      // Spring-damped pendulum physics (arc swing + follow-through)
      const springK = 0.095;
      const damping = 0.9;
      if (!p.dragging) {
        p.angVel += -springK * p.angle;
        p.angVel *= damping;
        p.angle += p.angVel;
        if (Math.abs(p.angle) < 0.02 && Math.abs(p.angVel) < 0.02) {
          p.angle = 0;
          p.angVel = 0;
        }
      }

      p.pullY += (p.targetPullY - p.pullY) * 0.24;
      if (!p.dragging && Math.abs(p.pullY) < 0.08 && p.targetPullY === 0) {
        p.pullY = 0;
      }

      const stretchRatio = Math.min(1.04, 1 + p.pullY * 0.0011);
      const squashRatio = Math.max(0.96, 1 - p.pullY * 0.0009);

      gsap.set(rigEl, {
        rotation: p.angle,
        scaleY: stretchRatio,
        scaleX: squashRatio,
      });
      cordEl.style.height = `${Math.round(REST_CORD_PX + p.pullY)}px`;
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
    };
  }, [prefersReducedMotion]);

  const triggerToggle = (direction = 1) => {
    const p = physicsRef.current;
    if (!prefersReducedMotion) {
      // Anticipation impulse + damped pendulum follow-through
      p.targetPullY = 18;
      p.angVel += direction * 2.1;
      gsap.delayedCall(0.11, () => {
        p.targetPullY = 0;
      });
    }
    onToggle();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = physicsRef.current;
    p.dragging = true;
    p.startX = e.clientX;
    p.startY = e.clientY;
    p.maxDeltaY = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const p = physicsRef.current;
    if (!p.dragging) return;
    const dy = Math.max(0, Math.min(MAX_PULL_PX, e.clientY - p.startY));
    const dx = Math.max(-28, Math.min(28, e.clientX - p.startX));
    p.maxDeltaY = Math.max(p.maxDeltaY, dy);
    if (!prefersReducedMotion) {
      p.targetPullY = dy;
      p.angle = -dx * 0.28;
      p.angVel = 0;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const p = physicsRef.current;
    if (!p.dragging) return;
    p.dragging = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer already released
    }

    const draggedDistance = p.maxDeltaY;
    const releaseDir = isDark ? -1 : 1;
    p.targetPullY = 0;

    if (draggedDistance >= TRIGGER_PULL_PX || draggedDistance < 6) {
      triggerToggle(releaseDir);
    } else if (!prefersReducedMotion) {
      p.angVel += releaseDir * 1.1;
    }
  };

  return (
    <div className="no-print fixed right-4 md:right-8 top-0 z-[45] max-h-[34vh] pointer-events-none select-none">
      {/* Flush Top Mounting Bracket (zero floating gap) */}
      <div
        aria-hidden="true"
        className="mx-auto h-1.5 w-6 rounded-b-sm border-x border-b border-black/25 bg-[#2A2A28] shadow-xs"
      />
      <button
        ref={rigRef}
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
            triggerToggle(isDark ? -1 : 1);
          }
        }}
        style={{ transformOrigin: '50% 0%' }}
        className="pointer-events-auto group flex flex-col items-center cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)] rounded-b-full px-1.5 pb-1 will-change-transform"
      >
        {/* Top Eyelet */}
        <span
          aria-hidden="true"
          className="h-1.5 w-2 rounded-b-xs border-x border-b border-black/30 bg-[#CFCBC2]"
        />

        {/* Natural-Length Braided Cord */}
        <div
          ref={cordRef}
          aria-hidden="true"
          style={{
            height: `${REST_CORD_PX}px`,
            backgroundImage: lightCord
              ? 'repeating-linear-gradient(45deg, #F4F4F2 0px, #F4F4F2 2px, #B8B5AE 2px, #B8B5AE 4px)'
              : 'repeating-linear-gradient(45deg, #D5CBB8 0px, #D5CBB8 2px, #8E8473 2px, #8E8473 4px)',
          }}
          className="w-[3px] shrink-0 shadow-[1px_2px_4px_rgba(0,0,0,0.2)]"
        />

        {/* Metallic Ferrule */}
        <span
          aria-hidden="true"
          className="h-1.5 w-2 rounded-full bg-gradient-to-r from-[#8E8E89] via-[#E5E5E0] to-[#52524E] shadow-xs"
        />

        {/* Sculpted Walnut/Charcoal Teardrop Pull Knob */}
        <span
          aria-hidden="true"
          className={`relative -mt-0.5 block h-7 w-4 rounded-t-[45%] rounded-b-[65%] border shadow-[0_8px_14px_rgba(0,0,0,0.32),inset_-2px_-3px_5px_rgba(0,0,0,0.35),inset_2px_2px_4px_rgba(255,255,255,0.28)] transition-transform duration-150 group-hover:scale-105 ${
            lightCord ? 'border-white/50' : 'border-black/45'
          }`}
          style={{
            background: lightCord
              ? 'radial-gradient(circle at 35% 30%, #FFFFFF, #D4D4CE 58%, #7A7A76 100%)'
              : 'radial-gradient(circle at 35% 30%, #52524E, #222220 62%, #0D0D0D 100%)',
          }}
        />
      </button>
    </div>
  );
};
