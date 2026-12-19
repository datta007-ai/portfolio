// ============================================================================
// Typed HTTPS-Only External Link Allowlist
// Every outbound <a href> and Figma embed originates strictly from this file.
// ============================================================================

export type HttpsUrl = `https://${string}`;

export const EXTERNAL_LINKS = {
  linkedinProfile: 'https://www.linkedin.com/in/datta-ayyagari-6823022b7/',
  githubProfile: 'https://github.com/datta007-ai/profile',
  figmaProfile: 'https://www.figma.com/@ayyagari_f2977c',
  figmaEmbed:
    'https://www.figma.com/embed?embed_host=share&url=https%3A%2F%2Fwww.figma.com%2Fcommunity',
  theInvestmentCase: 'https://dcf-valuation-woad.vercel.app/',
  krishnaCorridor: 'https://daa-fawn-eight.vercel.app/',
  srmPortalFigma: 'https://www.figma.com/@ayyagari_f2977c',
  hackRankerProfile: 'https://www.hackerrank.com/',
  googleGearVerify: 'https://www.linkedin.com/in/datta-ayyagari-6823022b7/',
  credentialFallbackVerify: 'https://www.linkedin.com/in/datta-ayyagari-6823022b7/',
} as const satisfies Record<string, HttpsUrl>;

export type ExternalLinkKey = keyof typeof EXTERNAL_LINKS;

const ALLOWED_EXTERNAL_SET = new Set<string>(Object.values(EXTERNAL_LINKS));

/**
 * Validates that a URL uses strict `https:` and belongs to `EXTERNAL_LINKS`.
 */
export function isAllowlistedHttpsUrl(rawUrl: string): rawUrl is HttpsUrl {
  if (typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' && ALLOWED_EXTERNAL_SET.has(parsed.href);
  } catch {
    return false;
  }
}

/**
 * Retrieves an allowlisted HTTPS link after runtime validation.
 */
export function getAllowlistedLink(key: ExternalLinkKey): HttpsUrl {
  const candidate = EXTERNAL_LINKS[key];
  if (!isAllowlistedHttpsUrl(candidate)) {
    throw new Error(`Blocked non-allowlisted external link key: ${key}`);
  }
  return candidate;
}

/**
 * Returns the Figma embed URL only after verifying strict `https://www.figma.com` origin.
 */
export function getSafeFigmaEmbedUrl(): HttpsUrl {
  const embed = EXTERNAL_LINKS.figmaEmbed;
  const parsed = new URL(embed);
  if (parsed.protocol !== 'https:' || parsed.origin !== 'https://www.figma.com') {
    throw new Error('Blocked unsafe Figma embed origin');
  }
  return embed;
}
