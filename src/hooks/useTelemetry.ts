import { useEffect, useState } from 'react';

export interface TelemetryCommit {
  sha: string;
  timestamp: string;
}

export interface TelemetryDeployment {
  status: 'online' | 'degraded';
  latencyMs: number;
}

export interface TelemetryPayload {
  generatedAt?: string;
  branch?: string;
  commit: TelemetryCommit | null;
  deployments: Record<string, TelemetryDeployment>;
}

let cachedTelemetry: TelemetryPayload | null = null;
let inFlightPromise: Promise<TelemetryPayload | null> | null = null;

async function loadTelemetry(): Promise<TelemetryPayload | null> {
  if (typeof window === 'undefined') return null;
  // Vercel Edge Functions are not mounted on local Vite dev/preview servers
  if (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname === '::1'
  ) {
    return null;
  }
  if (cachedTelemetry) return cachedTelemetry;
  if (inFlightPromise) return inFlightPromise;

  inFlightPromise = fetch('/api/telemetry', {
    method: 'GET',
    headers: { Accept: 'application/json' },
  })
    .then(async (res) => {
      if (!res.ok) return null;
      const contentType = res.headers.get('content-type') || '';
      // Avoid throwing when local Vite dev server returns index.html SPA fallback
      if (!contentType.includes('application/json')) return null;
      const data = (await res.json()) as TelemetryPayload;
      if (!data || typeof data !== 'object') return null;
      cachedTelemetry = data;
      return data;
    })
    .catch(() => null)
    .finally(() => {
      inFlightPromise = null;
    });

  return inFlightPromise;
}

/**
 * Lazily fetches `/api/telemetry` after initial mount with zero console noise
 * when running locally outside Vercel Edge runtime.
 */
export function useTelemetry(): TelemetryPayload | null {
  const [data, setData] = useState<TelemetryPayload | null>(() => cachedTelemetry);

  useEffect(() => {
    if (cachedTelemetry) {
      setData(cachedTelemetry);
      return;
    }

    let cancelled = false;
    const run = () => {
      void loadTelemetry().then((payload) => {
        if (!cancelled && payload) setData(payload);
      });
    };

    const timer = window.setTimeout(run, 1200);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  return data;
}

export function formatRelativeTime(isoTimestamp: string): string {
  const then = Date.parse(isoTimestamp);
  if (Number.isNaN(then)) return 'recently';
  const diffSec = Math.max(0, Math.floor((Date.now() - then) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  const diffMo = Math.floor(diffDay / 30);
  return `${diffMo}mo ago`;
}
