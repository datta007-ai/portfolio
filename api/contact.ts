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

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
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
    return jsonResponse({ success: false, message: 'Method not allowed.' }, 405);
  }

  const contentType = req.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return jsonResponse({ success: false, message: 'Unsupported media type.' }, 415);
  }

  if (!isAllowedRequestOrigin(req)) {
    return jsonResponse({ success: false, message: 'Forbidden origin.' }, 403);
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

  // Hidden honeypot field — silently accept bots without forwarding
  const botcheck = typeof body.botcheck === 'string' ? body.botcheck.trim() : '';
  if (botcheck.length > 0) {
    return jsonResponse({ success: true }, 200);
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const rawSource = typeof body.source === 'string' ? body.source.trim() : '';
  const rawPurpose =
    typeof body.purpose === 'string'
      ? body.purpose.trim()
      : typeof body.inquiryType === 'string'
      ? body.inquiryType.trim()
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
