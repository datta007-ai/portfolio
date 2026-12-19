// ============================================================================
// Pure Verlet Rope Physics Chain (1/120s fixed timestep accumulator)
// ============================================================================

export interface VerletPoint {
  x: number;
  y: number;
  oldX: number;
  oldY: number;
}

export interface VerletConfig {
  pointCount: number;
  segmentLength: number;
  anchorX: number;
  anchorY: number;
  gravity: number; // 2200 px/s^2
  damping: number; // 0.992
  iterations: number; // 8
}

export interface VerletChainState {
  config: VerletConfig;
  points: VerletPoint[];
  accumulator: number;
  dragging: boolean;
  dragX: number;
  dragY: number;
  retracting: boolean;
  dropped: boolean;
  restTipY: number;
  cardAngleDeg: number;
  angularVelocity: number;
}

export const VERLET_FIXED_DT = 1 / 120;

export function createVerletChain(viewportW: number, viewportH: number): VerletChainState {
  const isMobile = viewportW < 640;
  const pointCount = isMobile ? 10 : 14;
  const segmentLength = 22;
  const strapLen = (pointCount - 1) * segmentLength;
  const anchorX = viewportW / 2;
  // Anchored above top edge so tag starts above screen & hangs smoothly centered at rest
  const anchorY = isMobile
    ? Math.max(-54, Math.round(viewportH * 0.16 - strapLen))
    : Math.max(-44, Math.round(viewportH * 0.24 - strapLen));

  const points: VerletPoint[] = [];
  for (let i = 0; i < pointCount; i++) {
    // Initially coiled/held above viewport until the 800ms drop trigger
    const y = -360 - (pointCount - 1 - i) * 6;
    const x = anchorX + (i === 0 ? 0 : Math.sin(i * 0.4) * 18);
    points.push({
      x,
      y,
      oldX: x,
      oldY: y,
    });
  }

  return {
    config: {
      pointCount,
      segmentLength,
      anchorX,
      anchorY,
      gravity: 2200,
      damping: 0.992,
      iterations: 8,
    },
    points,
    accumulator: 0,
    dragging: false,
    dragX: anchorX,
    dragY: anchorY + strapLen,
    retracting: false,
    dropped: false,
    restTipY: anchorY + strapLen,
    cardAngleDeg: 0,
    angularVelocity: 0,
  };
}

export function resizeVerletChain(
  state: VerletChainState,
  viewportW: number,
  viewportH: number
): void {
  const isMobile = viewportW < 640;
  const strapLen = (state.config.pointCount - 1) * state.config.segmentLength;
  const oldAnchorX = state.config.anchorX;
  const newAnchorX = viewportW / 2;
  const newAnchorY = isMobile
    ? Math.max(-54, Math.round(viewportH * 0.16 - strapLen))
    : Math.max(-44, Math.round(viewportH * 0.24 - strapLen));

  const dx = newAnchorX - oldAnchorX;
  for (const pt of state.points) {
    pt.x += dx;
    pt.oldX += dx;
  }

  state.config.anchorX = newAnchorX;
  state.config.anchorY = newAnchorY;
  state.restTipY = newAnchorY + strapLen;
}

export function triggerVerletDrop(state: VerletChainState): void {
  if (state.dropped) return;
  state.dropped = true;
  const { anchorX, anchorY, pointCount } = state.config;
  for (let i = 0; i < pointCount; i++) {
    const pt = state.points[i];
    const spreadX = Math.sin(i * 0.45) * 26 + i * 2.4;
    const startY = anchorY - 220 + i * 14;
    pt.x = anchorX + spreadX;
    pt.y = startY;
    pt.oldX = pt.x - 1.2;
    pt.oldY = pt.y;
  }
}

export function stepVerletChain(state: VerletChainState, dtSeconds: number): void {
  if (!state.dropped && !state.retracting) return;

  const clampedDt = Math.min(Math.max(dtSeconds, 0), 0.05);
  state.accumulator += clampedDt;

  const { config, points } = state;
  const dtSq = VERLET_FIXED_DT * VERLET_FIXED_DT;

  while (state.accumulator >= VERLET_FIXED_DT) {
    state.accumulator -= VERLET_FIXED_DT;

    if (state.retracting) {
      config.anchorY -= 1600 * VERLET_FIXED_DT;
    }

    const gY = state.retracting ? -400 : config.gravity;

    // Verlet integration
    for (let i = 1; i < points.length; i++) {
      const p = points[i];
      if (state.dragging && i === points.length - 1) {
        p.oldX = p.x;
        p.oldY = p.y;
        p.x = state.dragX;
        p.y = state.dragY;
        continue;
      }

      const vx = (p.x - p.oldX) * config.damping;
      const vy = (p.y - p.oldY) * config.damping;

      p.oldX = p.x;
      p.oldY = p.y;

      const weight = i === points.length - 1 ? 1.22 : 1;
      p.x += vx;
      p.y += vy + gY * weight * dtSq;
    }

    // Relaxation constraint pass (8 iterations)
    for (let iter = 0; iter < config.iterations; iter++) {
      points[0].x = config.anchorX;
      points[0].y = config.anchorY;

      for (let i = 0; i < points.length - 1; i++) {
        const p1 = points[i];
        const p2 = points[i + 1];

        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const dist = Math.hypot(dx, dy) || 0.0001;

        // While dragging last point stretched, distribute gentle elasticity along upper links
        const targetDist = state.dragging
          ? config.segmentLength * 1.18
          : config.segmentLength;

        const diff = (targetDist - dist) / dist;

        if (i === 0) {
          p2.x += dx * diff;
          p2.y += dy * diff;
        } else if (state.dragging && i + 1 === points.length - 1) {
          p1.x -= dx * diff;
          p1.y -= dy * diff;
        } else {
          p1.x -= dx * diff * 0.5;
          p1.y -= dy * diff * 0.5;
          p2.x += dx * diff * 0.5;
          p2.y += dy * diff * 0.5;
        }
      }

      if (state.dragging) {
        const last = points[points.length - 1];
        last.x = state.dragX;
        last.y = state.dragY;
      }
    }

    // Update smooth angular velocity & card swing angle
    const tip = points[points.length - 1];
    const prev = points[points.length - 2];
    const rawRad = Math.atan2(tip.x - prev.x, tip.y - prev.y);
    const targetDeg = Math.max(-28, Math.min(28, -(rawRad * 180) / Math.PI * 1.15));
    const prevAngle = state.cardAngleDeg;
    state.cardAngleDeg += (targetDeg - state.cardAngleDeg) * 0.2;
    const rawAngVel = (state.cardAngleDeg - prevAngle) / VERLET_FIXED_DT;
    state.angularVelocity += (rawAngVel - state.angularVelocity) * 0.15;
  }
}
