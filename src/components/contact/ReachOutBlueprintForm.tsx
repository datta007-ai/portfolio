import React, { useEffect, useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Loader2, RotateCcw, Send } from 'lucide-react';
import { LanguageMode, translations } from '../../data/translations';
import { SLOW_IN_OUT_EASE, SNAPPY_TRANSITION, SQUASH_STRETCH_PRESS } from '../../lib/motionPrinciples';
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

const DEFAULT_SOURCE: ReachOutSource = 'LinkedIn';
const DEFAULT_PURPOSE: ReachOutPurpose = 'Internship / Role';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    <fieldset disabled={disabled} className="space-y-2">
      <legend className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--bp-steel)]">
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
              whileTap={reducedMotion ? undefined : SQUASH_STRETCH_PRESS}
              className={`relative overflow-hidden rounded-full border px-3.5 py-1.5 font-mono-tech text-[11px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'border-[var(--bp-navy)] bg-transparent text-[var(--bp-navy-ink)]'
                  : 'border-[var(--bp-line)] bg-[var(--bp-card)] text-[var(--bp-ink)] hover:border-[var(--ink)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId={layoutKey}
                  transition={reducedMotion ? { duration: 0 } : SNAPPY_TRANSITION}
                  className="absolute inset-0 -z-0 rounded-full bg-[var(--bp-navy)]"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                {active && (
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--bp-navy-ink)]"
                    aria-hidden="true"
                  />
                )}
                {opt.label}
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
}

const FieldLabelRow: React.FC<FieldLabelRowProps> = ({
  htmlFor,
  indexTag,
  label,
  requiredTag,
}) => (
  <div className="flex w-full items-center justify-between gap-2">
    <label
      htmlFor={htmlFor}
      className="min-w-0 font-mono-tech text-[13px] font-medium uppercase tracking-[0.08em] text-[var(--bp-steel)]"
    >
      {indexTag} // {label}
    </label>
    <span className="shrink-0 whitespace-nowrap inline-flex items-center gap-1 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[var(--bp-steel)]">
      <span className="h-1.5 w-1.5 rounded-full bg-[var(--bp-ink)]" aria-hidden="true" />
      {requiredTag}
    </span>
  </div>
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

  const { detectedSource, source, setSource } = useReferrerSource();
  const [purpose, setPurpose] = useState<ReachOutPurpose>(DEFAULT_PURPOSE);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');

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
  };

  const clearFeedbackOnEdit = () => {
    if (status === 'error') {
      setStatus('idle');
      setErrorMessage('');
    } else if (status === 'success') {
      setStatus('idle');
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      setStatus('error');
      setErrorMessage(copy.errNameRequired);
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setStatus('error');
      setErrorMessage(copy.errEmailRequired);
      return;
    }
    if (!trimmedMessage) {
      setStatus('error');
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

  const isBusy = status === 'submitting';
  const inputBaseClass =
    'w-full rounded-[2px] border border-[var(--bp-line)] bg-[var(--bp-card)] px-3.5 py-2.5 text-sm text-[var(--bp-ink)] placeholder:text-[var(--bp-muted)] focus:outline-none focus:border-[var(--ink)] disabled:opacity-60 transition-colors';

  return (
    <div
      data-reach-out-panel={variant}
      style={{
        backgroundImage:
          'linear-gradient(to right, var(--bp-grid) 1px, transparent 1px), linear-gradient(to bottom, var(--bp-grid) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
      }}
      className={`relative rounded-[2px] border border-[var(--bp-line)] bg-[var(--bp-bg)] text-[var(--bp-ink)] ${
        isModal ? 'p-4 sm:p-5' : 'p-5 sm:p-7 lg:p-8'
      }`}
    >
      {/* Blueprint Header Rail */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--bp-line)] pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-mono-tech text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--bp-steel)]">
            <span className="h-2 w-2 rounded-full bg-[var(--ink)] shrink-0" aria-hidden="true" />
            <span>{copy.eyebrow}</span>
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-black tracking-tight text-[var(--bp-ink)]">
            {copy.heading}
          </h3>
          {!isModal && (
            <p className="text-xs sm:text-sm max-w-2xl leading-relaxed text-[var(--bp-steel)]">
              {copy.subheading}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 rounded-[2px] border border-[var(--bp-line)] bg-[var(--bp-card)] px-3 py-1.5 font-mono-tech text-[10px]">
          <span className="text-[var(--bp-muted)]">{copy.specNo}</span>
          <span className="text-[var(--bp-line)]" aria-hidden="true">
            |
          </span>
          <span className="font-semibold text-[var(--bp-ink)]">{computedSubject}</span>
        </div>
      </div>

      {/* Inline Success / Error Feedback */}
      <AnimatePresence mode="wait">
        {status === 'success' && (
          <motion.div
            key="reachout-success"
            role="status"
            aria-live="polite"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: SLOW_IN_OUT_EASE }}
            className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[var(--bp-navy)] border-l-4 border-l-[var(--ink)] bg-[var(--bp-card)] p-3.5"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink)]" />
              <div>
                <p className="text-xs sm:text-sm font-bold text-[var(--bp-ink)]">
                  {copy.successTitle}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--bp-steel)]">
                  {copy.successBody}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setStatus('idle')}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--bp-line)] bg-[var(--bp-bg)] px-3 py-1 font-mono-tech text-[10px] font-medium text-[var(--bp-ink)] hover:border-[var(--ink)] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3 text-[var(--ink)]" />
              <span>{copy.sendAnotherBtn}</span>
            </button>
          </motion.div>
        )}

        {status === 'error' && errorMessage && (
          <motion.div
            key="reachout-error"
            role="alert"
            aria-live="assertive"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: SLOW_IN_OUT_EASE }}
            className="mt-4 flex items-center gap-2.5 rounded-[2px] border border-[var(--ink)] border-l-4 bg-[var(--bp-card)] p-3 text-xs sm:text-sm"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-[var(--ink)]" />
            <span className="font-medium text-[var(--bp-ink)]">{errorMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Form */}
      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
        {detectedSource && (
          <div className="mb-1">
            <span
              data-referrer-badge={detectedSource}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--steel)]/35 bg-[var(--bp-card)] px-3 py-1 text-[11px] font-medium text-[var(--bp-ink)] shadow-xs"
            >
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]"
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <FieldLabelRow
              htmlFor={`${instanceId}-name`}
              indexTag="03"
              label={copy.nameLabel}
              requiredTag={copy.requiredTag}
            />
            <input
              id={`${instanceId}-name`}
              name="name"
              type="text"
              required
              autoComplete="name"
              disabled={isBusy}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearFeedbackOnEdit();
              }}
              placeholder={copy.namePlaceholder}
              className={inputBaseClass}
            />
          </div>

          <div className="space-y-1.5">
            <FieldLabelRow
              htmlFor={`${instanceId}-email`}
              indexTag="04"
              label={copy.emailLabel}
              requiredTag={copy.requiredTag}
            />
            <input
              id={`${instanceId}-email`}
              name="email"
              type="email"
              required
              autoComplete="email"
              disabled={isBusy}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFeedbackOnEdit();
              }}
              placeholder={copy.emailPlaceholder}
              className={inputBaseClass}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <FieldLabelRow
            htmlFor={`${instanceId}-message`}
            indexTag="05"
            label={copy.messageLabel}
            requiredTag={copy.requiredTag}
          />
          <textarea
            id={`${instanceId}-message`}
            name="message"
            required
            rows={isModal ? 3 : 4}
            disabled={isBusy}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              clearFeedbackOnEdit();
            }}
            placeholder={copy.messagePlaceholder}
            className={`${inputBaseClass} resize-y`}
          />
        </div>

        <div
          data-form-actions=""
          className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--bp-line)] pt-4"
        >
          <span className="font-mono-tech text-[13px] tracking-wider uppercase text-[var(--bp-muted)]">
            {source} · {purpose}
          </span>

          <div className="flex flex-wrap items-center gap-2.5">
            <CopyStackEmailButton
              label={convT.copyStackEmailBtn}
              copiedLabel={convT.copiedStackEmailBtn}
              summary={convT.stackSummary}
            />

            <motion.button
              type="submit"
              disabled={isBusy}
              data-no-tactile=""
              whileTap={prefersReducedMotion || isBusy ? undefined : SQUASH_STRETCH_PRESS}
              className="group inline-flex items-center gap-2 rounded-full bg-[var(--bp-navy)] px-6 py-2.5 font-mono-tech text-[13px] font-semibold uppercase tracking-wider text-[var(--bp-navy-ink)] hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed transition-opacity cursor-pointer"
            >
              {isBusy ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-current" aria-hidden="true" />
                  <span>{copy.sendingBtn}</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5 text-current" aria-hidden="true" />
                  <span>{copy.submitBtn}</span>
                </>
              )}
            </motion.button>
          </div>
        </div>
      </form>
    </div>
  );
};
