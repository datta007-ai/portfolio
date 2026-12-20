import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, Check, CheckCircle2, Copy, Loader2, RotateCcw, Send } from 'lucide-react';
import { LanguageMode, translations } from '../../data/translations';
import { SLOW_IN_OUT_EASE, SNAPPY_TRANSITION } from '../../lib/motionPrinciples';
import { copyTextSafely, getContactEmail } from '../../lib/security';
import { CopyStackEmailButton } from '../RecruiterConversion';
import { useReferrerSource } from '../../hooks/useReferrerSource';

export const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

export type ReachOutSource =
  | 'LinkedIn'
  | 'GitHub'
  | 'Figma'
  | 'Referral'
  | 'Search'
  | 'Other';

export type ReachOutPurpose =
  | 'Internship / Role'
  | 'Freelance Project'
  | 'UI/UX Design'
  | 'Collaboration'
  | 'Just saying hi';

interface ReachOutBlueprintFormProps {
  lang: LanguageMode;
  variant?: 'section' | 'modal';
  onSubmittingChange?: (submitting: boolean) => void;
}

type SubmitStatus = 'idle' | 'submitting' | 'success' | 'error';
type FieldKey = 'name' | 'email' | 'message';

const DEFAULT_SOURCE: ReachOutSource = 'LinkedIn';
const DEFAULT_PURPOSE: ReachOutPurpose = 'Internship / Role';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_MESSAGE_CHARS = 1000;

/**
 * Resolves the public Web3Forms key cleanly across Next-style env references
 * and Vite's `import.meta.env` without throwing when `process` is absent.
 */
function resolveWeb3FormsAccessKey(): string {
  const nextKey =
    typeof process !== 'undefined' && process && typeof process === 'object' && 'env' in process
      ? (process as { env?: Record<string, string | undefined> }).env?.NEXT_PUBLIC_WEB3FORMS_KEY
      : undefined;
  const viteKey = import.meta.env?.VITE_WEB3FORMS_KEY;
  return (nextKey || viteKey || '').trim();
}

interface PillOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

interface PillSelectorGroupProps<T extends string> {
  indexTag: string;
  legend: string;
  options: readonly PillOption<T>[];
  selected: T;
  layoutKey: string;
  disabled: boolean;
  reducedMotion: boolean;
  onSelect: (value: T) => void;
}

