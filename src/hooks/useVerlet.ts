import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createVerletChain,
  resizeVerletChain,
  stepVerletChain,
  triggerVerletDrop,
  VerletChainState,
} from '../lib/verlet';

interface UseVerletOptions {
  reducedMotion: boolean;
  onPullOpen: () => void;
  onFirstDrag?: () => void;
}

const RIBBON_SEGMENTS = ['DATTA', 'AYYAGARI', 'UI/UX', 'DATA', 'AI', 'BUILD', 'DATTA', 'AYYAGARI'] as const;

function drawRibbonAndClip(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: VerletChainState
) {
  const { points } = state;
  ctx.clearRect(0, 0, w, h);

  if (!state.dropped && !state.retracting) return;

  const ribbonHalfWidth = 14; // ~28px wide ribbon

  // Left & right ribbon edge vertices along tangent normals
  const leftEdge: { x: number; y: number }[] = [];
  const rightEdge: { x: number; y: number }[] = [];

  for (let i = 0; i < points.length; i++) {
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    const tx = next.x - prev.x;
    const ty = next.y - prev.y;
    const len = Math.hypot(tx, ty) || 1;
    const nx = -ty / len;
    const ny = tx / len;

    leftEdge.push({
      x: points[i].x + nx * ribbonHalfWidth,
      y: points[i].y + ny * ribbonHalfWidth,
    });
    rightEdge.push({
      x: points[i].x - nx * ribbonHalfWidth,
      y: points[i].y - ny * ribbonHalfWidth,
    });
  }

  // Subtle ribbon shadow underneath
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(leftEdge[0].x + 4, leftEdge[0].y + 2);
  for (let i = 1; i < leftEdge.length; i++) {
    ctx.lineTo(leftEdge[i].x + 4, leftEdge[i].y + 2);
  }
  for (let i = rightEdge.length - 1; i >= 0; i--) {
    ctx.lineTo(rightEdge[i].x + 4, rightEdge[i].y + 2);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(17, 17, 17, 0.08)';
  ctx.fill();
  ctx.restore();

  // Cream-white ribbon quad polygon strip + subtle stitched border
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(leftEdge[0].x, leftEdge[0].y);
  for (let i = 1; i < leftEdge.length; i++) {
    ctx.lineTo(leftEdge[i].x, leftEdge[i].y);
  }
  for (let i = rightEdge.length - 1; i >= 0; i--) {
    ctx.lineTo(rightEdge[i].x, rightEdge[i].y);
  }
  ctx.closePath();
  ctx.fillStyle = '#F7F5EE';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(17, 17, 17, 0.16)';
  ctx.stroke();

  // Clip text cleanly inside the quad strip and stamp segment runs along tangents (1 draw call per segment)
  ctx.clip();
  ctx.font = '500 9px "DM Mono", ui-monospace, monospace';
  ctx.fillStyle = '#111111';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    const segDx = p2.x - p1.x;
    const segDy = p2.y - p1.y;
    const segLen = Math.hypot(segDx, segDy);
    if (segLen < 8) continue;

    const ang = Math.atan2(segDy, segDx);
    const mx = (p1.x + p2.x) * 0.5;
    const my = (p1.y + p2.y) * 0.5;
    const label = RIBBON_SEGMENTS[i % RIBBON_SEGMENTS.length];
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(ang);
    ctx.fillText(label, 0, 0);
    ctx.restore();
  }
  ctx.restore();

  // Brushed metal clip + split ring at the last point
  const tip = points[points.length - 1];
  const prevTip = points[points.length - 2];
  const clipAngle = Math.atan2(tip.x - prevTip.x, tip.y - prevTip.y);

  ctx.save();
  ctx.translate(tip.x, tip.y);
  ctx.rotate(-clipAngle);

  // Top metallic collar clamp
  ctx.fillStyle = '#E5E3DC';
  ctx.strokeStyle = 'rgba(17, 17, 17, 0.28)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-14, -7, 28, 13, 3);
  ctx.fill();
  ctx.stroke();

  // Rivet dots on clamp
  ctx.fillStyle = '#888680';
  ctx.beginPath();
  ctx.arc(-7, -0.5, 1.5, 0, Math.PI * 2);
  ctx.arc(7, -0.5, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Lower silver wire keyring loop into the card slot
  ctx.strokeStyle = '#6E6D68';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-5.5, 5, 11, 13, 4);
  ctx.stroke();
  ctx.restore();
}

