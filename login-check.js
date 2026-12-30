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
      if (await submit.count() !== 1) throw new Error('Could not uniquely identify the login button.');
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
