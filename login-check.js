const { chromium } = require('playwright');

(async () => {
  const username = process.env.RBC_LOGIN_ID;
  const password = process.env.RBC_PASSWORD;
  if (!username || !password) throw new Error('Missing RBC_LOGIN_ID or RBC_PASSWORD Actions secret.');

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  page.setDefaultTimeout(20000);

  try {
    await page.goto('https://rbcswat.healthkp.gov.pk/', { waitUntil: 'domcontentloaded' });

    const user = page.locator('#username');
    const pass = page.locator('#password');

    if (await user.isVisible().catch(() => false)) {
      await user.fill(username);
      await pass.fill(password);

      // The portal renders a lock/overlay over its Sign In control.
      // Wait for the portal to release that overlay; do not click through it.
      const lockOverlay = page.locator('.submit-button-lock-image');
      try {
        await lockOverlay.waitFor({ state: 'hidden', timeout: 30000 });
      } catch {
        throw new Error('The portal is still blocking the Sign In button with its lock overlay. This may be a security challenge, rate limit, or portal-side loading issue. Complete any challenge manually or contact the portal administrator; automation will not bypass it.');
      }

      const submit = page.locator('button.submit:visible');
      if (await submit.count() !== 1) {
        throw new Error('Could not uniquely identify the Sign In button.');
      }
      await submit.click();
      await page.waitForLoadState('domcontentloaded').catch(() => {});
      await page.waitForTimeout(2500);
    }

    if (await user.isVisible().catch(() => false)) {
      throw new Error('Login did not complete. Check credentials or resolve any MFA/CAPTCHA challenge manually.');
    }

    console.log('RBC Swat login check passed; credentials were not printed.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error('Login check failed:', error.message);
  process.exit(1);
});