export function useVerlet({ reducedMotion, onPullOpen, onFirstDrag }: UseVerletOptions) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const chainRef = useRef<VerletChainState | null>(null);
  const dragPointerIdRef = useRef<number | null>(null);
  const dragOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pointerDownStartRef = useRef<{ x: number; y: number } | null>(null);
  const didDragMoveRef = useRef(false);
  const viewportSizeRef = useRef<{ w: number; h: number }>({ w: 1280, h: 720 });
  const needsClearRef = useRef(false);
  const holoElRef = useRef<HTMLElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [pullProgress, setPullProgress] = useState(0);

  // Sync canvas dimensions & init chain once
  const syncCanvasDpr = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    viewportSizeRef.current = { w, h };
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (!chainRef.current) {
      chainRef.current = createVerletChain(w, h);
    } else {
      resizeVerletChain(chainRef.current, w, h);
    }
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (chainRef.current) {
        syncCanvasDpr();
      }
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [syncCanvasDpr]);

  const startDrop = useCallback(() => {
    if (!chainRef.current) {
      syncCanvasDpr();
    }
    if (chainRef.current) {
      triggerVerletDrop(chainRef.current);
    }
  }, [syncCanvasDpr]);

  const triggerWhipExit = useCallback(() => {
    if (!chainRef.current) return;
    chainRef.current.retracting = true;
    chainRef.current.dragging = false;
    setIsDragging(false);
  }, []);

  // External programmatic drag (for 5000ms "Datta" auto-pull cursor)
  const setProgrammaticDrag = useCallback((active: boolean, x: number, y: number) => {
    const state = chainRef.current;
    if (!state) return;
    state.dragging = active;
    state.dragX = x;
    state.dragY = y;
    if (!active) {
      setIsDragging(false);
    }
  }, []);

  const getTipWorldPosition = useCallback((): { x: number; y: number } => {
    const state = chainRef.current;
    if (!state) return { x: window.innerWidth / 2, y: 260 };
    const tip = state.points[state.points.length - 1];
    return { x: tip.x, y: tip.y };
  }, []);

  const getOpenThresholdPx = useCallback((): number => {
    if (typeof window === 'undefined') return 140;
    return window.innerWidth < 640 ? 110 : 140;
  }, []);

  // Ticked strictly once per frame by IntroGate's single shared rAF ticker
  const tickFrame = useCallback((dtSeconds: number) => {
    if (reducedMotion || document.hidden) return;
    const state = chainRef.current;
    const canvas = canvasRef.current;
    if (!state || !canvas) return;

    if (!state.dropped && !state.retracting) {
      if (needsClearRef.current) {
        needsClearRef.current = false;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, viewportSizeRef.current.w, viewportSizeRef.current.h);
        }
      }
      return;
    }

    needsClearRef.current = true;
    stepVerletChain(state, dtSeconds);

    const ctx = canvas.getContext('2d');
    if (ctx) {
      drawRibbonAndClip(ctx, viewportSizeRef.current.w, viewportSizeRef.current.h, state);
    }

    const card = cardRef.current;
    if (card && (state.dropped || state.retracting)) {
      const tip = state.points[state.points.length - 1];
      const rotateYDeg = Math.max(-14, Math.min(14, state.angularVelocity * 0.14));
      const rotateXDeg = state.dragging ? -4 : 0;

      card.style.transform = `translate3d(${tip.x.toFixed(1)}px, ${(tip.y + 13).toFixed(1)}px, 0) translate(-50%, 0) rotate(${state.cardAngleDeg.toFixed(2)}deg) rotateY(${rotateYDeg.toFixed(2)}deg) rotateX(${rotateXDeg}deg)`;
      const holoEl =
        holoElRef.current ??
        (holoElRef.current = card.querySelector<HTMLElement>('[data-holo-foil]'));
      if (holoEl) {
        const tx = ((rotateYDeg / 14) * 26).toFixed(1);
        const ty = ((state.cardAngleDeg / 28) * 20).toFixed(1);
        holoEl.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      }

      if (state.dragging && !state.retracting) {
        const threshold = viewportSizeRef.current.w < 640 ? 110 : 140;
        const delta = Math.max(0, tip.y - state.restTipY);
        const nextPct = Math.min(100, Math.round(((delta / threshold) * 100) / 10) * 10);
        setPullProgress((prev) => (prev === nextPct ? prev : nextPct));
      } else {
        setPullProgress((prev) => (prev === 0 ? prev : 0));
      }
    }
  }, [reducedMotion]);

  // Pointer capture handlers on the DOM ID card
  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (reducedMotion) return;
      const state = chainRef.current;
      if (!state || state.retracting) return;

      onFirstDrag?.();
      e.currentTarget.setPointerCapture(e.pointerId);
      dragPointerIdRef.current = e.pointerId;
      pointerDownStartRef.current = { x: e.clientX, y: e.clientY };
      didDragMoveRef.current = false;

      const tip = state.points[state.points.length - 1];
      dragOffsetRef.current = { x: tip.x - e.clientX, y: tip.y - e.clientY };
      state.dragging = true;
      state.dragX = tip.x;
      state.dragY = tip.y;
      setIsDragging(true);
    },
    [reducedMotion, onFirstDrag]
  );

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const state = chainRef.current;
    if (!state || !state.dragging || dragPointerIdRef.current !== e.pointerId) return;

    if (pointerDownStartRef.current) {
      const moved = Math.hypot(
        e.clientX - pointerDownStartRef.current.x,
        e.clientY - pointerDownStartRef.current.y
      );
      if (moved > 5) {
        didDragMoveRef.current = true;
      }
    }

    state.dragX = e.clientX + dragOffsetRef.current.x;
    state.dragY = e.clientY + dragOffsetRef.current.y;
  }, []);

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>): boolean => {
      const state = chainRef.current;
      if (dragPointerIdRef.current === e.pointerId && e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      dragPointerIdRef.current = null;
      const wasClick = !didDragMoveRef.current;

      if (state && state.dragging) {
        state.dragging = false;
        setIsDragging(false);

        const tip = state.points[state.points.length - 1];
        const pullDelta = tip.y - state.restTipY;
        const threshold = getOpenThresholdPx();
        if (pullDelta >= threshold) {
          onPullOpen();
        }
      }
      return wasClick;
    },
    [getOpenThresholdPx, onPullOpen]
  );

  return {
    canvasRef,
    cardRef,
    chainRef,
    isDragging,
    pullProgress,
    startDrop,
    triggerWhipExit,
    setProgrammaticDrag,
    getTipWorldPosition,
    getOpenThresholdPx,
    tickFrame,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  };
}
