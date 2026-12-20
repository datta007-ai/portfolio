import React, { useEffect, useRef, useState } from 'react';
import type { DisciplineDoorId } from '../../data/portfolioData';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface DisciplineMediaAsset {
  readonly src: string;
  readonly poster: string;
}

export const DISCIPLINE_BACKGROUND_VIDEOS: Record<DisciplineDoorId, DisciplineMediaAsset> = {
  graphic: {
    src: '/videos/graphic-bg.mp4',
    poster: '/videos/graphic-poster.webp',
  },
  uiux: {
    src: '/videos/uiux-bg.mp4',
    poster: '/videos/uiux-poster.webp',
  },
  app: {
    src: '/videos/app-bg.mp4',
    poster: '/videos/app-poster.webp',
  },
  web: {
    src: '/videos/web-bg.mp4',
    poster: '/videos/web-poster.webp',
  },
};

interface NetworkInfoLike {
  saveData?: boolean;
  effectiveType?: string;
}

function isLowPowerOrDataSaver(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: NetworkInfoLike }).connection;
  if (!conn) return false;
  if (conn.saveData) return true;
  return conn.effectiveType === '2g' || conn.effectiveType === 'slow-2g';
}

interface DisciplineBackgroundVideoProps {
  doorId: DisciplineDoorId;
  theme?: 'light' | 'dark';
}

export const DisciplineBackgroundVideo: React.FC<DisciplineBackgroundVideoProps> = ({
  doorId,
  theme = 'light',
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [dataSaver] = useState<boolean>(() => isLowPowerOrDataSaver());
  const [inView, setInView] = useState<boolean>(true);
  const layerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const media = DISCIPLINE_BACKGROUND_VIDEOS[doorId];
  const isDark = theme === 'dark';

  // Pause when scrolled offscreen or hidden
  useEffect(() => {
    const host = layerRef.current;
    if (!host || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.01 }
    );
    io.observe(host);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const syncPlayback = () => {
      const video = videoRef.current;
      if (!video) return;
      if (prefersReducedMotion || dataSaver || !inView || document.hidden) {
        video.pause();
        return;
      }
      const attempt = video.play();
      if (attempt && typeof attempt.catch === 'function') {
        attempt.catch(() => {});
      }
    };

    syncPlayback();
    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      document.removeEventListener('visibilitychange', syncPlayback);
      videoRef.current?.pause();
    };
  }, [prefersReducedMotion, dataSaver, inView, doorId]);

  const gradingFilter = 'saturate(0.28) contrast(1.08) brightness(0.72) hue-rotate(-8deg)';

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      data-discipline-video-bg={doorId}
      data-theme-mode={theme}
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none transition-colors duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
      style={{
        backgroundColor: isDark ? '#07162B' : '#F6F7F4',
      }}
    >
      {/* Static blueprint backdrop when reduced-motion is preferred; poster image on data-saver; muted looping video otherwise */}
      {prefersReducedMotion ? (
        <div
          data-discipline-static-fallback="reduced-motion"
          className="absolute inset-0"
          style={{
            backgroundColor: isDark ? '#07162B' : '#F6F7F4',
            backgroundImage: isDark
              ? 'radial-gradient(64% 52% at 50% 22%, rgba(59, 111, 168, 0.22) 0%, transparent 72%)'
              : 'radial-gradient(64% 52% at 50% 22%, rgba(59, 111, 168, 0.08) 0%, transparent 72%)',
          }}
        />
      ) : dataSaver ? (
        <img
          src={media.poster}
          alt=""
          data-discipline-poster-fallback="data-saver"
          className="absolute inset-0 h-full w-full object-cover pointer-events-none"
          style={{ filter: gradingFilter }}
        />
      ) : (
        <video
          ref={videoRef}
          key={media.src}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster={media.poster}
          className="absolute inset-0 h-full w-full object-cover pointer-events-none motion-reduce:hidden"
          style={{ filter: gradingFilter }}
        >
          <source src={media.src} type="video/mp4" />
        </video>
      )}

      {/* Directional contrast scrim: deep #07162B gradient on dark surfaces, high-opacity Chalk (#F6F7F4) wash on light */}
      {!prefersReducedMotion && (
        <>
          <div
            data-discipline-scrim={theme}
            className="absolute inset-0 pointer-events-none transition-all duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              background: isDark
                ? 'linear-gradient(180deg, rgba(7, 22, 43, 0.78) 0%, rgba(7, 22, 43, 0.64) 55%, rgba(7, 22, 43, 0.88) 100%)'
                : 'rgba(246, 247, 244, 0.86)',
            }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: isDark
                ? 'radial-gradient(64% 52% at 50% 22%, rgba(59, 111, 168, 0.24) 0%, transparent 72%)'
                : 'radial-gradient(64% 52% at 50% 22%, rgba(59, 111, 168, 0.08) 0%, transparent 72%)',
            }}
          />
        </>
      )}
    </div>
  );
};
