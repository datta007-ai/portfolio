import { useEffect, useState } from 'react';

export type ReferrerSource =
  | 'LinkedIn'
  | 'GitHub'
  | 'Figma'
  | 'Referral'
  | 'Search'
  | 'Other';

export function useReferrerSource(): {
  detectedSource: ReferrerSource | null;
  source: ReferrerSource;
  setSource: (next: ReferrerSource) => void;
} {
  const [detectedSource, setDetectedSource] = useState<ReferrerSource | null>(null);
  const [source, setSource] = useState<ReferrerSource>('LinkedIn');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const refParam = (params.get('ref') || params.get('utm_source') || '')
      .trim()
      .toLowerCase();
    const docRef = (document.referrer || '').toLowerCase();
    const signal = `${refParam} ${docRef}`;

    let match: ReferrerSource | null = null;
    if (signal.includes('linkedin')) match = 'LinkedIn';
    else if (signal.includes('github')) match = 'GitHub';
    else if (signal.includes('figma')) match = 'Figma';
    else if (
      signal.includes('google.') ||
      signal.includes('bing.') ||
      refParam === 'google' ||
      refParam === 'bing' ||
      refParam === 'search'
    ) {
      match = 'Search';
    }

    if (match) {
      setDetectedSource(match);
      setSource(match);
    }
  }, []);

  return { detectedSource, source, setSource };
}
