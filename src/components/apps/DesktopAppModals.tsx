import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Copy,
  GraduationCap,
  Languages,
  Mail,
  MapPin,
} from 'lucide-react';
import { HeroFocusId, portfolioData } from '../../data/portfolioData';
import { getAllowlistedLink, ExternalLinkKey } from '../../data/links';
import { copyTextSafely, getContactEmail, openSafeMailto } from '../../lib/security';
import {
  EXAGGERATED_POP_SCALE,
  EXAGGERATED_TRANSITION,
  SQUASH_STRETCH_PRESS,
} from '../../lib/motionPrinciples';
import { translations, LanguageMode } from '../../data/translations';
import { ReachOutBlueprintForm } from '../contact/ReachOutBlueprintForm';

interface WindowLangProps {
  lang: LanguageMode;
}

export const AboutMeWindow: React.FC<WindowLangProps> = ({ lang }) => {
  const { profile, timeline, focusModes, coreStack } = portfolioData;
  const t = translations[lang].apps.about;
  const isJa = lang === 'ja';

  const [avatarSrc, setAvatarSrc] = useState<string>(profile.portraitUrl);
  const [selectedFocus, setSelectedFocus] = useState<HeroFocusId>('uiux');
  const activeMode = focusModes.find((f) => f.id === selectedFocus) ?? focusModes[0];
  const educationRows = timeline.slice(0, 2);

  return (
    <div className="space-y-4 text-[var(--ink)]">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
        <div className="flex items-center gap-3.5">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[var(--border)] bg-[var(--surface-card)]">
            <img
              src={avatarSrc}
              width={56}
              height={56}
              alt={profile.name}
              onError={() => setAvatarSrc(profile.fallbackPortraitUrl)}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-top"
            />
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <h3 className="text-lg font-bold tracking-tight text-[var(--ink)]">
                {profile.name}
              </h3>
              <span className="font-mono-tech text-[11px] text-[var(--mute)]">
                ({isJa ? profile.pronounsJa : profile.pronounsEn})
              </span>
            </div>
            <p className="font-mono-tech text-xs text-[var(--ink)] font-medium">
              {isJa ? profile.roleTagJa : profile.roleTagEn}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--border)] bg-[var(--surface-card)] px-2.5 py-1 font-mono-tech text-[11px] text-[var(--mute)]">
            <MapPin className="h-3.5 w-3.5 text-[var(--ink)]" />
            {isJa ? profile.locationJa : profile.locationEn}
          </span>
          <span className="rounded-[2px] border border-[var(--border)] bg-[var(--surface-card)] px-2.5 py-1 font-mono-tech text-[11px] text-[var(--ink)]">
            {profile.followersCount} · {profile.connectionsCount}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-4">
        <div className="border border-[var(--border)] bg-[var(--surface-card)] p-4 space-y-3">
          <p className="font-mono-tech text-[10px] font-medium uppercase tracking-widest text-[var(--mute)]">
            {t.educationHeading}
          </p>
          {educationRows.map((edu) => (
            <div key={edu.id} className="flex items-start gap-2.5 border-t border-[var(--border)] pt-2.5">
              <GraduationCap className="h-4 w-4 text-[var(--ink)] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-[var(--ink)]">
                  {isJa ? edu.titleJa : edu.titleEn}
                </p>
                <p className="text-[11px] text-[var(--mute)]">
                  {isJa ? edu.subtitleJa : edu.subtitleEn}
                </p>
                <span className="font-mono-tech text-[10px] text-[var(--ink)]">
                  {isJa ? edu.periodJa : edu.periodEn}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="border border-[var(--border)] bg-[var(--surface-subtle)] p-4 flex flex-col justify-between gap-3">
          <div>
            <p className="font-mono-tech text-[10px] font-medium uppercase tracking-widest text-[var(--mute)] mb-2">
              {t.focusHeading}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {focusModes.map((mode) => {
                const active = selectedFocus === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setSelectedFocus(mode.id)}
                    className={`rounded-[2px] border px-2.5 py-1 font-mono-tech text-[11px] transition cursor-pointer ${
                      active
                        ? 'border-[var(--ink)] bg-[var(--ink)] text-[#FFFFFF]'
                        : 'border-[var(--border)] bg-[var(--surface-card)] text-[var(--ink)] hover:border-[var(--ink)]'
                    }`}
                  >
                    {isJa ? mode.labelJa : mode.labelEn}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border border-[var(--border)] bg-[var(--surface-card)] p-3">
            <p className="font-mono-tech text-[10px] font-semibold text-[var(--ink)]">
              {isJa ? activeMode.metricJa : activeMode.metricEn}
            </p>
            <p className="mt-1 text-xs text-[var(--mute)] leading-relaxed">
              {isJa ? activeMode.descJa : activeMode.descEn}
            </p>
          </div>
        </div>
      </div>

      <div className="border border-[var(--border)] bg-[var(--surface-card)] p-4">
        <p className="font-mono-tech text-[10px] font-medium uppercase tracking-widest text-[var(--mute)] mb-2">
          {t.stackHeading}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {coreStack.map((tool) => (
            <span
              key={tool}
              className="rounded-[2px] border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1 font-mono-tech text-[11px] text-[var(--ink)]"
            >
              {tool}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ContactWindow: React.FC<WindowLangProps> = ({ lang }) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const t = translations[lang].apps.contact;
  const [copied, setCopied] = useState(false);
  const [runtimeEmail, setRuntimeEmail] = useState<string>('');

  useEffect(() => {
    setRuntimeEmail(getContactEmail());
  }, []);

  const handleCopy = async () => {
    const assembled = runtimeEmail || getContactEmail();
    const ok = await copyTextSafely(assembled);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  const handleEmailLaunch = () => {
    openSafeMailto(runtimeEmail || getContactEmail(), {
      subject: 'Portfolio Inquiry — Datta Ayyagari',
    });
  };

  const channels: { label: string; sub: string; linkKey: ExternalLinkKey }[] = [
    { label: 'LinkedIn', sub: '1,469 followers · 500+ connections', linkKey: 'linkedinProfile' },
    { label: 'GitHub', sub: '@datta007-ai', linkKey: 'githubProfile' },
    { label: 'Figma', sub: '@ayyagari_f2977c', linkKey: 'figmaProfile' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.9fr] gap-4 text-[var(--ink)]">
      <ReachOutBlueprintForm lang={lang} variant="modal" />

      <div className="flex flex-col gap-4">
        <div className="flex flex-col justify-between border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] font-medium uppercase tracking-widest text-[var(--mute)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--ink)]" />
              {t.emailLabel}
            </span>
            <p className="mt-1.5 font-mono-tech text-sm sm:text-base font-bold text-[var(--ink)] break-all">
              {runtimeEmail}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <motion.button
              type="button"
              data-no-tactile=""
              onClick={handleCopy}
              animate={copied && !prefersReducedMotion ? { scale: EXAGGERATED_POP_SCALE } : { scale: 1 }}
              whileTap={prefersReducedMotion ? undefined : SQUASH_STRETCH_PRESS}
              transition={EXAGGERATED_TRANSITION}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider cursor-pointer ${
                copied
                  ? 'bg-[var(--ink)] text-[#FFFFFF]'
                  : 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] hover:bg-[var(--ink)] hover:text-[var(--surface)] hover:text-[#FFFFFF]'
              }`}
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? t.copiedBtn : t.copyBtn}</span>
            </motion.button>

            <button
              type="button"
              onClick={handleEmailLaunch}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--btn-secondary-bg)] px-3.5 py-1.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[var(--btn-secondary-ink)] hover:border-[var(--ink)] hover:text-[var(--ink)] cursor-pointer"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>{t.mailAppBtn}</span>
            </button>
          </div>
        </div>

        <div className="flex-1 border border-[var(--border)] bg-[var(--surface-card)] p-4 flex flex-col justify-between gap-2.5">
          <p className="font-mono-tech text-[10px] font-medium uppercase tracking-widest text-[var(--mute)]">
            {t.channelsHeading}
          </p>

          <div className="space-y-2">
            {channels.map((ch) => {
              const href = getAllowlistedLink(ch.linkKey);
              return (
                <a
                  key={ch.label}
                  href={href}
                  target="_blank" rel="noopener noreferrer"
                  className="group flex items-center justify-between border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2.5 hover:border-[var(--ink)]"
                >
                  <div>
                    <span className="block text-sm font-bold text-[var(--ink)]">{ch.label}</span>
                    <span className="font-mono-tech text-[10px] text-[var(--mute)]">{ch.sub}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-[2px] border border-[var(--border)] bg-[var(--surface-card)] px-2 py-0.5 font-mono-tech text-[10px] font-medium text-[var(--ink)] group-hover:border-[var(--ink)] group-hover:text-[var(--ink)]">
                    {t.platformOpen} <ArrowUpRight className="h-3 w-3" />
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export const NihongoWindow: React.FC<WindowLangProps> = ({ lang }) => {
  const n = translations[lang].nihongoSection;

  return (
    <div className="space-y-4 text-[var(--ink)]">
      <div className="border border-[var(--border)] bg-[var(--surface-subtle)] p-5">
        <div className="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--ink)]">
          <Languages className="h-3.5 w-3.5" />
          <span>{n.modalEyebrow}</span>
        </div>
        <h3 className="mt-2 text-xl font-bold tracking-tight text-[var(--ink)]">{n.modalTitle}</h3>
        <p className="mt-1 font-mono-tech text-xs text-[var(--mute)]">{n.modalGoal}</p>
      </div>

      <ul className="space-y-2.5">
        {n.modalNotes.map((note, idx) => (
          <li
            key={idx}
            className="flex items-start gap-3 border border-[var(--border)] bg-[var(--surface-card)] p-4 text-xs sm:text-sm text-[var(--ink)]"
          >
            <span className="mt-0.5 rounded-[2px] border border-[var(--ink)]/30 bg-[var(--ink)]/10 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-[var(--ink)]">
              0{idx + 1}
            </span>
            <span className="leading-relaxed">{note}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
