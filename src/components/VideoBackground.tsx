import React, { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export const HERO_AMBIENT_VIDEO_SRC =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260809_012548_ef22562c-c0ae-4816-ad9d-f8922af4e6a7.mp4';

interface VideoBackgroundProps {
  mode?: 'fixed' | 'hero';
  scrimClassName?: string;
  videoClassName?: string;
  paused?: boolean;
}

export const VideoBackground: React.FC<VideoBackgroundProps> = ({
  mode = 'hero',
  scrimClassName = 'bg-black/35',
  videoClassName = '',
  paused = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const positionClass = mode === 'fixed' ? 'fixed inset-0' : 'absolute inset-0';

  useEffect(() => {
    const syncPlayback = () => {
      const el = videoRef.current;
      if (!el) return;
      if (prefersReducedMotion || paused || document.hidden) {
        el.pause();
        return;
      }
      const playAttempt = el.play();
      if (playAttempt && typeof playAttempt.catch === 'function') {
        playAttempt.catch(() => {});
      }
    };

    syncPlayback();
    document.addEventListener('visibilitychange', syncPlayback);
    return () => document.removeEventListener('visibilitychange', syncPlayback);
  }, [prefersReducedMotion, paused]);

  return (
    <div
      aria-hidden="true"
      data-video-background={mode}
      className={`${positionClass} z-0 overflow-hidden bg-transparent motion-reduce:bg-[var(--bg)] pointer-events-none select-none`}
    >
      <video
        ref={videoRef}
        className={`bg-video-layer__media absolute inset-0 h-full w-full object-cover pointer-events-none motion-reduce:hidden ${videoClassName}`}
        autoPlay={!prefersReducedMotion}
        muted
        loop
        playsInline
        preload="metadata"
      >
        <source src={HERO_AMBIENT_VIDEO_SRC} type="video/mp4" />
      </video>
      <div className={`absolute inset-0 pointer-events-none ${scrimClassName}`} />
    </div>
  );
};
