
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({
        headless: false,
        slowMo: 300
    });

    const page = await browser.newPage();

    await page.goto('https://rbcswat.healthkp.gov.pk/');

    console.log('Please log in manually in Chromium.');

    // Wait for you to complete login.
    await page.pause();

    console.log('\n===== DASHBOARD INSPECTION =====');

    console.log('Current URL:', page.url());
    console.log('Page title:', await page.title());

    const links = await page.locator('a:visible').evaluateAll(elements =>
        elements.map(el => ({
            text: el.innerText.trim(),
            href: el.getAttribute('href')
        }))
    );

    console.log('\nVISIBLE LINKS:');
    console.log(links);

    const buttons = await page.locator('button:visible').evaluateAll(elements =>
        elements.map(el => ({
            text: el.innerText.trim(),
            id: el.id
        }))
    );

    console.log('\nVISIBLE BUTTONS:');
    console.log(buttons);

    const pageText = await page.locator('body').innerText();

    console.log('\nVISIBLE PAGE TEXT:');
    console.log(pageText);

    await page.screenshot({
        path: 'dashboard.png',
        fullPage: true
    });

    console.log('\nDashboard inspection saved.');

    await page.pause();

    await browser.close();
})();
