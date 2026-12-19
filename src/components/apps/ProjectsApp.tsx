import React from 'react';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { portfolioData } from '../../data/portfolioData';
import { isAllowlistedHttpsUrl } from '../../data/links';
import { translations, LanguageMode } from '../../data/translations';
import { MockupScreen } from '../MockupScreens';

interface ProjectsAppProps {
  lang: LanguageMode;
}

export const ProjectsApp: React.FC<ProjectsAppProps> = ({ lang }) => {
  const [primaryProject, secondaryProject] = portfolioData.selectedWork;
  const t = translations[lang].apps.projects;
  const isJa = lang === 'ja';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-5 text-[#111111]">
      {/* Left: Flagship Showcase (The Investment Case) */}
      <article className="flex flex-col justify-between border border-black/10 bg-[#FFFFFF] p-5">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="rounded-[2px] border border-black/12 bg-[#F8F7F4] px-2 py-0.5 font-mono-tech text-[10px] font-medium uppercase tracking-widest text-[#E63946]">
              {primaryProject.number} // {isJa ? primaryProject.roleJa : primaryProject.roleEn}
            </span>
            <span className="font-mono-tech text-[10px] text-[#5C5C5C]">FINTECH / SEC</span>
          </div>

          <h3 className="text-xl font-bold tracking-tight text-[#111111]">
            {isJa ? primaryProject.titleJa : primaryProject.titleEn}
          </h3>
          <p className="mt-0.5 font-mono-tech text-[11px] font-medium text-[#E63946]">
            {isJa ? primaryProject.subtitleJa : primaryProject.subtitleEn}
          </p>

          <div className="my-4 h-[180px]">
            <MockupScreen theme={primaryProject.mockupTheme} lang={lang} />
          </div>

          <p className="text-[13px] leading-relaxed text-[#5C5C5C]">
            {isJa ? primaryProject.problemOneLineJa : primaryProject.problemOneLineEn}
          </p>

          <div className="mt-4 border-t border-black/8 pt-3.5">
            <p className="font-mono-tech text-[10px] uppercase tracking-widest text-[#5C5C5C] mb-2">
              {t.architectureHeading}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {(isJa ? primaryProject.metricsJa : primaryProject.metricsEn).map((m) => (
                <div key={m} className="flex items-center gap-1.5 font-mono-tech text-[11px] text-[#111111]">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#E63946]" />
                  <span className="truncate">{m}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-black/8 pt-4">
          <div className="flex flex-wrap gap-1.5">
            {primaryProject.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-[2px] border border-black/12 bg-[#F8F7F4] px-2 py-0.5 font-mono-tech text-[10px] text-[#111111]"
              >
                {tag}
              </span>
            ))}
          </div>

          {isAllowlistedHttpsUrl(primaryProject.liveUrl) && (
            <a
              href={primaryProject.liveUrl}
              rel="noopener noreferrer"
              role="button"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#FFFFFF] hover:bg-[#E63946]"
            >
              <span>{t.launchBtn}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </article>

      {/* Right: Asymmetric Alabaster Tray (Krishna Corridor) */}
      <article className="flex flex-col justify-between border border-black/10 bg-[#F8F7F4] p-5">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="rounded-[2px] border border-black/12 bg-[#FFFFFF] px-2 py-0.5 font-mono-tech text-[10px] font-medium uppercase tracking-widest text-[#111111]">
              {secondaryProject.number} // GRAPH LAB
            </span>
            <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[#E63946] font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E63946]" aria-hidden="true" />
              3D / DAA
            </span>
          </div>

          <h3 className="text-lg font-bold tracking-tight text-[#111111]">
            {isJa ? secondaryProject.titleJa : secondaryProject.titleEn}
          </h3>
          <p className="mt-0.5 font-mono-tech text-[11px] font-medium text-[#5C5C5C]">
            {isJa ? secondaryProject.subtitleJa : secondaryProject.subtitleEn}
          </p>

          <div className="my-4 h-[156px]">
            <MockupScreen theme={secondaryProject.mockupTheme} lang={lang} />
          </div>

          <p className="text-[13px] leading-relaxed text-[#5C5C5C]">
            {isJa ? secondaryProject.problemOneLineJa : secondaryProject.problemOneLineEn}
          </p>

          <ul className="mt-3.5 space-y-1.5 border-t border-black/9 pt-3">
            {(isJa ? secondaryProject.metricsJa : secondaryProject.metricsEn).map((m) => (
              <li
                key={m}
                className="flex items-center justify-between font-mono-tech text-[11px] text-[#111111]"
              >
                <span>{m}</span>
                <span className="h-px flex-1 mx-2 bg-black/10" aria-hidden="true" />
                <span className="text-[#E63946] font-medium">OK</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t border-black/9 pt-4">
          <div className="flex flex-wrap gap-1.5">
            {secondaryProject.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-[2px] border border-black/12 bg-[#FFFFFF] px-2 py-0.5 font-mono-tech text-[10px] text-[#111111]"
              >
                {tag}
              </span>
            ))}
          </div>

          {isAllowlistedHttpsUrl(secondaryProject.liveUrl) && (
            <a
              href={secondaryProject.liveUrl}
              rel="noopener noreferrer"
              role="button"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#111111] px-4 py-2.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#FFFFFF] hover:bg-[#E63946]"
            >
              <span>{t.launchBtn}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </article>
    </div>
  );
};
