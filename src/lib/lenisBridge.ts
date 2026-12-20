type VelocityListener = (velocity: number) => void;

let currentVelocity = 0;
const listeners = new Set<VelocityListener>();

/**
 * Publishes Lenis scroll velocity from App's single GSAP-synced Lenis loop.
 * Subscribers use gsap.quickTo without registering extra rAF timers.
 */
export function publishLenisVelocity(velocity: number): void {
  const normalized = Math.abs(velocity) < 0.04 ? 0 : velocity;
  if (normalized === currentVelocity && normalized === 0) return;
  currentVelocity = normalized;
  listeners.forEach((fn) => fn(normalized));
}

export function getLenisVelocity(): number {
  return currentVelocity;
}

export function subscribeLenisVelocity(fn: VelocityListener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
