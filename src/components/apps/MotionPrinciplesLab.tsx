import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Folder, Layers, Sparkles } from 'lucide-react';
import { translations, LanguageMode } from '../../data/translations';
import {
  ANTICIPATION_POSE,
  ANTICIPATION_WINDUP_MS,
  EXAGGERATED_POP_SCALE,
  EXAGGERATED_TRANSITION,
  FOLLOW_THROUGH_DELAY_SEC,
  POSE_SPRING,
  SLOW_IN_OUT_EASE,
  SNAPPY_TRANSITION,
  SQUASH_STRETCH_PRESS,
  SQUASH_STRETCH_SPRING,
} from '../../lib/motionPrinciples';

interface MotionPrinciplesLabProps {
  lang: LanguageMode;
}

const DemoCardShell: React.FC<{
  num: string;
  title: string;
  hint: string;
  children: React.ReactNode;
}> = ({ num, title, hint, children }) => (
  <div className="flex flex-col justify-between border border-[var(--border)] bg-[var(--surface-card)] p-3.5 text-[var(--ink)]">
    <div className="mb-2.5 flex items-start justify-between gap-2">
      <div>
        <div className="flex items-center gap-2">
          <span className="rounded-[2px] border border-[var(--border)] bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold text-[var(--ink)]">
            {num}
          </span>
          <h4 className="text-xs font-bold tracking-tight text-[var(--ink)]">{title}</h4>
        </div>
        <p className="mt-1 font-mono-tech text-[10px] text-[var(--mute)]">{hint}</p>
      </div>
    </div>
    <div className="relative flex h-[92px] items-center justify-center overflow-hidden border border-[var(--border)] bg-[var(--surface-subtle)] p-3">
      {children}
    </div>
  </div>
);

