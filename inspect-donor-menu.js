
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({
        headless: false,
        slowMo: 300
    });

    const page = await browser.newPage();

    await page.goto('https://rbcswat.healthkp.gov.pk/');

    console.log('Please log in manually.');

    await page.pause();

    // Open Donor Selection
    await page.getByRole('button', {
        name: 'Donor Selection',
        exact: true
    }).click();

    await page.waitForTimeout(1000);

    console.log('\n===== DONOR SELECTION MENU =====');

    console.log('\nVISIBLE LINKS:');

    const links = await page.locator('a:visible').evaluateAll(elements =>
        elements.map(el => ({
            text: el.innerText.trim(),
            href: el.getAttribute('href')
        }))
    );

    console.log(links);

    console.log('\nVISIBLE BUTTONS:');

    const buttons = await page.locator('button:visible').evaluateAll(elements =>
        elements.map(el => ({
            text: el.innerText.trim(),
            id: el.id
        }))
    );

    console.log(buttons);

    console.log('\nPAGE TEXT:');
    console.log(await page.locator('body').innerText());

    await page.screenshot({
        path: 'donor-selection-menu.png',
        fullPage: true
    });

    console.log('\nInspection complete.');

    await page.pause();

    await browser.close();
})();
