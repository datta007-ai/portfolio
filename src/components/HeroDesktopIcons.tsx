import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { WindowId } from '../data/portfolioData';
import { translations, LanguageMode } from '../data/translations';
import {
  ANTICIPATION_POSE,
  ANTICIPATION_WINDUP_MS,
  LaunchOriginOffset,
  SLOW_IN_OUT_EASE,
} from '../lib/motionPrinciples';

interface HeroDesktopIconsProps {
  lang: LanguageMode;
  introDismissed?: boolean;
  stageRef: React.RefObject<HTMLElement | null>;
  selectedIconId: string | null;
  stagedDim?: boolean;
  onSelectIcon: (id: string | null) => void;
  onOpenWindow: (windowId: WindowId, origin?: LaunchOriginOffset) => void;
}

const MacBlueFolderIcon: React.FC = () => (
  <svg
    viewBox="0 0 60 50"
    aria-hidden="true"
    className="h-11 w-[52px] drop-shadow-[0_6px_14px_rgba(37,99,235,0.22)]"
  >
    <path
      d="M5 9 C5 6.8 6.8 5 9 5 L22 5 C23.4 5 24.7 5.7 25.5 6.8 L28 10 L51 10 C53.2 10 55 11.8 55 14 L55 18 L5 18 Z"
      fill="#4299E1"
    />
    <rect x="9" y="11" width="42" height="7" rx="1.5" fill="#FFFFFF" opacity="0.92" />
    <path
      d="M4 17 C4 15.2 5.4 13.8 7.2 13.8 L52.8 13.8 C54.6 13.8 56 15.2 56 17 L55 41.5 C55 43.9 53.1 45.8 50.7 45.8 L9.3 45.8 C6.9 45.8 5 43.9 5 41.5 Z"
      fill="#63B3ED"
    />
    <line
      x1="7"
      y1="16.5"
      x2="53"
      y2="16.5"
      stroke="#FFFFFF"
      strokeOpacity="0.45"
      strokeWidth="1"
    />
  </svg>
);

interface FolderItemProps {
  label: string;
  tooltip: string;
  windowId: WindowId;
  selected: boolean;
  zBump: boolean;
  delayIdx: number;
  introDismissed: boolean;
  isDesktop: boolean;
  constraintsRef: React.RefObject<HTMLElement | null>;
  onSelect: () => void;
  onBringForward: () => void;
  onOpen: (id: WindowId, origin?: LaunchOriginOffset) => void;
}

