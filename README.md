# Datta Ayyagari — Interactive UI/UX Portfolio

Single-viewport interactive desktop OS showcase built with React, TypeScript, Tailwind CSS, Framer Motion, and Lucide React.

## Development

```bash
npm ci
npm run dev
npm run build
```

## Architecture Highlights

- **Centralized External Allowlist (`src/data/links.ts`):** Every outbound `<a href>` and Figma embed originates from `EXTERNAL_LINKS` (`https:` only).
- **Runtime Contact Assembly (`src/lib/security.ts`):** Email is assembled strictly at runtime and shared via copy button or encoded `mailto:` invocation without plain-text HTML scraping exposure.
- **Validated Storage:** `localStorage` stores only `"en" | "ja"` under `portfolio_lang`, falling back to `"en"` on invalid values.
- **Sandboxed Embeds:** Optional Figma Community embeds restrict `<iframe>` execution with `sandbox="allow-scripts allow-same-origin"`, `referrerpolicy="no-referrer"`, `loading="lazy"`, and `https://www.figma.com` origin validation.

## Security checklist before each deploy

1. **Commit `package-lock.json` & pinned dependencies:** Ensure `package.json` dependency versions remain pinned cleanly (no `^` or `~` ranges) and `package-lock.json` is committed cleanly to the repository before deploying.
2. **Dependency vulnerability check:** Run `npm audit` and verify `found 0 vulnerabilities` (also confirm zero `.env*` files, secrets, or tokens in the repo).
3. **Production build verification:** Run `npx tsc --noEmit && npm run build` and confirm `dist/` outputs cleanly with zero inline scripts and valid `dist/.well-known/security.txt` and `dist/robots.txt`.
4. **Security headers verification (`vercel.json`):** After `npx vercel --prod`, inspect the live deployment at [securityheaders.com](https://securityheaders.com) to confirm `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security` all return expected grades.
5. **Lighthouse Best Practices audit:** Run Chrome DevTools Lighthouse on the deployed production URL and verify Best Practices (HTTPS, no console CSP errors, safe `rel="noopener noreferrer"` links, no deprecated APIs) passes cleanly.