export const MotionPrinciplesLab: React.FC<MotionPrinciplesLabProps> = ({ lang }) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const t = translations[lang].apps.uiLab;
  const cards = t.motionCards;

  // Individual card interactive states
  const [pressed01, setPressed01] = useState(false);
  const [stage02, setStage02] = useState<'idle' | 'windup' | 'launched'>('idle');
  const [staged03, setStaged03] = useState(false);
  const [pose04, setPose04] = useState<0 | 1 | 2>(0);
  const [follow05, setFollow05] = useState(false);
  const [race06, setRace06] = useState(false);
  const [arc07, setArc07] = useState(false);
  const [sec08, setSec08] = useState(false);
  const [snap09, setSnap09] = useState<'A' | 'B'>('A');
  const [pop10, setPop10] = useState(false);

  const triggerAnticipation02 = () => {
    if (prefersReducedMotion) {
      setStage02((s) => (s === 'launched' ? 'idle' : 'launched'));
      return;
    }
    if (stage02 === 'launched') {
      setStage02('idle');
      return;
    }
    setStage02('windup');
    window.setTimeout(() => setStage02('launched'), ANTICIPATION_WINDUP_MS);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      {/* 01. Squash & Stretch */}
      <DemoCardShell num={cards[0].num} title={cards[0].title} hint={cards[0].hint}>
        <div className="flex items-center gap-3">
          <motion.button
            type="button"
            data-no-tactile=""
            onPointerDown={() => setPressed01(true)}
            onPointerUp={() => setPressed01(false)}
            onPointerLeave={() => setPressed01(false)}
            whileTap={prefersReducedMotion ? undefined : SQUASH_STRETCH_PRESS}
            transition={SQUASH_STRETCH_SPRING}
            className="rounded-full bg-[var(--ink)] px-4 py-2 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#FFFFFF] cursor-pointer"
          >
            {t.demoActionTrigger}
          </motion.button>
          <span className="rounded-[2px] border border-[var(--border)] bg-[var(--surface-card)] px-2 py-0.5 font-mono-tech text-[10px] text-[var(--mute)]">
            {pressed01 ? '1.12 × 0.86' : '1.00 × 1.00'}
          </span>
        </div>
      </DemoCardShell>

      {/* 02. Anticipation / Wind-up */}
      <DemoCardShell num={cards[1].num} title={cards[1].title} hint={cards[1].hint}>
        <button
          type="button"
          onClick={triggerAnticipation02}
          className="relative flex w-full h-full items-center justify-center gap-4 cursor-pointer"
        >
          <motion.span
            animate={
              prefersReducedMotion
                ? undefined
                : stage02 === 'windup'
                ? ANTICIPATION_POSE
                : { y: 0, scale: 1 }
            }
            transition={{ duration: 0.085 }}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-card)] text-[var(--ink)]"
          >
            <Folder className="h-5 w-5" />
          </motion.span>
          <motion.div
            animate={
              stage02 === 'launched'
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0.35, y: 10, scale: 0.9 }
            }
            transition={{ duration: 0.28, ease: SLOW_IN_OUT_EASE }}
            className="rounded-[2px] border border-[var(--border)] bg-[var(--surface-card)] px-3 py-1 font-mono-tech text-[10px] font-medium text-[var(--ink)]"
          >
            {stage02 === 'windup' ? '90ms WIND-UP' : stage02 === 'launched' ? 'OPENED' : 'READY'}
          </motion.div>
        </button>
      </DemoCardShell>

      {/* 03. Staging the Focus */}
      <DemoCardShell num={cards[2].num} title={cards[2].title} hint={cards[2].hint}>
        <button
          type="button"
          onClick={() => setStaged03((v) => !v)}
          className="relative flex w-full h-full items-center justify-between gap-2 cursor-pointer px-2"
        >
          <span
            className={`h-10 w-12 border border-[var(--border)] bg-[var(--surface-card)] transition-all duration-250 ${
              staged03 ? 'opacity-35 blur-[1.5px]' : 'opacity-100'
            }`}
          />
          <motion.span
            animate={{ scale: staged03 ? 1.08 : 1 }}
            transition={POSE_SPRING}
            className={`z-10 flex h-11 items-center gap-1.5 rounded-[2px] border px-3 font-mono-tech text-[10px] font-semibold ${
              staged03
                ? 'border-[var(--ink)] bg-[var(--ink)] text-[#FFFFFF] shadow-md'
                : 'border-[var(--border)] bg-[var(--surface-card)] text-[var(--ink)]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            FOCUS
          </motion.span>
          <span
            className={`h-10 w-12 border border-[var(--border)] bg-[var(--surface-card)] transition-all duration-250 ${
              staged03 ? 'opacity-35 blur-[1.5px]' : 'opacity-100'
            }`}
          />
        </button>
      </DemoCardShell>

      {/* 04. Pose to Pose */}
      <DemoCardShell num={cards[3].num} title={cards[3].title} hint={cards[3].hint}>
        <button
          type="button"
          onClick={() => setPose04((p) => ((p + 1) % 3) as 0 | 1 | 2)}
          className="flex w-full h-full items-center justify-between px-3 cursor-pointer"
        >
          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : pose04 === 0
                ? { rotate: 0, y: 0, scale: 1 }
                : pose04 === 1
                ? { rotate: -6, y: -4, scale: 1.05 }
                : { rotate: 6, y: 2, scale: 1.12 }
            }
            transition={POSE_SPRING}
            className="flex h-10 w-16 items-center justify-center border border-[var(--border)] bg-[var(--surface-card)] font-mono-tech text-[11px] font-bold text-[var(--ink)]"
          >
            POSE {pose04 + 1}
          </motion.div>
          <div className="flex gap-1.5">
            {(['REST', 'HOVER', 'ACTIVE'] as const).map((lbl, idx) => (
              <span
                key={lbl}
                className={`rounded-[2px] px-2 py-0.5 font-mono-tech text-[9px] font-medium ${
                  pose04 === idx
                    ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)]'
                    : 'bg-[var(--surface-card)] text-[var(--mute)] border border-[var(--border)]'
                }`}
              >
                {lbl}
              </span>
            ))}
          </div>
        </button>
      </DemoCardShell>

      {/* 05. Follow Through */}
      <DemoCardShell num={cards[4].num} title={cards[4].title} hint={cards[4].hint}>
        <button
          type="button"
          onClick={() => setFollow05((v) => !v)}
          className="relative flex w-full h-full items-center justify-start px-3 cursor-pointer"
        >
          <motion.div
            animate={{ x: follow05 ? 110 : 0 }}
            transition={POSE_SPRING}
            className="h-9 w-16 border border-[var(--ink)] bg-[var(--surface-card)] flex items-center justify-center font-mono-tech text-[10px] font-bold text-[var(--ink)]"
          >
            MAIN
          </motion.div>
          <motion.div
            animate={{ x: follow05 ? 114 : 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { ...POSE_SPRING, delay: FOLLOW_THROUGH_DELAY_SEC }
            }
            className="ml-2 h-6 w-6 rounded-full bg-[var(--ink)] flex items-center justify-center font-mono-tech text-[9px] font-bold text-[#FFFFFF]"
          >
            +45
          </motion.div>
        </button>
      </DemoCardShell>

      {/* 06. Slow In, Slow Out */}
      <DemoCardShell num={cards[5].num} title={cards[5].title} hint={cards[5].hint}>
        <button
          type="button"
          onClick={() => setRace06((v) => !v)}
          className="w-full space-y-2.5 cursor-pointer px-1"
        >
          <div className="flex items-center gap-2">
            <span className="w-14 text-left font-mono-tech text-[9px] text-[var(--mute)]">
              {t.demoLinear}
            </span>
            <div className="relative h-3 flex-1 bg-[var(--surface-card)] border border-[var(--border)]">
              <motion.span
                animate={{ x: race06 ? 132 : 0 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.65, ease: 'linear' }}
                className="block h-full w-4 bg-[var(--ink)]"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-14 text-left font-mono-tech text-[9px] font-semibold text-[var(--ink)]">
              {t.demoAsymmetric}
            </span>
            <div className="relative h-3 flex-1 bg-[var(--surface-card)] border border-[var(--border)]">
              <motion.span
                animate={{ x: race06 ? 132 : 0 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.65, ease: SLOW_IN_OUT_EASE }}
                className="block h-full w-4 bg-[var(--ink)]"
              />
            </div>
          </div>
        </button>
      </DemoCardShell>

      {/* 07. Moving in Arcs */}
      <DemoCardShell num={cards[6].num} title={cards[6].title} hint={cards[6].hint}>
        <button
          type="button"
          onClick={() => setArc07((v) => !v)}
          className="relative flex w-full h-full items-end justify-between px-4 pb-2 cursor-pointer"
        >
          <svg
            viewBox="0 0 180 56"
            className="pointer-events-none absolute inset-x-4 bottom-3 h-12 w-[calc(100%-32px)]"
            aria-hidden="true"
          >
            <path
              d="M10 48 Q90 -6 170 48"
              fill="none"
              stroke="rgba(29, 78, 216, 0.35)"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
          </svg>
          <motion.span
            animate={
              prefersReducedMotion
                ? { x: arc07 ? 138 : 0, y: 0 }
                : arc07
                ? { x: [0, 69, 138], y: [0, -34, 0] }
                : { x: [138, 69, 0], y: [0, -34, 0] }
            }
            transition={{ duration: 0.45, ease: SLOW_IN_OUT_EASE }}
            className="relative z-10 h-5 w-5 rounded-full bg-[var(--ink)] shadow-sm"
          />
          <span className="font-mono-tech text-[9px] text-[var(--mute)]">PARABOLIC ARC</span>
        </button>
      </DemoCardShell>

      {/* 08. Secondary Action */}
      <DemoCardShell num={cards[7].num} title={cards[7].title} hint={cards[7].hint}>
        <button
          type="button"
          onMouseEnter={() => setSec08(true)}
          onMouseLeave={() => setSec08(false)}
          onClick={() => setSec08((v) => !v)}
          className="relative flex items-center justify-center gap-3 w-full h-full cursor-pointer"
        >
          <div className="relative flex items-center justify-center">
            {sec08 && !prefersReducedMotion && (
              <motion.span
                initial={{ scale: 0.7, opacity: 0.55 }}
                animate={{ scale: 1.55, opacity: 0 }}
                transition={{ duration: 0.65, ease: SLOW_IN_OUT_EASE }}
                className="pointer-events-none absolute h-9 w-9 rounded-full border border-[var(--ink)]"
              />
            )}
            <motion.span
              animate={prefersReducedMotion ? undefined : { y: sec08 ? -3 : 0, scale: sec08 ? 1.08 : 1 }}
              transition={POSE_SPRING}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)]"
            >
              <Sparkles className="h-4 w-4" />
            </motion.span>
          </div>
          <motion.span
            animate={prefersReducedMotion ? undefined : { rotate: sec08 ? -4 : 0 }}
            transition={POSE_SPRING}
            className="rounded-[2px] border border-[var(--border)] bg-[var(--surface-card)] px-2 py-0.5 font-mono-tech text-[10px] font-medium text-[var(--ink)]"
          >
            {sec08 ? 'HALO + TILT' : 'IDLE'}
          </motion.span>
        </button>
      </DemoCardShell>

      {/* 09. Snappy Timing */}
      <DemoCardShell num={cards[8].num} title={cards[8].title} hint={cards[8].hint}>
        <div className="flex items-center gap-3">
          <div className="relative inline-flex rounded-full border border-[var(--border)] bg-[var(--surface-card)] p-0.5">
            {(['A', 'B'] as const).map((opt) => {
              const active = snap09 === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSnap09(opt)}
                  className={`relative z-10 h-8 w-10 rounded-full font-mono-tech text-[11px] font-semibold cursor-pointer ${
                    active ? 'text-[#FFFFFF]' : 'text-[var(--mute)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="lab-snappy-pill"
                      transition={prefersReducedMotion ? { duration: 0 } : SNAPPY_TRANSITION}
                      className="absolute inset-0 -z-10 rounded-full bg-[var(--ink)]"
                    />
                  )}
                  {opt}
                </button>
              );
            })}
          </div>
          <span className="font-mono-tech text-[10px] text-[var(--mute)]">160ms // STATE {snap09}</span>
        </div>
      </DemoCardShell>

      {/* 10. Exaggerated Feedback */}
      <DemoCardShell num={cards[9].num} title={cards[9].title} hint={cards[9].hint}>
        <motion.button
          type="button"
          data-no-tactile=""
          onClick={() => {
            setPop10(true);
            window.setTimeout(() => setPop10(false), 900);
          }}
          animate={
            pop10 && !prefersReducedMotion
              ? { scale: EXAGGERATED_POP_SCALE }
              : { scale: 1 }
          }
          transition={EXAGGERATED_TRANSITION}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono-tech text-[11px] font-semibold uppercase tracking-wider cursor-pointer ${
            pop10 ? 'bg-[var(--ink)] text-[#FFFFFF]' : 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)]'
          }`}
        >
          {pop10 && <Check className="h-3.5 w-3.5" />}
          <span>{pop10 ? '1.14x POPPED' : 'POP CHECK'}</span>
        </motion.button>
      </DemoCardShell>
    </div>
  );
};
