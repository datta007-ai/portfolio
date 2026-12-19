import { Transition } from 'framer-motion';

/**
 * 10 Motion Principles — Reusable Transitions & Physics Presets
 * Tuned for the #F5F4F0 / #0F172A / #1D4ED8 architectural stage.
 */

// 01. Squash & Stretch
export const SQUASH_STRETCH_PRESS = {
  scaleX: 1.12,
  scaleY: 0.86,
};

export const SQUASH_STRETCH_SPRING: Transition = {
  type: 'spring',
  stiffness: 520,
  damping: 20,
  mass: 0.65,
};

// 02. Anticipation / Wind-up
export const ANTICIPATION_WINDUP_MS = 90;

export const ANTICIPATION_POSE = {
  y: 3,
  scale: 0.95,
};

// 04. Pose to Pose
export const POSE_SPRING: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 26,
};

// 05. Follow Through
export const FOLLOW_THROUGH_DELAY_SEC = 0.045; // 45ms lag behind parent element

// 06. Slow In, Slow Out
export const SLOW_IN_OUT_EASE = [0.22, 1, 0.36, 1] as const;

export const MODAL_TRANSITION: Transition = {
  duration: 0.36,
  ease: SLOW_IN_OUT_EASE,
};

// 07. Moving in Arcs (curved parabolic launch from clicked dock/folder)
export interface LaunchOriginOffset {
  x: number;
  y: number;
}

export function buildArcWindowVariants(
  origin: LaunchOriginOffset | null | undefined,
  reducedMotion: boolean,
  restX = 0,
  restY = 0
) {
  if (reducedMotion) {
    return {
      initial: { opacity: 0, x: restX, y: restY },
      animate: { opacity: 1, x: restX, y: restY, transition: { duration: 0.12 } },
      exit: { opacity: 0, x: restX, y: restY, transition: { duration: 0.1 } },
    };
  }

  const dx = origin ? origin.x : restX;
  const dy = origin ? origin.y : restY + 42;
  const arcPeakY = Math.min(dy, restY) - 42;

  return {
    initial: {
      opacity: 0,
      scale: 0.84,
      x: dx,
      y: dy,
    },
    animate: {
      opacity: 1,
      scale: 1,
      x: [dx, dx * 0.38 + restX * 0.62, restX],
      y: [dy, arcPeakY, restY],
      transition: {
        duration: 0.42,
        times: [0, 0.48, 1],
        ease: SLOW_IN_OUT_EASE,
      },
    },
    exit: {
      opacity: 0,
      scale: 0.94,
      x: restX + (dx - restX) * 0.25,
      y: restY + (dy - restY) * 0.28,
      transition: {
        duration: 0.2,
        ease: SLOW_IN_OUT_EASE,
      },
    },
  };
}

// 09. Snappy Timing (140ms - 180ms)
export const SNAPPY_TRANSITION: Transition = {
  duration: 0.16,
  ease: SLOW_IN_OUT_EASE,
};

// 10. Exaggerated Feedback
export const EXAGGERATED_POP_SCALE = [1, 1.14, 1];
export const EXAGGERATED_TRANSITION: Transition = {
  duration: 0.34,
  times: [0, 0.45, 1],
  ease: SLOW_IN_OUT_EASE,
};
