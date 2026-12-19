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
    <div className="space-y-4 text-[#111111]">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-black/10 bg-[#F8F7F4] p-3">
        <div
          role="tablist"
          aria-label="UI Lab sections"
          className="inline-flex flex-wrap items-center rounded-full border border-black/12 bg-[#FFFFFF] p-0.5"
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
                    ? 'bg-[#E63946] text-[#FFFFFF]'
                    : 'text-[#5C5C5C] hover:text-[#111111]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <a
          href={safeFigmaUrl}
          rel="noopener noreferrer"
          role="button"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-3.5 py-1.5 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[#FFFFFF] hover:bg-[#E63946]"
        >
          <span>{t.openFigmaBtn}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>

      {activeTab === 'motion' && (
        <Suspense fallback={<div className="h-[320px] border border-black/8 bg-[#F8F7F4]" />}>
          <MotionPrinciplesLab lang={lang} />
        </Suspense>
      )}

      {activeTab === 'effects' && (
        <Suspense fallback={<div className="h-[320px] border border-black/8 bg-[#F8F7F4]" />}>
          <VisualEffectsLab lang={lang} active={isWindowVisible && activeTab === 'effects'} />
        </Suspense>
      )}

      {activeTab === 'tokens' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center border border-black/12 bg-[#F8F7F4] p-0.5">
              <button
                type="button"
                onClick={() => setTokenView('sandbox')}
                className={`rounded-[2px] px-3 py-1 font-mono-tech text-[10px] uppercase tracking-wider cursor-pointer ${
                  tokenView === 'sandbox'
                    ? 'bg-[#111111] text-[#FFFFFF] font-semibold'
                    : 'text-[#5C5C5C]'
                }`}
              >
                {t.modeSandbox}
              </button>
              <button
                type="button"
                onClick={() => setTokenView('embed')}
                className={`rounded-[2px] px-3 py-1 font-mono-tech text-[10px] uppercase tracking-wider cursor-pointer ${
                  tokenView === 'embed'
                    ? 'bg-[#E63946] text-[#FFFFFF] font-semibold'
                    : 'text-[#5C5C5C]'
                }`}
              >
                {t.modeEmbed}
              </button>
            </div>

            {tokenView === 'sandbox' && (
              <div className="inline-flex items-center border border-black/12 bg-[#FFFFFF] p-0.5">
                {t.segments.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSegment(item.id)}
                    className={`rounded-[2px] px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-wider cursor-pointer ${
                      segment === item.id
                        ? 'bg-[#E63946] text-[#FFFFFF] font-medium'
                        : 'text-[#5C5C5C]'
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
              <div className="border border-black/10 bg-[#FFFFFF] p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-black/8 pb-2">
                  <span className="font-mono-tech text-[10px] font-medium uppercase tracking-widest text-[#5C5C5C]">
                    {t.tokensHeading}
                  </span>
                  <span className="font-mono-tech text-[10px] font-semibold uppercase text-[#E63946]">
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
                        className="flex w-full items-center justify-between border border-black/9 bg-[#F8F7F4] px-3 py-2 text-left hover:border-[#E63946] cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className="h-5 w-5 shrink-0 rounded-[2px] border border-black/15"
                            style={{ backgroundColor: tok.hex }}
                          />
                          <span className="text-xs font-medium text-[#111111]">
                            {isJa ? tok.nameJa : tok.nameEn}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] text-[#5C5C5C]">
                          {copied ? t.copied : tok.hex}
                          {copied ? (
                            <Check className="h-3.5 w-3.5 text-[#E63946]" />
                          ) : (
                            <Copy className="h-3 w-3 opacity-60" />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border border-black/10 bg-[#F8F7F4] p-4 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between border-b border-black/8 pb-2">
                    <span className="font-mono-tech text-[10px] font-medium uppercase tracking-widest text-[#5C5C5C]">
                      {t.shapeHeading}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={tactileOn}
                      onClick={() => setTactileOn((v) => !v)}
                      className={`rounded-[2px] px-2 py-0.5 font-mono-tech text-[10px] font-semibold cursor-pointer ${
                        tactileOn
                          ? 'bg-[#E63946] text-[#FFFFFF]'
                          : 'bg-[#FFFFFF] text-[#5C5C5C] border border-black/15'
                      }`}
                    >
                      {t.tactileLabel}: {tactileOn ? t.enabled : t.muted}
                    </button>
                  </div>
                  <p className="mt-2.5 text-xs text-[#5C5C5C] leading-relaxed">{t.shapeNote}</p>
                </div>

                <div className="space-y-2.5 border border-black/8 bg-[#FFFFFF] p-3.5">
                  <p className="font-mono-tech text-[10px] text-[#111111]">
                    {segment === 'tokens' && 'ground #F8F7F4 · surface #FFFFFF · ink #111111 · accent #E63946'}
                    {segment === 'motion' && '10 principles + 10 effects · 60fps paused off-screen · reduced-motion aware'}
                    {segment === 'a11y' && 'AAA ink contrast · keyboard ESC close · reduced motion'}
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      data-no-tactile={tactileOn ? undefined : 'true'}
                      className="rounded-full bg-[#E63946] px-3.5 py-1.5 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[#FFFFFF] hover:bg-[#111111] cursor-pointer"
                    >
                      {t.btnPrimary}
                    </button>
                    <button
                      type="button"
                      data-no-tactile={tactileOn ? undefined : 'true'}
                      className="rounded-[2px] border border-[#111111] bg-[#F8F7F4] px-3 py-1.5 font-mono-tech text-[10px] font-medium uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] cursor-pointer"
                    >
                      {t.btnSecondary}
                    </button>
                    <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#E63946]/30 bg-[#E63946]/10 px-2.5 py-1 font-mono-tech text-[10px] font-medium text-[#E63946]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#E63946]" />
                      {t.btnLive}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="border border-black/12 bg-[#FFFFFF] overflow-hidden">
              <div className="border-b border-black/8 bg-[#F8F7F4] px-4 py-2 font-mono-tech text-[10px] text-[#5C5C5C]">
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
