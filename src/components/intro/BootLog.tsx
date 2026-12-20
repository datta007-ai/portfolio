import React, { useEffect, useState } from 'react';

interface BootLogProps {
  isOpen: boolean;
  isExiting: boolean;
}

const BOOT_ENTRIES = [
  { atMs: 1000, text: '00:01 Loaded portrait', builtStep: 1 },
  { atMs: 2000, text: '00:02 Hung the name tag', builtStep: 2 },
  { atMs: 3000, text: '00:03 Bloomed sakura', builtStep: 3 },
  { atMs: 5000, text: '00:05 Waiting for a pull', builtStep: 3 },
] as const;

export const BootLog: React.FC<BootLogProps> = ({ isOpen, isExiting }) => {
  const [visibleSteps, setVisibleSteps] = useState<number>(0);

  useEffect(() => {
    if (!isOpen) {
      setVisibleSteps(0);
      return;
    }

    setVisibleSteps(0);
    const timers = BOOT_ENTRIES.map((entry, idx) =>
      window.setTimeout(() => {
        setVisibleSteps((prev) => Math.max(prev, idx + 1));
      }, entry.atMs)
    );

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [isOpen]);

  const builtCount = visibleSteps > 0 ? BOOT_ENTRIES[visibleSteps - 1].builtStep : 0;

  return (
    <aside
      aria-label="Intro Boot Log"
      className={`hidden sm:block pointer-events-none fixed bottom-6 right-6 z-30 w-[238px] rounded-[14px] border border-black/12 bg-[#FFFFFF]/95 p-3.5 shadow-[0_12px_32px_rgba(17,17,17,0.08)] backdrop-blur-md font-mono-tech text-[11px] text-[#111111] transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] origin-bottom-right ${
        isExiting ? 'scale-75 opacity-0' : 'scale-100 opacity-100'
      }`}
    >
      <div className="flex items-center justify-between border-b border-black/10 pb-2 mb-2">
        <span className="text-[10px] font-medium uppercase tracking-widest text-[#5C5C5C]">
          BOOT LOG
        </span>
        <span className="rounded-full bg-[#F1F0EB] px-2 py-0.5 text-[10px] font-medium text-[#111111] tabular-nums">
          Built {builtCount} / 4
        </span>
      </div>

      <ul className="space-y-1.5 min-h-[76px]">
        {BOOT_ENTRIES.slice(0, visibleSteps).map((entry, idx) => {
          const isLast = idx === BOOT_ENTRIES.length - 1;
          return (
            <li key={entry.atMs} className="flex items-center gap-1.5 leading-tight">
              <span
                className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                  isLast ? 'bg-[var(--ink)] animate-pulse' : 'bg-[#111111]'
                }`}
              />
              <span className="truncate">{entry.text}</span>
            </li>
          );
        })}
      </ul>
    </aside>
  );
};
