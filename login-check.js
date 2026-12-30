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

      const submit = page.locator('button.submit:visible');
      if (await submit.count() !== 1) {
        throw new Error('Could not uniquely identify the Sign In button.');
      }

      // The padlock is a decorative child of the Sign In button. Do not wait
      // for it to disappear. Click the button's text-side area so the child
      // icon does not become the click target.
      const bounds = await submit.boundingBox();
      if (!bounds || bounds.width < 80 || bounds.height < 25) {
        throw new Error('The Sign In button is not visibly available.');
      }
      await submit.click({
        position: { x: Math.max(10, bounds.width * 0.78), y: bounds.height / 2 },
        timeout: 15000
      });

      // Wait for the login form to disappear or for a portal response.
      await Promise.race([
        user.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => null),
        page.waitForLoadState('domcontentloaded', { timeout: 15000 }).catch(() => null)
      ]);
      await page.waitForTimeout(1500);
    }

    if (await user.isVisible().catch(() => false)) {
      const bodyText = (await page.locator('body').innerText().catch(() => '')).toLowerCase();
      if (/captcha|verification|security challenge|too many attempts|locked/.test(bodyText)) {
        throw new Error('The portal displayed a security verification or rate-limit message. Complete it manually or contact the portal administrator; automation will not bypass it.');
      }
      throw new Error('The login form remains visible after submission. Check the credentials and portal response; no donor actions were performed.');
    }

    console.log('RBC Swat login check passed; credentials were not printed.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error('Login check failed:', error.message);
  process.exit(1);
});
