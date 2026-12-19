import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  Check,
  Copy,
  GraduationCap,
  IdCard,
  Printer,
} from 'lucide-react';
import { portfolioData } from '../../data/portfolioData';
import { getAllowlistedLink, isAllowlistedHttpsUrl } from '../../data/links';
import { copyTextSafely, getContactEmail } from '../../lib/security';
import { EXAGGERATED_POP_SCALE, EXAGGERATED_TRANSITION } from '../../lib/motionPrinciples';
import { translations, LanguageMode } from '../../data/translations';

interface ResumeAppProps {
  lang: LanguageMode;
  onReplayIntro: () => void;
}

export const ResumeApp: React.FC<ResumeAppProps> = ({ lang, onReplayIntro }) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { profile, timeline, certifications, selectedWork, coreStack } = portfolioData;
  const t = translations[lang].apps.resume;
  const isJa = lang === 'ja';

  const [runtimeEmail, setRuntimeEmail] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setRuntimeEmail(getContactEmail());
  }, []);

  const handleCopyEmail = async () => {
    const email = runtimeEmail || getContactEmail();
    const ok = await copyTextSafely(email);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    }
  };

  const educationRows = timeline.slice(0, 2);
  const flagshipBuilds = selectedWork.slice(0, 2);

  return (
    <div className="space-y-4 text-[var(--ink)]">
      {/* Identity Bar (Zero PII: no register no, phone, DOB, or street address) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
        <div>
          <div className="flex items-baseline gap-2 flex-wrap">
            <h3 className="text-xl font-black tracking-tight text-[var(--ink)]">
              {profile.name}
            </h3>
            <span className="font-mono-tech text-[11px] text-[var(--mute)]">
              ({isJa ? profile.pronounsJa : profile.pronounsEn})
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 font-mono-tech text-xs text-[var(--mute)]">
            <span>{isJa ? profile.roleTagJa : profile.roleTagEn}</span>
            <span>·</span>
            <span>{isJa ? profile.locationJa : profile.locationEn}</span>
            <span>·</span>
            <motion.button
              type="button"
              data-no-tactile=""
              onClick={handleCopyEmail}
              animate={copied && !prefersReducedMotion ? { scale: EXAGGERATED_POP_SCALE } : { scale: 1 }}
              transition={EXAGGERATED_TRANSITION}
              className="inline-flex items-center gap-1 text-[#E63946] hover:underline cursor-pointer"
            >
              <span>{runtimeEmail}</span>
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3 opacity-70" />}
            </motion.button>
          </div>
        </div>

        <div className="no-print flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onReplayIntro}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E63946]/35 bg-[var(--surface-card)] px-3.5 py-1.5 font-mono-tech text-[10px] font-semibold uppercase text-[#E63946] hover:bg-[#E63946] hover:text-[#FFFFFF] cursor-pointer"
          >
            <IdCard className="h-3.5 w-3.5" />
            {t.replayIdBtn}
          </button>
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            role="button"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--btn-primary-bg)] px-3.5 py-1.5 font-mono-tech text-[10px] font-semibold uppercase text-[var(--btn-primary-ink)] hover:bg-[#E63946] hover:text-[#FFFFFF] cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            {t.savePdfBtn}
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[0.92fr_1.3fr] gap-4">
        <div className="space-y-4">
          <div className="border border-[var(--border)] bg-[var(--surface-card)] p-4 space-y-3">
            <p className="font-mono-tech text-[10px] font-medium uppercase tracking-widest text-[var(--mute)]">
              {t.educationHeading}
            </p>
            {educationRows.map((edu) => (
              <div key={edu.id} className="border-t border-[var(--border)] pt-2.5 flex items-start gap-2.5">
                <GraduationCap className="h-4 w-4 text-[#E63946] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-[var(--ink)]">
                    {isJa ? edu.titleJa : edu.titleEn}
                  </p>
                  <p className="text-[11px] text-[var(--mute)]">
                    {isJa ? edu.subtitleJa : edu.subtitleEn}
                  </p>
                  <span className="font-mono-tech text-[10px] font-medium text-[#E63946]">
                    {isJa ? edu.periodJa : edu.periodEn}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
            <p className="font-mono-tech text-[10px] font-medium uppercase tracking-widest text-[var(--mute)] mb-2.5">
              TOOLKIT
            </p>
            <div className="flex flex-wrap gap-1.5">
              {coreStack.map((tool) => (
                <span
                  key={tool}
                  className="rounded-[2px] border border-[var(--border)] bg-[var(--surface-card)] px-2.5 py-1 font-mono-tech text-[10px] font-medium text-[var(--ink)]"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="border border-[var(--border)] bg-[var(--surface-card)] p-4 space-y-2.5">
            <p className="font-mono-tech text-[10px] font-medium uppercase tracking-widest text-[var(--mute)]">
              {t.projectsHeading}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {flagshipBuilds.map((proj) => {
                const safeHref = isAllowlistedHttpsUrl(proj.liveUrl) ? proj.liveUrl : undefined;
                return (
                  <a
                    key={proj.id}
                    href={safeHref}
                    rel="noopener noreferrer"
                    className="group border border-[var(--border)] bg-[var(--surface-subtle)] p-3 hover:border-[#E63946] flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-bold text-[var(--ink)]">
                        {isJa ? proj.titleJa : proj.titleEn}
                      </p>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[var(--mute)] group-hover:text-[#E63946] shrink-0" />
                    </div>
                    <p className="font-mono-tech text-[10px] text-[#E63946]">
                      {proj.tags.slice(0, 3).join(' · ')}
                    </p>
                  </a>
                );
              })}
            </div>
          </div>

          <div className="border border-[var(--border)] bg-[var(--surface-card)] p-4">
            <p className="font-mono-tech text-[10px] font-medium uppercase tracking-widest text-[var(--mute)] mb-2.5">
              {t.certsHeading} ({certifications.length})
            </p>
            <div className="space-y-1.5">
              {certifications.map((cert) => {
                const verifyHref = getAllowlistedLink(cert.verifyKey);
                return (
                  <div
                    key={cert.titleEn}
                    className="flex items-center justify-between gap-2 border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Award className="h-3.5 w-3.5 text-[#E63946] shrink-0" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-[var(--ink)]">
                          {isJa ? cert.titleJa : cert.titleEn}
                        </p>
                        <p className="font-mono-tech text-[10px] text-[var(--mute)]">
                          {isJa ? cert.issuerJa : cert.issuerEn}
                        </p>
                      </div>
                    </div>

                    <a
                      href={verifyHref}
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 rounded-[2px] border border-[var(--border)] bg-[var(--surface-card)] px-2 py-0.5 font-mono-tech text-[10px] font-medium text-[var(--ink)] hover:border-[#E63946] hover:text-[#E63946]"
                    >
                      {t.verifyBtn} <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
