import React from 'react';
import { LanguageMode } from '../data/translations';

interface MockupScreenProps {
  theme: 'fintech' | 'transit';
  lang: LanguageMode;
}

export const MockupScreen: React.FC<MockupScreenProps> = ({ theme, lang }) => {
  const isJa = lang === 'ja';

  if (theme === 'fintech') {
    return (
      <div className="relative flex h-full w-full flex-col justify-between border border-[var(--border)] bg-[var(--surface-subtle)] p-3 text-[var(--ink)]">
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-[var(--ink)]" aria-hidden="true" />
            <span className="font-mono-tech text-[10px] font-medium uppercase tracking-wider text-[var(--ink)]">
              SEC EDGAR // XBRL 10-K
            </span>
          </div>
          <span className="rounded-[2px] border border-[var(--ink)]/30 bg-[var(--ink)]/10 px-2 py-0.5 font-mono-tech text-[9px] font-semibold text-[var(--ink)]">
            {isJa ? '貸借一致 $0.00' : 'BS CHECK $0.00'}
          </span>
        </div>

        <div className="my-2 grid grid-cols-12 gap-2 flex-1">
          <div className="col-span-5 flex flex-col justify-between border border-[var(--border)] bg-[var(--surface-card)] p-2">
            <span className="font-mono-tech text-[8.5px] uppercase tracking-wider text-[var(--mute)]">
              {isJa ? '連動3表モデル (5Y)' : '5Y 3-STATEMENT'}
            </span>
            <div className="space-y-1.5 font-mono-tech text-[9px]">
              <div className="flex justify-between">
                <span className="text-[var(--mute)]">WACC (CAPM)</span>
                <span className="font-semibold text-[var(--ink)]">8.42%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--mute)]">FRED 10Y</span>
                <span className="font-semibold text-[var(--ink)]">4.18%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--mute)]">EV/EBITDA</span>
                <span className="font-semibold text-[var(--ink)]">14.6x</span>
              </div>
            </div>
          </div>

          <div className="col-span-7 flex flex-col justify-between border border-[var(--border)] bg-[var(--surface-card)] p-2">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[8.5px] uppercase tracking-wider text-[var(--mute)]">
                {isJa ? 'モンテカルロ分布' : 'MONTE CARLO // REVERSE DCF'}
              </span>
              <span className="font-mono-tech text-[8.5px] font-medium text-[var(--ink)]">50+ TESTS</span>
            </div>

            <svg viewBox="0 0 220 58" className="w-full h-12" aria-hidden="true">
              {[12, 22, 34, 48, 52, 42, 29, 17, 9].map((h, i) => (
                <rect
                  key={i}
                  x={10 + i * 22}
                  y={54 - h}
                  width="14"
                  height={h}
                  rx="1"
                  fill={i >= 3 && i <= 5 ? 'var(--ink)' : 'var(--border)'}
                />
              ))}
              <line x1="120" y1="2" x2="120" y2="56" stroke="var(--ink)" strokeWidth="1.5" strokeDasharray="3 2" />
            </svg>
          </div>
        </div>

        <div className="flex items-center justify-between font-mono-tech text-[9px] text-[var(--mute)]">
          <span>Finnhub Live · Neon PostgreSQL</span>
          <span className="font-medium text-[var(--ink)]">FastAPI + .xlsx Export</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col justify-between border border-[var(--border)] bg-[var(--surface-card)] p-3 text-[var(--ink)]">
      <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[var(--ink)]" aria-hidden="true" />
          <span className="font-mono-tech text-[10px] font-medium uppercase tracking-wider text-[var(--ink)]">
            KRISHNA CORRIDOR // 7 ENGINES
          </span>
        </div>
        <span className="rounded-[2px] border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-0.5 font-mono-tech text-[9px] font-semibold text-[var(--ink)]">
          -34% STATES
        </span>
      </div>

      <svg viewBox="0 0 320 96" className="my-1.5 w-full h-24" aria-hidden="true">
        <path
          d="M0 44 C70 36, 150 56, 230 42 C275 34, 300 44, 320 40 L320 56 C290 60, 265 50, 230 58 C150 70, 70 50, 0 58 Z"
          fill="rgba(230, 57, 70, 0.12)"
        />
        <line x1="36" y1="22" x2="105" y2="28" stroke="var(--border)" strokeWidth="1.2" />
        <line x1="105" y1="28" x2="178" y2="20" stroke="var(--border)" strokeWidth="1.2" />
        <line x1="178" y1="20" x2="270" y2="26" stroke="var(--border)" strokeWidth="1.2" />
        <line x1="58" y1="78" x2="146" y2="74" stroke="var(--border)" strokeWidth="1.2" />
        <line x1="146" y1="74" x2="255" y2="76" stroke="var(--border)" strokeWidth="1.2" />
        <line x1="92" y1="28" x2="92" y2="74" stroke="var(--border)" strokeWidth="2" />
        <line x1="168" y1="20" x2="168" y2="74" stroke="var(--ink)" strokeWidth="2.4" />
        <line x1="252" y1="26" x2="252" y2="76" stroke="var(--border)" strokeWidth="2" />

        <polyline
          points="36,22 105,28 168,20 168,74 255,76"
          fill="none"
          stroke="var(--ink)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {[
          [36, 22, true],
          [105, 28, false],
          [168, 20, true],
          [168, 74, true],
          [270, 26, false],
          [58, 78, false],
          [146, 74, false],
          [255, 76, true],
        ].map(([cx, cy, keyNode], i) => (
          <circle
            key={i}
            cx={cx as number}
            cy={cy as number}
            r={keyNode ? 4.2 : 3}
            fill={keyNode ? 'var(--ink)' : 'var(--mute)'}
            stroke="var(--surface-card)"
            strokeWidth="1.2"
          />
        ))}
      </svg>

      <div className="flex items-center justify-between font-mono-tech text-[9px] text-[var(--mute)]">
        <span>{isJa ? '18拠点 · 26リンク · 3橋梁' : '18 Hubs · 26 Links · 3 Bridges'}</span>
        <span className="font-medium text-[var(--ink)]">Amaravati — Vijayawada</span>
      </div>
    </div>
  );
};
