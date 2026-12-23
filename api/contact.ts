export const config = {
  runtime: 'edge',
};

declare const process: { env?: Record<string, string | undefined> } | undefined;

const WEB3FORMS_SUBMIT_URL = 'https://api.web3forms.com/submit';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ALLOWED_ORIGINS = new Set([
  'https://ayyagaridatta.is-a.dev',
  'https://www.ayyagaridatta.is-a.dev',
  'https://datta-ayyagari.vercel.app',
  'http://localhost:5173',
  'http://localhost:4173',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:4173',
]);

const ALLOWED_SOURCES = new Set([
  'LinkedIn',
  'GitHub',
  'Figma',
  'Referral',
  'Search',
  'Other',
]);

const ALLOWED_PURPOSES = new Set([
  'Internship / Role',
  'Freelance Project',
  'UI/UX Design',
  'Collaboration',
  'Just saying hi',
]);

const ALLOWED_BODY_KEYS = new Set([
  'name',
  'email',
  'message',
  'source',
  'purpose',
  'inquiryType',
  'botcheck',
]);

// Best-effort per-isolate sliding-window rate limit (5 requests / 10 min per IP)
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const ipHits = new Map<string, number[]>();

function isRateLimited(req: Request): boolean {
  const fwd = req.headers.get('x-forwarded-for');
  const ip = (fwd ? fwd.split(',')[0] : req.headers.get('x-real-ip') || 'unknown').trim();
  const now = Date.now();
  const prev = ipHits.get(ip) ?? [];
  const recent = prev.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  if (ipHits.size > 500) {
    for (const [k, list] of ipHits) {
      if (list.every((ts) => now - ts >= RATE_LIMIT_WINDOW_MS)) ipHits.delete(k);
    }
  }
  return false;
}

function sanitizeText(raw: string): string {
  // Strip ASCII control chars except tab/LF/CR
  return raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  extraHeaders?: Record<string, string>
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function isAllowedRequestOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (origin) {
    return ALLOWED_ORIGINS.has(origin) || /^https:\/\/datta-ayyagari-[a-z0-9-]+\.vercel\.app$/.test(origin);
  }
  const referer = req.headers.get('referer');
  if (!referer) return false;
  try {
    const parsed = new URL(referer);
    return (
      ALLOWED_ORIGINS.has(parsed.origin) ||
      /^https:\/\/datta-ayyagari-[a-z0-9-]+\.vercel\.app$/.test(parsed.origin)
    );
  } catch {
    return false;
  }
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return jsonResponse({ success: false, message: 'Method not allowed.' }, 405, {
      Allow: 'POST',
    });
  }

  const contentType = req.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return jsonResponse({ success: false, message: 'Unsupported media type.' }, 415);
  }

  if (!isAllowedRequestOrigin(req)) {
    return jsonResponse({ success: false, message: 'Forbidden origin.' }, 403);
  }

  if (isRateLimited(req)) {
    return jsonResponse(
      { success: false, message: 'Too many requests. Please try again later.' },
      429,
      { 'Retry-After': '600' }
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await req.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return jsonResponse({ success: false, message: 'Invalid JSON payload.' }, 400);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return jsonResponse({ success: false, message: 'Malformed JSON body.' }, 400);
  }

  // Reject unexpected top-level fields
  for (const key of Object.keys(body)) {
    if (!ALLOWED_BODY_KEYS.has(key)) {
      return jsonResponse({ success: false, message: 'Unexpected field in payload.' }, 400);
    }
  }

  // Hidden honeypot field — silently accept bots without forwarding
  const botcheck = typeof body.botcheck === 'string' ? sanitizeText(body.botcheck) : '';
  if (botcheck.length > 0) {
    return jsonResponse({ success: true }, 200);
  }

  const name = typeof body.name === 'string' ? sanitizeText(body.name) : '';
  const email = typeof body.email === 'string' ? sanitizeText(body.email) : '';
  const message = typeof body.message === 'string' ? sanitizeText(body.message) : '';
  const rawSource = typeof body.source === 'string' ? sanitizeText(body.source) : '';
  const rawPurpose =
    typeof body.purpose === 'string'
      ? sanitizeText(body.purpose)
      : typeof body.inquiryType === 'string'
      ? sanitizeText(body.inquiryType)
      : '';

  if (!name || name.length > 100) {
    return jsonResponse({ success: false, message: 'Please provide a valid name.' }, 400);
  }
  if (!email || email.length > 160 || !EMAIL_PATTERN.test(email)) {
    return jsonResponse({ success: false, message: 'Please provide a valid email.' }, 400);
  }
  if (!message || message.length > 1000) {
    return jsonResponse({ success: false, message: 'Please provide a concise message.' }, 400);
  }

  const source = ALLOWED_SOURCES.has(rawSource) ? rawSource : 'Other';
  const purpose = ALLOWED_PURPOSES.has(rawPurpose) ? rawPurpose : 'Collaboration';

  const env = (typeof process !== 'undefined' ? process?.env : undefined) ?? {};
  const accessKey = (
    env.WEB3FORMS_ACCESS_KEY ||
    env.WEB3FORMS_KEY ||
    env.NEXT_WEB3FORMS_KEY ||
    env.VITE_WEB3FORMS_KEY ||
    env.NEXT_PUBLIC_WEB3FORMS_KEY ||
    ''
  ).trim();

  if (!accessKey) {
    console.error('[api/contact] Missing Web3Forms key in server environment.');
    return jsonResponse(
      { success: false, message: 'Contact service is not configured yet.' },
      503
    );
  }

  try {
    const upstream = await fetch(WEB3FORMS_SUBMIT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: accessKey,
        subject: `New Portfolio Inquiry — ${purpose}`,
        name,
        email,
        source,
        purpose,
        message,
      }),
      signal: AbortSignal.timeout(5000),
    });

    const data = (await upstream.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
    } | null;
    if (!upstream.ok || !data?.success) {
      console.error('[api/contact] Web3Forms rejected submission:', {
        status: upstream.status,
        message: data?.message ?? 'unknown',
      });
      return jsonResponse({ success: false, message: 'Unable to deliver inquiry right now.' }, 502);
    }

    return jsonResponse({ success: true }, 200);
  } catch (err) {
    console.error('[api/contact] Upstream fetch error:', err instanceof Error ? err.message : 'unknown');
    return jsonResponse({ success: false, message: 'Unable to deliver inquiry right now.' }, 502);
  }
}