const FolderItem: React.FC<FolderItemProps> = ({
  label,
  tooltip,
  windowId,
  selected,
  zBump,
  delayIdx,
  introDismissed,
  isDesktop,
  constraintsRef,
  onSelect,
  onBringForward,
  onOpen,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const folderRef = useRef<HTMLDivElement | null>(null);
  const downPosRef = useRef<{ x: number; y: number } | null>(null);
  const wasDraggedRef = useRef(false);
  const [hovered, setHovered] = useState(false);
  const [windingUp, setWindingUp] = useState(false);

  const triggerWithAnticipation = () => {
    const computeOrigin = (): LaunchOriginOffset | undefined => {
      const el = folderRef.current;
      if (!el) return undefined;
      const rect = el.getBoundingClientRect();
      return {
        x: rect.left + rect.width * 0.5 - window.innerWidth * 0.5,
        y: rect.top + rect.height * 0.5 - window.innerHeight * 0.5,
      };
    };

    const origin = computeOrigin();
    if (prefersReducedMotion) {
      onOpen(windowId, origin);
      return;
    }

    setWindingUp(true);
    window.setTimeout(() => {
      setWindingUp(false);
      onOpen(windowId, origin);
    }, ANTICIPATION_WINDUP_MS);
  };

  return (
    <motion.div
      ref={folderRef}
      drag={isDesktop && !prefersReducedMotion}
      dragConstraints={constraintsRef}
      dragMomentum={false}
      dragElastic={0.08}
      initial={
        prefersReducedMotion
          ? { opacity: 1 }
          : { opacity: 0, x: isDesktop ? 56 : 0, y: isDesktop ? 0 : 14 }
      }
      animate={
        !introDismissed && !prefersReducedMotion
          ? { opacity: 0, x: isDesktop ? 56 : 0, y: isDesktop ? 0 : 14 }
          : windingUp
          ? ANTICIPATION_POSE
          : { opacity: 1, x: 0, y: 0, scale: 1 }
      }
      transition={{
        duration: windingUp ? 0.085 : 0.56,
        delay: windingUp ? 0 : 0.16 + 0.08 * delayIdx,
        ease: SLOW_IN_OUT_EASE,
      }}
      whileDrag={{ scale: 1.05, zIndex: 45 }}
      onDragStart={() => {
        wasDraggedRef.current = true;
        onBringForward();
      }}
      onDragEnd={() => {
        window.setTimeout(() => {
          wasDraggedRef.current = false;
        }, 120);
      }}
      onPointerDown={(e) => {
        e.stopPropagation();
        downPosRef.current = { x: e.clientX, y: e.clientY };
        onBringForward();
        onSelect();
      }}
      onPointerUp={(e) => {
        e.stopPropagation();
        const start = downPosRef.current;
        downPosRef.current = null;
        if (!start) return;
        const dist = Math.hypot(e.clientX - start.x, e.clientY - start.y);
        if (dist < 5 && !wasDraggedRef.current) {
          triggerWithAnticipation();
        }
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerWithAnticipation();
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={label}
      style={{
        zIndex: zBump ? 36 : 30,
        animationDelay: `${delayIdx * 0.55}s`,
      }}
      className={`group relative flex w-[76px] min-h-[74px] flex-col items-center justify-center rounded-lg px-1 py-1.5 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)] transition-colors ${
        isDesktop ? 'cursor-pointer active:cursor-grabbing' : 'cursor-pointer'
      } ${prefersReducedMotion ? '' : 'animate-folder-idle'} ${
        selected ? 'bg-[#111111]/[0.06] ring-1 ring-black/15' : 'hover:bg-[#111111]/[0.03]'
      }`}
    >
      {hovered && isDesktop && (
        <div className="pointer-events-none absolute -top-7 right-0 whitespace-nowrap rounded-[2px] border border-black/12 bg-[#FFFFFF] px-2 py-0.5 font-mono-tech text-[9px] text-[#111111] shadow-sm z-40">
          {tooltip}
        </div>
      )}

      <MacBlueFolderIcon />

      <span
        className={`mt-1.5 whitespace-nowrap rounded-[2px] px-1.5 py-0.5 font-mono-tech text-[11px] font-medium leading-tight transition-colors ${
          selected ? 'bg-[#111111] text-[#FFFFFF]' : 'text-[#111111]'
        }`}
      >
        {label}
      </span>
    </motion.div>
  );
};

export const HeroDesktopIcons: React.FC<HeroDesktopIconsProps> = ({
  lang,
  introDismissed = true,
  stageRef,
  selectedIconId,
  stagedDim = false,
  onSelectIcon,
  onOpenWindow,
}) => {
  const t = translations[lang].desktop;
  const [frontId, setFrontId] = useState<string | null>(null);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const folders = [
    { id: 'folder_projects', windowId: 'projects' as WindowId, label: t.folders.projects },
    { id: 'folder_about', windowId: 'about_txt' as WindowId, label: t.folders.about },
    { id: 'folder_contact', windowId: 'contact' as WindowId, label: t.folders.contact },
  ];

  const stagedClass = stagedDim ? 'opacity-55 blur-[1.5px]' : 'opacity-100 blur-0';

  if (!isDesktop) {
    return (
      <div className={`relative z-30 mt-3 flex items-center justify-center gap-5 sm:gap-7 transition-all duration-300 ${stagedClass}`}>
        {folders.map((f, idx) => (
          <FolderItem
            key={f.id}
            label={f.label}
            tooltip={t.hintTooltip}
            windowId={f.windowId}
            selected={selectedIconId === f.id}
            zBump={frontId === f.id}
            delayIdx={idx}
            introDismissed={introDismissed}
            isDesktop={false}
            constraintsRef={stageRef}
            onSelect={() => onSelectIcon(f.id)}
            onBringForward={() => setFrontId(f.id)}
            onOpen={onOpenWindow}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      style={{ right: 'clamp(16px, 2.8vw, 44px)', top: '52%', transform: 'translateY(-50%)' }}
      className={`pointer-events-auto absolute z-30 flex flex-col items-center gap-5 transition-all duration-300 ${stagedClass}`}
    >
      {folders.map((f, idx) => (
        <FolderItem
          key={f.id}
          label={f.label}
          tooltip={t.hintTooltip}
          windowId={f.windowId}
          selected={selectedIconId === f.id}
          zBump={frontId === f.id}
          delayIdx={idx}
          introDismissed={introDismissed}
          isDesktop={true}
          constraintsRef={stageRef}
          onSelect={() => onSelectIcon(f.id)}
          onBringForward={() => setFrontId(f.id)}
          onOpen={onOpenWindow}
        />
      ))}
    </div>
  );
};
