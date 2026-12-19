// ============================================================================
// Security Helpers: Allowlisted Navigation, Runtime Email, Validated Storage,
// Safe Mailto Encoding & Resilient Clipboard Copy
// ============================================================================

import { isAllowlistedHttpsUrl } from '../data/links';
import type { LanguageMode } from '../data/translations';

const LANG_STORAGE_KEY = 'portfolio_lang';

// Split parts avoid exposing plain-text email literals in static HTML or JS bundles
const EMAIL_USER_PARTS = ['ayyagari', 'datta07'] as const;
const EMAIL_HOST_PARTS = ['gmail', 'com'] as const;

/**
 * Assembles contact email strictly at runtime to deter static HTML/bundle scrapers.
 */
export function getContactEmail(): string {
  const user = `${EMAIL_USER_PARTS[0]}${EMAIL_USER_PARTS[1]}`;
  const host = `${EMAIL_HOST_PARTS[0]}.${EMAIL_HOST_PARTS[1]}`;
  return `${user}${String.fromCharCode(64)}${host}`;
}

/**
 * Validates `localStorage` strictly for language code (`"en"` | `"ja"`),
 * falling back to `"en"` for any invalid or corrupted value.
 */
export function getValidatedLanguage(): LanguageMode {
  if (typeof window === 'undefined') return 'en';
  try {
    const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
    return stored === 'ja' ? 'ja' : 'en';
  } catch {
    return 'en';
  }
}

/**
 * Persists strictly `"en"` or `"ja"` in `localStorage`.
 */
export function saveValidatedLanguage(lang: LanguageMode): void {
  if (typeof window === 'undefined') return;
  const safeLang: LanguageMode = lang === 'ja' ? 'ja' : 'en';
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, safeLang);
  } catch {
    // Ignore storage quota or private-mode restriction errors
  }
}

/**
 * Parses and validates an external URL before same-tab navigation.
 * Permits strictly allowlisted `https:` URLs.
 */
export function openSafeUrlSameTab(rawUrl: string): boolean {
  if (typeof window === 'undefined' || !isAllowlistedHttpsUrl(rawUrl)) {
    return false;
  }

  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return false;
    window.location.href = parsed.toString();
    return true;
  } catch {
    return false;
  }
}

/**
 * Builds a validated `mailto:` URI with `encodeURIComponent`-encoded query parameters.
 */
export function buildSafeMailtoUrl(
  rawEmail: string,
  options?: { subject?: string; body?: string }
): string | null {
  if (typeof rawEmail !== 'string') return null;
  const email = rawEmail.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return null;
  }

  const params: string[] = [];
  if (options?.subject) {
    params.push(`subject=${encodeURIComponent(options.subject)}`);
  }
  if (options?.body) {
    params.push(`body=${encodeURIComponent(options.body)}`);
  }

  const query = params.length > 0 ? `?${params.join('&')}` : '';
  return `mailto:${email}${query}`;
}

/**
 * Navigates safely to a validated `mailto:` link with encoded query parameters.
 */
export function openSafeMailto(
  rawEmail: string,
  options?: { subject?: string; body?: string }
): boolean {
  if (typeof window === 'undefined') return false;
  const safeHref = buildSafeMailtoUrl(rawEmail, options);
  if (!safeHref) return false;
  window.location.href = safeHref;
  return true;
}

/**
 * Copies text cleanly to the clipboard with DOM fallback and boolean return value.
 * Never rejects or produces unhandled promise rejections.
 */
export async function copyTextSafely(text: string): Promise<boolean> {
  if (typeof window === 'undefined' || typeof text !== 'string' || !text) {
    return false;
  }

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back gracefully when Clipboard API is restricted
  }

  let textarea: HTMLTextAreaElement | null = null;
  try {
    textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    return Boolean(document.execCommand('copy'));
  } catch {
    return false;
  } finally {
    if (textarea && textarea.parentNode) {
      textarea.parentNode.removeChild(textarea);
    }
  }
}
