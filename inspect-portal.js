
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({
        headless: false,
        slowMo: 300
    });

    const page = await browser.newPage();

    await page.goto('https://rbcswat.healthkp.gov.pk/');

    console.log('Portal opened successfully.');
    console.log('Page title:', await page.title());

    await page.screenshot({
        path: 'portal-login.png',
        fullPage: true
    });

    console.log('Screenshot saved: portal-login.png');

    await page.pause();

    await browser.close();
})();
