import React, { useState } from 'react';
import {
  ArrowUpRight,
  Award,
  FileCode2,
  GitBranch,
  GraduationCap,
  MapPin,
} from 'lucide-react';
import { portfolioData } from '../../data/portfolioData';
import { getAllowlistedLink, isAllowlistedHttpsUrl } from '../../data/links';
import { translations, LanguageMode } from '../../data/translations';

interface AppLangProps {
  lang: LanguageMode;
}

export const LinkedInApp: React.FC<AppLangProps> = ({ lang }) => {
  const { profile, timeline, certifications, apps } = portfolioData;
  const { linkedin } = apps;
  const t = translations[lang].apps.linkedin;
  const isJa = lang === 'ja';

  const safeLinkedinHref = getAllowlistedLink('linkedinProfile');
  const [avatarSrc, setAvatarSrc] = useState<string>(profile.portraitUrl);
  const educationRows = timeline.slice(0, 2);

  return (
    <div className="grid grid-cols-1 md:grid-cols-[0.95fr_1.35fr] gap-5 text-[var(--ink)]">
      <aside className="flex flex-col justify-between border border-[var(--border)] bg-[var(--surface-subtle)] p-5">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[var(--border)] bg-[var(--surface-card)] shadow-sm">
              <img
                src={avatarSrc}
                width={64}
                height={64}
                alt={profile.name}
                onError={() => setAvatarSrc(profile.fallbackPortraitUrl)}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-top"
              />
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--ink)]/30 bg-[var(--surface-card)] px-2 py-0.5 font-mono-tech text-[10px] font-medium text-[var(--ink)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--ink)]" />
              LIVE
            </span>
          </div>

          <div className="mt-3.5">
            <div className="flex items-baseline gap-2 flex-wrap">
              <h3 className="text-lg font-bold tracking-tight text-[var(--ink)]">
                {profile.name}
              </h3>
              <span className="font-mono-tech text-[11px] text-[var(--mute)]">
                ({isJa ? profile.pronounsJa : profile.pronounsEn})
              </span>
            </div>
            <p className="mt-1 font-mono-tech text-[11px] font-medium text-[var(--ink)]">
              {isJa ? profile.roleTagJa : profile.roleTagEn}
            </p>
            <p className="mt-1.5 inline-flex items-center gap-1 font-mono-tech text-[11px] text-[var(--mute)]">
              <MapPin className="h-3.5 w-3.5 text-[var(--ink)] shrink-0" />
              <span>{isJa ? profile.locationJa : profile.locationEn}</span>
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="border border-[var(--border)] bg-[var(--surface-card)] p-2.5">
              <span className="block text-base font-bold text-[var(--ink)]">
                {profile.followersCount}
              </span>
              <span className="font-mono-tech text-[10px] text-[var(--mute)]">
                {t.followersPill}
              </span>
            </div>
            <div className="border border-[var(--border)] bg-[var(--surface-card)] p-2.5">
              <span className="block text-base font-bold text-[var(--ink)]">
                {profile.connectionsCount}
              </span>
              <span className="font-mono-tech text-[10px] text-[var(--mute)]">
                {t.connectionsPill}
              </span>
            </div>
          </div>

          <div className="mt-3 rounded-[2px] border border-[var(--ink)]/25 bg-[var(--surface-card)] px-3 py-2 font-mono-tech text-[10px] font-medium text-[var(--ink)]">
            {t.openToWorkPill}
          </div>
        </div>

        <a
          href={safeLinkedinHref}
          target="_blank" rel="noopener noreferrer"
          role="button"
          className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[var(--btn-primary-bg)] px-4 py-2.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[var(--btn-primary-ink)] hover:bg-[var(--ink)] hover:text-[var(--surface)] hover:text-[#FFFFFF]"
        >
          <span>{t.openBtn}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </aside>

      <div className="space-y-4">
        <div className="border border-[var(--border)] bg-[var(--surface-card)] p-4">
          <p className="font-mono-tech text-[10px] font-medium uppercase tracking-widest text-[var(--mute)] mb-2.5">
            {t.educationHeading}
          </p>
          <div className="space-y-2.5">
            {educationRows.map((edu) => (
              <div
                key={edu.id}
                className="flex items-start gap-2.5 border-b last:border-b-0 border-[var(--border)] pb-2.5 last:pb-0"
              >
                <GraduationCap className="h-4 w-4 text-[var(--ink)] shrink-0 mt-0.5" />
                <div className="min-w-0">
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
        </div>

        <div className="border border-[var(--border)] bg-[var(--surface-card)] p-4">
          <p className="font-mono-tech text-[10px] font-medium uppercase tracking-widest text-[var(--mute)] mb-2.5">
            {t.certsHeading} ({certifications.length})
          </p>
          <div className="space-y-1.5">
            {certifications.map((cert) => (
              <a
                key={cert.titleEn}
                href={safeLinkedinHref}
                target="_blank" rel="noopener noreferrer"
                className="group flex items-center justify-between gap-2 border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 hover:border-[var(--ink)]"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Award className="h-3.5 w-3.5 text-[var(--ink)] shrink-0" />
                  <span className="truncate text-xs font-medium text-[var(--ink)]">
                    {isJa ? cert.titleJa : cert.titleEn}
                  </span>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--mute)] group-hover:text-[var(--ink)] shrink-0" />
              </a>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {linkedin.highlights.map((hl) => (
            <a
              key={hl.id}
              href={safeLinkedinHref}
              target="_blank" rel="noopener noreferrer"
              className="group border border-[var(--border)] bg-[var(--surface-card)] p-3.5 hover:border-[var(--ink)] flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-[2px] border border-[var(--ink)]/30 bg-[var(--surface-subtle)] px-2 py-0.5 font-mono-tech text-[9px] font-semibold text-[var(--ink)]">
                  {isJa ? hl.tagJa : hl.tagEn}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--mute)] group-hover:text-[var(--ink)]" />
              </div>
              <p className="text-xs font-bold text-[var(--ink)] leading-snug">
                {isJa ? hl.titleJa : hl.titleEn}
              </p>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

export const GitHubApp: React.FC<AppLangProps> = ({ lang }) => {
  const { selectedWork, apps } = portfolioData;
  const { github } = apps;
  const t = translations[lang].apps.github;
  const isJa = lang === 'ja';

  const safeGithubHref = getAllowlistedLink('githubProfile');
  const shippedBuilds = selectedWork.slice(0, 2);

  return (
    <div className="space-y-4 text-[var(--ink)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-card)]">
            <GitBranch className="h-4 w-4 text-[var(--ink)]" />
          </div>
          <div>
            <p className="font-mono-tech text-sm font-bold text-[var(--ink)]">@{github.username}</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {github.languages.map((l) => (
                <span
                  key={l.name}
                  className="inline-flex items-center gap-1 rounded-[2px] border border-[var(--border)] bg-[var(--surface-card)] px-2 py-0.5 font-mono-tech text-[10px] text-[var(--mute)]"
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: l.dotColor }} />
                  {l.name}
                </span>
              ))}
            </div>
          </div>
        </div>

        <a
          href={safeGithubHref}
          target="_blank" rel="noopener noreferrer"
          role="button"
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--btn-primary-bg)] px-4 py-2 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[var(--btn-primary-ink)] hover:bg-[var(--ink)] hover:text-[var(--surface)] hover:text-[#FFFFFF]"
        >
          <span>{t.openBtn}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>

      <div>
        <p className="font-mono-tech text-[10px] font-medium uppercase tracking-widest text-[var(--mute)] mb-2.5">
          {t.reposHeading} ({shippedBuilds.length})
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {shippedBuilds.map((proj) => {
            const safeLiveHref = isAllowlistedHttpsUrl(proj.liveUrl) ? proj.liveUrl : safeGithubHref;
            return (
              <div
                key={proj.id}
                className="flex flex-col justify-between border border-[var(--border)] bg-[var(--surface-card)] p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs font-bold text-[var(--ink)]">
                      <FileCode2 className="h-4 w-4 text-[var(--ink)] shrink-0" />
                      {isJa ? proj.titleJa : proj.titleEn}
                    </span>
                    <span className="rounded-[2px] border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-0.5 font-mono-tech text-[9px] font-medium text-[var(--ink)]">
                      {proj.number}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-[var(--mute)] leading-relaxed">
                    {isJa ? proj.problemOneLineJa : proj.problemOneLineEn}
                  </p>
                </div>

                <div className="mt-4 space-y-3 border-t border-[var(--border)] pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {proj.tags.slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-[2px] border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-0.5 font-mono-tech text-[10px] text-[var(--ink)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <a
                    href={safeLiveHref}
                    target="_blank" rel="noopener noreferrer"
                    role="button"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--btn-secondary-bg)] px-3.5 py-2 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[var(--btn-secondary-ink)] hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--surface)] hover:text-[#FFFFFF]"
                  >
                    <span>{t.launchBuildBtn}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