function PillSelectorGroup<T extends string>({
  indexTag,
  legend,
  options,
  selected,
  layoutKey,
  disabled,
  reducedMotion,
  onSelect,
}: PillSelectorGroupProps<T>) {
  return (
    <fieldset disabled={disabled} className="space-y-2.5 min-w-0">
      <legend className="font-mono-tech text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#8A8A85]">
        {indexTag} // {legend}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = selected === opt.value;
          return (
            <motion.button
              key={opt.value}
              type="button"
              data-no-tactile=""
              aria-pressed={active}
              onClick={() => onSelect(opt.value)}
              whileTap={reducedMotion ? undefined : { scale: 0.97 }}
              transition={reducedMotion ? { duration: 0 } : SNAPPY_TRANSITION}
              className={`relative inline-flex h-[34px] items-center overflow-hidden rounded-full border px-3.5 text-[12.5px] font-medium tracking-[-0.01em] transition-all cursor-pointer ${
                active
                  ? 'border-[#F4F4F2] bg-transparent text-[#0D0D0D] shadow-[0_6px_18px_-8px_rgba(244,244,242,0.45)]'
                  : 'border-[rgba(244,244,242,0.14)] bg-[rgba(255,255,255,0.03)] text-[#A8A8A2] hover:border-[rgba(244,244,242,0.32)] hover:text-[#F4F4F2]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId={layoutKey}
                  transition={reducedMotion ? { duration: 0 } : SNAPPY_TRANSITION}
                  className="absolute inset-0 -z-0 rounded-full bg-[#F4F4F2]"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap">
                {active && (
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#0D0D0D]"
                    aria-hidden="true"
                  />
                )}
                <span>{opt.label}</span>
              </span>
            </motion.button>
          );
        })}
      </div>
    </fieldset>
  );
}

interface FieldLabelRowProps {
  htmlFor: string;
  indexTag: string;
  label: string;
  requiredTag: string;
  isFocused: boolean;
  isInvalid: boolean;
}

const FieldLabelRow: React.FC<FieldLabelRowProps> = ({
  htmlFor,
  indexTag,
  label,
  requiredTag,
  isFocused,
  isInvalid,
}) => (
  <div className="flex w-full items-center justify-between gap-2">
    <label
      htmlFor={htmlFor}
      className={`min-w-0 font-mono-tech text-[10.5px] font-medium uppercase tracking-[0.14em] transition-colors ${
        isFocused || isInvalid ? 'text-[#F4F4F2]' : 'text-[#8A8A85]'
      }`}
    >
      {indexTag} // {label}
    </label>
    <span
      className={`shrink-0 whitespace-nowrap font-mono-tech text-[10px] font-medium uppercase tracking-[0.12em] transition-colors ${
        isInvalid
          ? 'text-[#F4F4F2]'
          : isFocused
          ? 'text-[rgba(244,244,242,0.72)]'
          : 'text-[rgba(244,244,242,0.34)]'
      }`}
    >
      {requiredTag}
    </span>
  </div>
);

const CornerCrosshair: React.FC<{ positionClass: string }> = ({ positionClass }) => (
  <span
    aria-hidden="true"
    className={`pointer-events-none absolute z-20 h-[7px] w-[7px] ${positionClass}`}
  >
    <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-[rgba(244,244,242,0.20)]" />
    <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-[rgba(244,244,242,0.20)]" />
  </span>
);

export const ReachOutBlueprintForm: React.FC<ReachOutBlueprintFormProps> = ({
  lang,
  variant = 'section',
  onSubmittingChange,
}) => {
  const instanceId = useId();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const copy = translations[lang].apps.contact.reachOut;
  const convT = translations[lang].conversionPack;
  const isModal = variant === 'modal';
  const isJa = lang === 'ja';

  const cardRef = useRef<HTMLDivElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const [finePointer, setFinePointer] = useState(false);

  const { detectedSource, source, setSource } = useReferrerSource();
  const [purpose, setPurpose] = useState<ReachOutPurpose>(DEFAULT_PURPOSE);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [focusedField, setFocusedField] = useState<FieldKey | null>(null);
  const [invalidField, setInvalidField] = useState<FieldKey | null>(null);
  const [emailCopied, setEmailCopied] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: fine)');
    const sync = () => setFinePointer(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  useEffect(() => {
    onSubmittingChange?.(status === 'submitting');
  }, [status, onSubmittingChange]);

  useEffect(() => {
    return () => {
      onSubmittingChange?.(false);
    };
  }, [onSubmittingChange]);

  const computedSubject = `New Portfolio Inquiry — ${purpose}`;

  const resetFormFields = () => {
    setSource(detectedSource ?? DEFAULT_SOURCE);
    setPurpose(DEFAULT_PURPOSE);
    setName('');
    setEmail('');
    setMessage('');
    setInvalidField(null);
  };

  const clearFeedbackOnEdit = (field?: FieldKey) => {
    if (field && invalidField === field) {
      setInvalidField(null);
    }
    if (status === 'error') {
      setStatus('idle');
      setErrorMessage('');
    } else if (status === 'success') {
      setStatus('idle');
    }
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!finePointer || prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    cardRef.current.style.setProperty('--mx', `${x}px`);
    cardRef.current.style.setProperty('--my', `${y}px`);
  };

  const handleCopyEmail = async () => {
    const ok = await copyTextSafely(getContactEmail());
    if (ok) {
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 1800);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage('');
    setInvalidField(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      setStatus('error');
      setInvalidField('name');
      setErrorMessage(copy.errNameRequired);
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setStatus('error');
      setInvalidField('email');
      setErrorMessage(copy.errEmailRequired);
      return;
    }
    if (!trimmedMessage) {
      setStatus('error');
      setInvalidField('message');
      setErrorMessage(copy.errMessageRequired);
      return;
    }

    const accessKey = resolveWeb3FormsAccessKey();
    if (!accessKey) {
      setStatus('error');
      setErrorMessage(copy.errMissingKey);
      return;
    }

    setStatus('submitting');

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: accessKey,
          subject: computedSubject,
          name: trimmedName,
          email: trimmedEmail,
          source,
          purpose,
          message: trimmedMessage,
        }),
      });

      const payload: { success?: boolean; message?: string } | null = await response
        .json()
        .catch(() => null);

      if (!response.ok || !payload?.success) {
        throw new Error(payload?.message || copy.errSubmitFailed);
      }

      resetFormFields();
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setErrorMessage(err instanceof Error && err.message ? err.message : copy.errSubmitFailed);
    }
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !isBusy) {
      e.preventDefault();
      formRef.current?.requestSubmit();
    }
  };

  const isBusy = status === 'submitting';
  const inputBaseClass =
    'w-full rounded-[10px] border border-[rgba(244,244,242,0.12)] bg-[rgba(255,255,255,0.03)] px-3.5 py-2.5 text-[14px] text-[#F4F4F2] placeholder:text-[#6E6E6A] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] focus:outline-none focus:border-[rgba(244,244,242,0.65)] focus:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_0_0_3px_rgba(244,244,242,0.08)] disabled:opacity-55 transition-[border-color,box-shadow,background-color] duration-150';

  const sourceLabel =
    (copy.sources as readonly PillOption<ReachOutSource>[]).find((opt) => opt.value === source)
      ?.label ?? source;
  const purposeLabel =
    (copy.purposes as readonly PillOption<ReachOutPurpose>[]).find((opt) => opt.value === purpose)
      ?.label ?? purpose;

  return (
    <div
      ref={cardRef}
      data-reach-out-panel={variant}
      onPointerMove={handleCardPointerMove}
      style={{
        background: 'rgba(16, 16, 16, 0.72)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid rgba(244, 244, 242, 0.10)',
        boxShadow:
          'inset 0 1px 0 rgba(255, 255, 255, 0.07), 0 24px 60px -20px rgba(0, 0, 0, 0.65)',
      }}
      className={`group/card relative overflow-hidden rounded-[16px] text-[#F4F4F2] antialiased ${
        isModal ? 'p-5 sm:p-6' : 'p-6 sm:p-8 lg:p-9'
      }`}
    >
      {/* Masked internal architectural blueprint grid */}
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(244, 244, 242, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(244, 244, 242, 0.045) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
          maskImage:
            'radial-gradient(ellipse 88% 82% at 50% 42%, #000 35%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 88% 82% at 50% 42%, #000 35%, transparent 100%)',
        }}
        className="pointer-events-none absolute inset-0 z-0"
      />

      {/* Pointer-reactive monochrome rim sheen (desktop fine pointer only) */}
      {finePointer && !prefersReducedMotion && (
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(420px circle at var(--mx, 50%) var(--my, 0%), rgba(255, 255, 255, 0.055), transparent 62%)',
          }}
          className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
        />
      )}

      {/* 4 corner 7px + registration crosshairs */}
      <CornerCrosshair positionClass="left-3 top-3" />
      <CornerCrosshair positionClass="right-3 top-3" />
      <CornerCrosshair positionClass="left-3 bottom-3" />
      <CornerCrosshair positionClass="right-3 bottom-3" />

      <div className="relative z-10">
        {/* Header Hierarchy — Mixed Editorial Headline + Live Subject Pill */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-[rgba(244,244,242,0.10)] pb-5">
          <div className="space-y-1.5 min-w-0">
            <h3 className="font-display text-[28px] sm:text-[34px] font-bold leading-[1.06] tracking-[-0.035em] text-[#F4F4F2]">
              {isJa ? (
                copy.heading
              ) : (
                <>
                  Reach{' '}
                  <span className="font-editorial-serif font-normal italic tracking-[-0.01em] text-[#F4F4F2]">
                    out.
                  </span>
                </>
              )}
            </h3>
            {!isModal && (
              <p className="max-w-xl text-[13.5px] sm:text-[14px] leading-[1.55] text-[#9A9A95]">
                {copy.subheading}
              </p>
            )}
          </div>

          {/* Live Subject Pill anchored flush top-right */}
          <div className="shrink-0 self-start rounded-[10px] border border-[rgba(244,244,242,0.12)] bg-[rgba(255,255,255,0.03)] px-3 py-2">
            <div className="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#8A8A85]">
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full bg-[#F4F4F2] ${
                  prefersReducedMotion ? '' : 'animate-pulse'
                }`}
              />
              <span>{copy.subjectLabel}</span>
            </div>
            <div className="mt-1 min-w-0 overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={purpose}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.16, ease: SLOW_IN_OUT_EASE }}
                  className="font-mono-tech text-[11px] font-medium text-[#F4F4F2] whitespace-nowrap"
                >
                  {computedSubject}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Inline Error Feedback */}
        <AnimatePresence initial={false}>
          {status === 'error' && errorMessage && (
            <motion.div
              key="reachout-error"
              role="alert"
              aria-live="assertive"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: SLOW_IN_OUT_EASE }}
              className="mt-5 flex items-center gap-2.5 rounded-[10px] border border-[rgba(244,244,242,0.35)] bg-[rgba(255,255,255,0.05)] px-3.5 py-2.5 text-[13px]"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-[#F4F4F2]" />
              <span className="font-medium text-[#F4F4F2]">{errorMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Success Confirmation View */}
        <AnimatePresence initial={false}>
          {status === 'success' ? (
            <motion.div
              key="reachout-success"
              role="status"
              aria-live="polite"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: SLOW_IN_OUT_EASE }}
              className="mt-6 rounded-[12px] border border-[rgba(244,244,242,0.16)] bg-[rgba(255,255,255,0.03)] p-6 sm:p-7"
            >
              <div className="flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.16em] text-[#9A9A95]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F4F4F2]" />
                <span>
                  {isJa ? '送信完了 // 受信しました' : 'DISPATCHED // MESSAGE RECEIVED'}
                </span>
              </div>
              <p className="mt-3 font-display text-[22px] sm:text-[26px] font-bold tracking-[-0.03em] text-[#F4F4F2]">
                {copy.successTitle}
              </p>
              <p className="mt-1.5 max-w-lg text-[14px] leading-[1.55] text-[#9A9A95]">
                {copy.successBody}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setStatus('idle')}
                  className="inline-flex h-[36px] items-center gap-1.5 rounded-full border border-[rgba(244,244,242,0.2)] bg-[rgba(255,255,255,0.05)] px-4 font-mono-tech text-[11px] font-medium uppercase tracking-[0.1em] text-[#F4F4F2] transition hover:border-[rgba(244,244,242,0.45)] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isJa ? '別のメッセージを送る' : 'Send another'}</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <form
              key="reachout-form"
              ref={formRef}
              onSubmit={handleSubmit}
              noValidate
              className="mt-6 space-y-6"
            >
              {detectedSource && (
                <div>
                  <span
                    data-referrer-badge={detectedSource}
                    className="inline-flex items-center gap-2 rounded-full border border-[rgba(244,244,242,0.16)] bg-[rgba(255,255,255,0.04)] px-3 py-1 text-[11.5px] font-medium text-[#EAEAE6]"
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F4F4F2]"
                      aria-hidden="true"
                    />
                    <span>
                      {copy.referrerGreetingPrefix}
                      {(copy.sources as readonly PillOption<ReachOutSource>[]).find(
                        (opt) => opt.value === detectedSource
                      )?.label ?? detectedSource}
                      {copy.referrerGreetingSuffix}
                    </span>
                  </span>
                </div>
              )}

              {/* 2-Column Swiss Grid for 01 & 02 */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                <PillSelectorGroup
                  indexTag="01"
                  legend={copy.sourceQuestion}
                  options={copy.sources as readonly PillOption<ReachOutSource>[]}
                  selected={source}
                  layoutKey={`${instanceId}-source-pill`}
                  disabled={isBusy}
                  reducedMotion={prefersReducedMotion}
                  onSelect={(val) => {
                    setSource(val);
                    clearFeedbackOnEdit();
                  }}
                />

                <PillSelectorGroup
                  indexTag="02"
                  legend={copy.purposeQuestion}
                  options={copy.purposes as readonly PillOption<ReachOutPurpose>[]}
                  selected={purpose}
                  layoutKey={`${instanceId}-purpose-pill`}
                  disabled={isBusy}
                  reducedMotion={prefersReducedMotion}
                  onSelect={(val) => {
                    setPurpose(val);
                    clearFeedbackOnEdit();
                  }}
                />
              </div>

              {/* 2-Column Swiss Grid for 03 (Name) & 04 (Email) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-8">
                <div className="space-y-2">
                  <FieldLabelRow
                    htmlFor={`${instanceId}-name`}
                    indexTag="03"
                    label={copy.nameLabel}
                    requiredTag={copy.requiredTag}
                    isFocused={focusedField === 'name'}
                    isInvalid={invalidField === 'name'}
                  />
                  <input
                    id={`${instanceId}-name`}
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    disabled={isBusy}
                    value={name}
                    onFocus={() => setFocusedField('name')}
                    onBlur={() => setFocusedField((prev) => (prev === 'name' ? null : prev))}
                    onChange={(e) => {
                      setName(e.target.value);
                      clearFeedbackOnEdit('name');
                    }}
                    placeholder={copy.namePlaceholder}
                    className={inputBaseClass}
                  />
                </div>

                <div className="space-y-2">
                  <FieldLabelRow
                    htmlFor={`${instanceId}-email`}
                    indexTag="04"
                    label={copy.emailLabel}
                    requiredTag={copy.requiredTag}
                    isFocused={focusedField === 'email'}
                    isInvalid={invalidField === 'email'}
                  />
                  <input
                    id={`${instanceId}-email`}
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    disabled={isBusy}
                    value={email}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField((prev) => (prev === 'email' ? null : prev))}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearFeedbackOnEdit('email');
                    }}
                    placeholder={copy.emailPlaceholder}
                    className={inputBaseClass}
                  />
                </div>
              </div>

              {/* 05 Message Textarea with Inline Footer Bar */}
              <div className="space-y-2">
                <FieldLabelRow
                  htmlFor={`${instanceId}-message`}
                  indexTag="05"
                  label={copy.messageLabel}
                  requiredTag={copy.requiredTag}
                  isFocused={focusedField === 'message'}
                  isInvalid={invalidField === 'message'}
                />
                <div
                  className={`overflow-hidden rounded-[10px] border bg-[rgba(255,255,255,0.03)] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-[border-color,box-shadow] duration-150 ${
                    focusedField === 'message'
                      ? 'border-[rgba(244,244,242,0.65)] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_0_0_3px_rgba(244,244,242,0.08)]'
                      : 'border-[rgba(244,244,242,0.12)]'
                  }`}
                >
                  <textarea
                    id={`${instanceId}-message`}
                    name="message"
                    required
                    maxLength={MAX_MESSAGE_CHARS}
                    rows={isModal ? 3 : 4}
                    disabled={isBusy}
                    value={message}
                    onFocus={() => setFocusedField('message')}
                    onBlur={() => setFocusedField((prev) => (prev === 'message' ? null : prev))}
                    onKeyDown={handleTextareaKeyDown}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      clearFeedbackOnEdit('message');
                    }}
                    placeholder={copy.messagePlaceholder}
                    className="block w-full resize-none bg-transparent px-3.5 pt-3 pb-2 text-[14px] leading-[1.55] text-[#F4F4F2] placeholder:text-[#6E6E6A] focus:outline-none disabled:opacity-55"
                  />
                  <div className="flex items-center justify-between gap-2 border-t border-[rgba(244,244,242,0.08)] px-3.5 py-2 font-mono-tech text-[10px] text-[#7A7A76]">
                    <span className="tabular-nums">
                      {message.length} / {MAX_MESSAGE_CHARS}
                    </span>
                    <span className="hidden sm:inline tracking-[0.06em]">
                      {isJa ? '⌘ + Enter で送信' : '⌘ + Enter to send'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Footer */}
              <div
                data-form-actions=""
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-[rgba(244,244,242,0.10)] pt-5"
              >
                <div className="space-y-1">
                  <p className="inline-flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#EAEAE6]">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F4F4F2]"
                    />
                    <span>
                      {isJa ? '準備完了' : 'READY'} · {sourceLabel} → {purposeLabel}
                    </span>
                  </p>
                  <p className="font-mono-tech text-[10px] tracking-[0.06em] text-[#7A7A76]">
                    {isJa ? '通常 24時間以内に返信 · IST' : 'Typical reply < 24h · IST'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {isModal ? (
                    <CopyStackEmailButton
                      label={convT.copyStackEmailBtn}
                      copiedLabel={convT.copiedStackEmailBtn}
                      summary={convT.stackSummary}
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex h-[40px] items-center gap-2 rounded-full border border-[rgba(244,244,242,0.16)] bg-[rgba(255,255,255,0.03)] px-4 font-mono-tech text-[11px] font-medium text-[#F4F4F2] transition hover:border-[rgba(244,244,242,0.40)] hover:bg-[rgba(255,255,255,0.07)] cursor-pointer"
                    >
                      {emailCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#F4F4F2]" aria-hidden="true" />
                          <span>{isJa ? 'コピー完了' : 'Email copied'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[#9A9A95]" aria-hidden="true" />
                          <span>{isJa ? 'メールをコピー' : 'Copy email'}</span>
                        </>
                      )}
                    </button>
                  )}

                  <motion.button
                    type="submit"
                    disabled={isBusy}
                    data-no-tactile=""
                    whileTap={prefersReducedMotion || isBusy ? undefined : { scale: 0.97 }}
                    transition={prefersReducedMotion ? { duration: 0 } : SNAPPY_TRANSITION}
                    style={{
                      boxShadow: 'inset 0 1px 0 #FFFFFF, 0 8px 24px -10px rgba(244,244,242,0.45)',
                    }}
                    className="group/send inline-flex h-[40px] items-center gap-2 rounded-full bg-[#F4F4F2] px-6 font-mono-tech text-[11.5px] font-semibold uppercase tracking-[0.1em] text-[#0D0D0D] hover:bg-white disabled:opacity-55 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    {isBusy ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-current" aria-hidden="true" />
                        <span>{copy.sendingBtn}</span>
                      </>
                    ) : (
                      <>
                        <Send
                          className="h-3.5 w-3.5 text-current transition-transform duration-200 group-hover/send:translate-x-0.5 group-hover/send:-translate-y-0.5"
                          aria-hidden="true"
                        />
                        <span>{copy.submitBtn}</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </div>
            </form>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
