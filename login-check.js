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

    if (!(await user.isVisible().catch(() => false))) {
      console.log('Login form is not visible; checking whether an authenticated page loaded.');
      console.log('Current URL:', page.url());
      return;
    }

    await user.fill(username);
    await pass.fill(password);

    const diagnostics = await page.locator('button.submit').evaluate(button => {
      const lock = button.querySelector('.submit-button-lock-image');
      const describe = el => {
        if (!el) return null;
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return {
          tag: el.tagName,
          className: typeof el.className === 'string' ? el.className : '',
          position: s.position,
          display: s.display,
          visibility: s.visibility,
          opacity: s.opacity,
          pointerEvents: s.pointerEvents,
          zIndex: s.zIndex,
          width: Math.round(r.width),
          height: Math.round(r.height),
          disabled: el.disabled === true
        };
      };
      return {
        button: describe(button),
        lock: describe(lock),
        lockIsChildOfButton: !!lock && lock.parentElement === button,
        buttonOuterHtml: button.outerHTML.slice(0, 500)
      };
    });

    console.log('Login control diagnostics (no credentials):', JSON.stringify(diagnostics));
    console.log('Diagnostic-only run: form was filled but NOT submitted. No donor records were accessed.');
    throw new Error('Diagnostic complete. Inspect the lock element CSS and DOM relationship before selecting a supported login interaction.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error('Login check:', error.message);
  process.exit(1);
});
