import React, { Suspense, useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { portfolioData } from '../../data/portfolioData';
import { getAllowlistedLink, getSafeFigmaEmbedUrl } from '../../data/links';
import { copyTextSafely } from '../../lib/security';
import { translations, LanguageMode } from '../../data/translations';

const MotionPrinciplesLab = React.lazy(() =>
  import('./MotionPrinciplesLab').then((m) => ({ default: m.MotionPrinciplesLab }))
);
const VisualEffectsLab = React.lazy(() =>
  import('./VisualEffectsLab').then((m) => ({ default: m.VisualEffectsLab }))
);

interface FigmaLabAppProps {
  lang: LanguageMode;
  isWindowVisible?: boolean;
}

type LabTab = 'motion' | 'effects' | 'tokens';

export const FigmaLabApp: React.FC<FigmaLabAppProps> = ({ lang, isWindowVisible = true }) => {
  const { uiLab } = portfolioData.apps;
  const t = translations[lang].apps.uiLab;
  const isJa = lang === 'ja';

  const [activeTab, setActiveTab] = useState<LabTab>('motion');
  const [tokenView, setTokenView] = useState<'sandbox' | 'embed'>('sandbox');
  const [tactileOn, setTactileOn] = useState(true);
  const [segment, setSegment] = useState<'tokens' | 'motion' | 'a11y'>('tokens');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const safeFigmaUrl = getAllowlistedLink('figmaProfile');
  const safeEmbedUrl = getSafeFigmaEmbedUrl();

  const handleCopy = async (hex: string) => {
    const ok = await copyTextSafely(hex);
    if (ok) {
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex(null), 1300);
    }
  };

  return (
    <div className="space-y-4 text-[var(--ink)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--border)] bg-[var(--surface-subtle)] p-3">
        <div
          role="tablist"
          aria-label="UI Lab sections"
          className="inline-flex flex-wrap items-center rounded-full border border-[var(--border)] bg-[var(--surface-card)] p-0.5"
        >
          {(
            [
              { id: 'motion' as const, label: t.tabMotion },
              { id: 'effects' as const, label: t.tabEffects },
              { id: 'tokens' as const, label: t.tabTokens },
            ]
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-3.5 py-1.5 font-mono-tech text-[10px] font-semibold uppercase tracking-wider transition cursor-pointer ${
                  active
                    ? 'bg-[var(--ink)] text-[#FFFFFF]'
                    : 'text-[var(--mute)] hover:text-[var(--ink)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <a
          href={safeFigmaUrl}
          target="_blank" rel="noopener noreferrer"
          role="button"
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--btn-primary-bg)] px-3.5 py-1.5 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[var(--btn-primary-ink)] hover:bg-[var(--ink)] hover:text-[var(--surface)] hover:text-[#FFFFFF]"
        >
          <span>{t.openFigmaBtn}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>

      {activeTab === 'motion' && (
        <Suspense fallback={<div className="h-[320px] border border-[var(--border)] bg-[var(--surface-subtle)]" />}>
          <MotionPrinciplesLab lang={lang} />
        </Suspense>
      )}

      {activeTab === 'effects' && (
        <Suspense fallback={<div className="h-[320px] border border-[var(--border)] bg-[var(--surface-subtle)]" />}>
          <VisualEffectsLab lang={lang} active={isWindowVisible && activeTab === 'effects'} />
        </Suspense>
      )}

      {activeTab === 'tokens' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center border border-[var(--border)] bg-[var(--surface-subtle)] p-0.5">
              <button
                type="button"
                onClick={() => setTokenView('sandbox')}
                className={`rounded-[2px] px-3 py-1 font-mono-tech text-[10px] uppercase tracking-wider cursor-pointer ${
                  tokenView === 'sandbox'
                    ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] font-semibold'
                    : 'text-[var(--mute)]'
                }`}
              >
                {t.modeSandbox}
              </button>
              <button
                type="button"
                onClick={() => setTokenView('embed')}
                className={`rounded-[2px] px-3 py-1 font-mono-tech text-[10px] uppercase tracking-wider cursor-pointer ${
                  tokenView === 'embed'
                    ? 'bg-[var(--ink)] text-[#FFFFFF] font-semibold'
                    : 'text-[var(--mute)]'
                }`}
              >
                {t.modeEmbed}
              </button>
            </div>

            {tokenView === 'sandbox' && (
              <div className="inline-flex items-center border border-[var(--border)] bg-[var(--surface-card)] p-0.5">
                {t.segments.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSegment(item.id)}
                    className={`rounded-[2px] px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-wider cursor-pointer ${
                      segment === item.id
                        ? 'bg-[var(--ink)] text-[#FFFFFF] font-medium'
                        : 'text-[var(--mute)]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {tokenView === 'sandbox' ? (
            <div className="grid grid-cols-1 md:grid-cols-[1.1fr_1fr] gap-4">
              <div className="border border-[var(--border)] bg-[var(--surface-card)] p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
                  <span className="font-mono-tech text-[10px] font-medium uppercase tracking-widest text-[var(--mute)]">
                    {t.tokensHeading}
                  </span>
                  <span className="font-mono-tech text-[10px] font-semibold uppercase text-[var(--ink)]">
                    {segment}
                  </span>
                </div>

                <div className="space-y-2">
                  {uiLab.tokens.map((tok) => {
                    const copied = copiedHex === tok.hex;
                    return (
                      <button
                        key={tok.hex}
                        type="button"
                        onClick={() => handleCopy(tok.hex)}
                        className="flex w-full items-center justify-between border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-left hover:border-[var(--ink)] cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className="h-5 w-5 shrink-0 rounded-[2px] border border-[var(--border)]"
                            style={{ backgroundColor: tok.hex }}
                          />
                          <span className="text-xs font-medium text-[var(--ink)]">
                            {isJa ? tok.nameJa : tok.nameEn}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] text-[var(--mute)]">
                          {copied ? t.copied : tok.hex}
                          {copied ? (
                            <Check className="h-3.5 w-3.5 text-[var(--ink)]" />
                          ) : (
                            <Copy className="h-3 w-3 opacity-60" />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border border-[var(--border)] bg-[var(--surface-subtle)] p-4 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
                    <span className="font-mono-tech text-[10px] font-medium uppercase tracking-widest text-[var(--mute)]">
                      {t.shapeHeading}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={tactileOn}
                      onClick={() => setTactileOn((v) => !v)}
                      className={`rounded-[2px] px-2 py-0.5 font-mono-tech text-[10px] font-semibold cursor-pointer ${
                        tactileOn
                          ? 'bg-[var(--ink)] text-[#FFFFFF]'
                          : 'bg-[var(--surface-card)] text-[var(--mute)] border border-[var(--border)]'
                      }`}
                    >
                      {t.tactileLabel}: {tactileOn ? t.enabled : t.muted}
                    </button>
                  </div>
                  <p className="mt-2.5 text-xs text-[var(--mute)] leading-relaxed">{t.shapeNote}</p>
                </div>

                <div className="space-y-2.5 border border-[var(--border)] bg-[var(--surface-card)] p-3.5">
                  <p className="font-mono-tech text-[10px] text-[var(--ink)]">
                    {segment === 'tokens' && 'ground #F6F7F4 · surface #FFFFFF · ink #111111 · slate #6E6E6A'}
                    {segment === 'motion' && '10 principles + 10 effects · 60fps paused off-screen · reduced-motion aware'}
                    {segment === 'a11y' && 'AAA ink contrast · keyboard ESC close · reduced motion'}
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      data-no-tactile={tactileOn ? undefined : 'true'}
                      className="rounded-full bg-[var(--ink)] px-3.5 py-1.5 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[#FFFFFF] hover:bg-[var(--btn-primary-bg)] hover:text-[var(--btn-primary-ink)] cursor-pointer"
                    >
                      {t.btnPrimary}
                    </button>
                    <button
                      type="button"
                      data-no-tactile={tactileOn ? undefined : 'true'}
                      className="rounded-[2px] border border-[var(--border)] bg-[var(--btn-secondary-bg)] px-3 py-1.5 font-mono-tech text-[10px] font-medium uppercase tracking-wider text-[var(--btn-secondary-ink)] hover:bg-[var(--btn-primary-bg)] hover:text-[var(--btn-primary-ink)] cursor-pointer"
                    >
                      {t.btnSecondary}
                    </button>
                    <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--ink)]/30 bg-[var(--ink)]/10 px-2.5 py-1 font-mono-tech text-[10px] font-medium text-[var(--ink)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--ink)]" />
                      {t.btnLive}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="border border-[var(--border)] bg-[var(--surface-card)] overflow-hidden">
              <div className="border-b border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2 font-mono-tech text-[10px] text-[var(--mute)]">
                {t.embedHint}
              </div>
              <iframe
                title="Figma Profile & Community Frame"
                src={safeEmbedUrl}
                sandbox="allow-scripts allow-same-origin"
                referrerPolicy="no-referrer"
                loading="lazy"
                className="h-[340px] w-full border-0 bg-[#FFFFFF]"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
