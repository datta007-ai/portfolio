import { expect, test } from '@playwright/test';

test.describe('Portfolio Edge Security, Visual & Interactive Gates', () => {
  test('enforces strict CSP/headers and renders hero cutout, Spec Sheet drawers, and referrer modal cleanly', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const web3formsAttempts: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      } else if (/content security policy|csp/i.test(msg.text())) {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.addInitScript(() => {
      const win = window as Window & {
        __cspViolations?: Array<{ directive: string; blockedURI: string }>;
      };
      win.__cspViolations = [];
      document.addEventListener('securitypolicyviolation', (e) => {
        win.__cspViolations?.push({
          directive: e.violatedDirective,
          blockedURI: e.blockedURI,
        });
      });

      // Keep clipboard copy deterministic in headless contexts without modifying app code
      try {
        Object.defineProperty(navigator, 'clipboard', {
          configurable: true,
          value: {
            writeText: async () => undefined,
          },
        });
      } catch {
        // Ignore non-configurable clipboard implementations
      }
    });

    // Block and stub external Web3Forms calls so live spam emails are never sent during tests
    await page.route('https://api.web3forms.com/**', async (route) => {
      web3formsAttempts.push(route.request().url());
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, message: 'Mocked test response' }),
      });
    });

    const response = await page.goto('/?ref=github', { waitUntil: 'domcontentloaded' });
    expect(response).not.toBeNull();
    const headers = response!.headers();

    // 1. Strict Edge Security Headers & CSP verification from vercel.json
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['permissions-policy']).toBe(
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()'
    );
    expect(headers['cross-origin-opener-policy']).toBe('same-origin');
    expect(headers['cross-origin-resource-policy']).toBe('same-origin');
    expect(headers['content-security-policy']).toContain("default-src 'self'");
    expect(headers['content-security-policy']).toContain("script-src 'self'");
    expect(headers['content-security-policy']).toContain("connect-src 'self'");
    expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(headers['content-security-policy']).toContain("base-uri 'self'");
    expect(headers['content-security-policy']).toContain("form-action 'self' mailto:");

    // 2. Dismiss / skip the pre-hero ID badge intro
    const introDialog = page.getByRole('dialog', { name: 'Interactive Portfolio Gate' });
    await expect(introDialog).toBeVisible();
    await introDialog.getByRole('button', { name: /enter portfolio|skip/i }).click();
    await expect(introDialog).toBeHidden({ timeout: 5_000 });

    // 3. Wait for portrait & web fonts, then verify hero cutout image rules
    const heroImg = page.locator('[data-portrait-img]');
    await expect(heroImg).toBeVisible();
    await expect(heroImg).toHaveAttribute('src', '/images/datta-cutout.png');

    await page.waitForFunction(() => {
      const img = document.querySelector<HTMLImageElement>('[data-portrait-img]');
      return Boolean(img && img.complete && img.naturalWidth > 0);
    });

    const portraitMetrics = await page.evaluate(() => {
      const img = document.querySelector<HTMLImageElement>('[data-portrait-img]');
      const rigContainer = document.querySelector<HTMLElement>('[data-portrait-rig="repaired-cutout"]');
      if (!img || !rigContainer) return null;
      return {
        complete: img.complete,
        naturalWidth: img.naturalWidth,
        objectFit: getComputedStyle(img).objectFit,
        containerBg: getComputedStyle(rigContainer).backgroundColor,
      };
    });
    expect(portraitMetrics).not.toBeNull();
    expect(portraitMetrics!.complete).toBe(true);
    expect(portraitMetrics!.naturalWidth).toBeGreaterThan(0);
    expect(portraitMetrics!.objectFit).toBe('contain');
    expect(portraitMetrics!.containerBg).toBe('rgba(0, 0, 0, 0)');

    // 4. Scroll to Selected Work and assert ScrollTrigger / Showcase readiness + tag visibility
    const workSection = page.locator('#work');
    await workSection.scrollIntoViewIfNeeded();
    await page.waitForTimeout(350);

    const cards = page.locator('[data-role-filtered-work] [data-flip-id]');
    await expect(cards).toHaveCount(4);

    const count = await cards.count();
    for (let i = 0; i < count; i++) {
      await expect(cards.nth(i)).toHaveAttribute('data-state', 'done');
    }

    const hiddenTags = await page.evaluate(() => {
      const cardEls = Array.from(
        document.querySelectorAll<HTMLElement>('[data-role-filtered-work] [data-flip-id]')
      );
      return cardEls
        .map((card) => {
          const tag = card.querySelector<HTMLElement>('[data-project-tag]');
          const specBtn = card.querySelector<HTMLElement>('button[aria-expanded]');
          return {
            id: card.getAttribute('data-flip-id'),
            tagOpacity: tag ? parseFloat(getComputedStyle(tag).opacity) : 0,
            btnOpacity: specBtn ? parseFloat(getComputedStyle(specBtn).opacity) : 0,
          };
        })
        .filter((item) => item.tagOpacity <= 0 || item.btnOpacity <= 0);
    });
    expect(hiddenTags).toEqual([]);

    // 5. Dark Ink #0D0D0D Selected Work slab + Spec modal (Escape close + focus restore) + desktop hover lens
    const workWrap = page.locator('[data-role-filtered-work]');
    await expect(workWrap).toHaveAttribute('data-work-slab', 'dark');
    await expect(workWrap).toHaveCSS('background-color', 'rgb(13, 13, 13)');
    await expect(workWrap).toHaveCSS('border-top-left-radius', '28px');

    const investmentCard = page.locator('[data-flip-id="investment-case"]');
    const specButton = investmentCard.getByRole('button', { name: 'Spec' });
    await expect(specButton).toHaveAttribute('aria-expanded', 'false');

    await specButton.click();
    const specDialog = page.getByRole('dialog', { name: 'THE INVESTMENT CASE' });
    await expect(specDialog).toBeVisible();
    await expect(specDialog).toContainText('50+ automated tests', { timeout: 2_500 });

    await page.keyboard.press('Escape');
    await expect(specDialog).toBeHidden();
    await expect(specButton).toBeFocused();

    // Filter pills smoothly filter numbered rows & reset cleanly to All
    await page.locator('[data-track-filter="UI/UX Systems"]').click();
    await page.waitForTimeout(380);
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toHaveAttribute('data-flip-id', 'srm-portal');
    await expect(cards.first()).toHaveAttribute('data-state', 'done');
    await page.locator('[data-track-filter="All"]').click();
    await page.waitForTimeout(380);
    await expect(cards).toHaveCount(4);

    // Floating circular hover lens renders strictly on desktop fine pointers
    const isMobileProject = test.info().project.name === 'mobile';
    const lensCount = await page.locator('[data-work-hover-lens]').count();
    expect(lensCount).toBe(isMobileProject ? 0 : 1);

    // Coordinate headers 01, 03, 04 & gliding rail indicator checks
    for (const coord of ['01', '03', '04']) {
      await page.locator(`[data-coordinate-header="${coord}"]`).scrollIntoViewIfNeeded();
      await page.waitForTimeout(220);
      await expect(page.locator(`[data-coordinate-header="${coord}"] h1, [data-coordinate-header="${coord}"] h2`)).toBeVisible();
    }

    if (!isMobileProject) {
      await expect(page.locator('[data-ruler-glider]')).toBeAttached();
      await expect(page.locator('[data-nav-glider]')).toHaveCount(0);
      await expect(page.locator('[data-blueprint-ruler] [data-active="true"]')).toHaveCSS(
        'color',
        'rgb(244, 244, 242)'
      );
    }

    // Scroll through #proof timeline odometer & verify zero dynamic <style> CSP violations
    const proofSection = page.locator('#proof');
    await proofSection.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await page.evaluate(async () => {
      await document.fonts.ready;
    });

    // Verify Replay ID controls are completely removed & metal-fx scroll-to-top button renders cleanly
    await expect(page.locator('[data-replay-intro-trigger]')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /replay id/i })).toHaveCount(0);
    await expect(page.locator('[data-liquid-scroll-top] button[aria-label="Scroll to top"]')).toBeVisible();
    const substackFloat = page.locator('[data-liquid-scroll-top] a[data-floating-social="substack"]');
    await expect(substackFloat).toBeVisible();
    await expect(substackFloat).toHaveAttribute('href', 'https://haridatta.substack.com/');
    await expect(substackFloat).toHaveAttribute('target', '_blank');
    await expect(substackFloat).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(substackFloat).toHaveAttribute('aria-label', 'Substack writing');
    const footerSubstack = page.locator('footer [data-footer-substack]');
    await expect(footerSubstack).toHaveAttribute('href', 'https://haridatta.substack.com/');
    await expect(footerSubstack).toHaveAttribute('target', '_blank');
    await expect(footerSubstack).toHaveAttribute('rel', 'noopener noreferrer');
    const linkedInFloat = page.locator('[data-liquid-scroll-top] a[data-floating-social="linkedin"]');
    const instagramFloat = page.locator('[data-liquid-scroll-top] a[data-floating-social="instagram"]');
    await expect(linkedInFloat).toBeVisible();
    await expect(linkedInFloat).toHaveAttribute('href', 'https://www.linkedin.com/in/datta-ayyagari-6823022b7/');
    await expect(linkedInFloat).toHaveAttribute('target', '_blank');
    await expect(linkedInFloat).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(linkedInFloat).toHaveAttribute('aria-label', 'LinkedIn profile');
    await expect(instagramFloat).toBeVisible();
    await expect(instagramFloat).toHaveAttribute('href', 'https://www.instagram.com/datta_ayyagari/');
    await expect(instagramFloat).toHaveAttribute('target', '_blank');
    await expect(instagramFloat).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(instagramFloat).toHaveAttribute('aria-label', 'Instagram profile');

    // Verify locked #0D0D0D rounded Contact band (scrubs 36px -> 28px once scrolled into view)
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(320);
    const contactStyle = await page.evaluate(() => {
      const contact = document.getElementById('contact');
      if (!contact) return null;
      const cs = getComputedStyle(contact);
      return {
        bg: cs.backgroundColor,
        topLeftRadius: cs.borderTopLeftRadius,
      };
    });
    expect(contactStyle?.bg).toBe('rgb(13, 13, 13)');
    expect(['28px', '29px', '30px', '31px', '32px', '33px', '34px', '35px', '36px']).toContain(
      contactStyle?.topLeftRadius
    );
    await expect(page.locator('#contact [data-contact-local-bg]')).toBeAttached();
    await expect(page.locator('#contact [data-contact-border-beam]')).toBeAttached();
    await expect(page.locator('#work [data-contact-border-beam]')).toHaveCount(0);

    // Verify 3D Book Flip Contact Card ("Hire me ->" flips to Web3Forms back face, Escape & Back restore front + focus)
    const contactFlipScene = page.locator('[data-contact-flip-state]');
    const contactFrontFace = contactFlipScene.locator('.book-flip-face').nth(0);
    const contactBackFace = contactFlipScene.locator('.book-flip-face').nth(1);
    const contactFlipTrigger = page.locator('[data-contact-flip-trigger]');
    await expect(contactFlipScene).toHaveAttribute('data-contact-flip-state', 'front');
    await expect(contactFrontFace).not.toHaveAttribute('inert');
    await expect(contactBackFace).toHaveAttribute('inert', '');
    await contactFlipTrigger.scrollIntoViewIfNeeded();
    await contactFlipTrigger.click();
    await expect(contactFlipScene).toHaveAttribute('data-contact-flip-state', 'back');
    await expect(contactFrontFace).toHaveAttribute('inert', '');
    await expect(contactBackFace).not.toHaveAttribute('inert');
    await expect(page.locator('#reach-out [data-referrer-badge="GitHub"]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(contactFlipScene).toHaveAttribute('data-contact-flip-state', 'front');
    await expect(contactFlipTrigger).toBeFocused();
    await contactFlipTrigger.click();
    await expect(contactFlipScene).toHaveAttribute('data-contact-flip-state', 'back');
    await page.locator('[data-contact-flip-back]').click();
    await expect(contactFlipScene).toHaveAttribute('data-contact-flip-state', 'front');
    await expect(contactFlipTrigger).toBeFocused();

    const orangeTextCount = await page.evaluate(() => {
      const els = Array.from(document.querySelectorAll<HTMLElement>('header *, main *, footer *'));
      return els.filter((el) => {
        if (!el.textContent?.trim()) return false;
        const c = getComputedStyle(el).color;
        return c === 'rgb(255, 90, 54)' || c === 'rgb(230, 57, 70)';
      }).length;
    });
    expect(orangeTextCount).toBe(0);

    // 6. Open Web3Forms modal and confirm referrer pill + Copy Stack + Email render cleanly
    const reachOutTrigger = page.getByRole('button', { name: /reach out form/i });
    await reachOutTrigger.scrollIntoViewIfNeeded();
    await reachOutTrigger.click();

    const modalPanel = page.locator('[role="dialog"] [data-reach-out-panel="modal"]');
    await expect(modalPanel).toBeVisible();

    const referrerBadge = modalPanel.locator('[data-referrer-badge="GitHub"]');
    await expect(referrerBadge).toBeVisible();
    await expect(referrerBadge).toContainText('Looks like you arrived from GitHub');

    const githubPill = modalPanel.getByRole('button', { name: 'GitHub', exact: true });
    await expect(githubPill).toHaveAttribute('aria-pressed', 'true');

    const copyButton = modalPanel.locator('[data-copy-stack-email]');
    await expect(copyButton).toBeVisible();
    await expect(copyButton).toContainText('Copy Stack + Email');
    await copyButton.click();
    await expect(copyButton).toContainText('Copied Stack + Email');

    // Verify no accidental live external spam email was sent during tests
    expect(web3formsAttempts).toEqual([]);

    // 7. No horizontal overflow and zero CSP / console / page errors on desktop & mobile
    const layoutAndCsp = await page.evaluate(() => {
      const win = window as Window & {
        __cspViolations?: Array<{ directive: string; blockedURI: string }>;
      };
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        cspViolations: win.__cspViolations || [],
      };
    });

    expect(layoutAndCsp.scrollWidth).toBeLessThanOrEqual(layoutAndCsp.innerWidth);
    expect(layoutAndCsp.cspViolations).toEqual([]);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('renders graded background videos across all 4 disciplines and honors reduced motion', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error' || /content security policy|csp/i.test(msg.text())) {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.addInitScript(() => {
      const win = window as Window & {
        __cspViolations?: Array<{ directive: string; blockedURI: string }>;
      };
      win.__cspViolations = [];
      document.addEventListener('securitypolicyviolation', (e) => {
        win.__cspViolations?.push({
          directive: e.violatedDirective,
          blockedURI: e.blockedURI,
        });
      });
    });

    for (const doorId of ['graphic', 'uiux', 'app', 'web'] as const) {
      await page.goto(`/#${doorId}`, { waitUntil: 'domcontentloaded' });
      const studio = page.locator(`[data-discipline-studio="${doorId}"]`);
      await expect(studio).toBeVisible({ timeout: 6_000 });

      const bgLayer = studio.locator(`[data-discipline-video-bg="${doorId}"]`);
      await expect(bgLayer).toBeVisible();

      const video = bgLayer.locator('video');
      await expect(video).toBeVisible();
      await expect(video).toHaveAttribute('preload', 'metadata');
      await expect(video).toHaveAttribute('poster', `/videos/${doorId}-poster.webp`);

      const source = video.locator('source');
      await expect(source).toHaveAttribute('src', `/videos/${doorId}-bg.mp4`);

      const videoMeta = await video.evaluate((el: HTMLVideoElement) => {
        const cs = getComputedStyle(el);
        return {
          muted: el.muted,
          loop: el.loop,
          autoplay: el.autoplay,
          playsInline: el.playsInline,
          objectFit: cs.objectFit,
          pointerEvents: cs.pointerEvents,
          filter: cs.filter,
        };
      });

      expect(videoMeta.muted).toBe(true);
      expect(videoMeta.loop).toBe(true);
      expect(videoMeta.autoplay).toBe(true);
      expect(videoMeta.playsInline).toBe(true);
      expect(videoMeta.objectFit).toBe('cover');
      expect(videoMeta.pointerEvents).toBe('none');
      expect(videoMeta.filter).toContain('saturate(');

      await expect(bgLayer.locator('[data-discipline-scrim="light"]')).toBeVisible();
      await expect(studio.locator('[data-floating-back-doors]')).toBeVisible();
      await expect(studio.locator('[data-floating-scroll-top]')).toBeVisible();
    }

    // Reduced-motion hides/pauses video playback cleanly and renders static backdrop
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#app', { waitUntil: 'domcontentloaded' });
    const appBg = page.locator('[data-discipline-video-bg="app"]');
    await expect(appBg).toBeVisible();
    await expect(appBg.locator('[data-discipline-static-fallback="reduced-motion"]')).toBeVisible();
    await expect(appBg.locator('video')).toHaveCount(0);

    const csp = await page.evaluate(
      () =>
        (window as Window & { __cspViolations?: unknown[] }).__cspViolations || []
    );
    expect(csp).toEqual([]);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('serves /llms.txt and toggles Blueprint Inspector cleanly via Shift+D', async ({
    page,
    request,
  }) => {
    const llmsRes = await request.get('/llms.txt');
    expect(llmsRes.status()).toBe(200);
    expect(llmsRes.headers()['content-type'] || '').toContain('text/plain');
    const llmsBody = await llmsRes.text();
    expect(llmsBody).toContain('Datta Ayyagari');
    expect(llmsBody).toContain('THE INVESTMENT CASE');

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const inspector = page.locator('[data-blueprint-inspector]');
    await expect(inspector).toHaveCount(0);

    await page.keyboard.press('Shift+D');
    await expect(inspector).toBeVisible();
    await expect(inspector).toContainText('FPS');

    await page.keyboard.press('Escape');
    await expect(inspector).toHaveCount(0);

    await page.keyboard.press('Shift+D');
    await expect(inspector).toBeVisible();
    await page.keyboard.press('Shift+D');
    await expect(inspector).toHaveCount(0);
  });
});
