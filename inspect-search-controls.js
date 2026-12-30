
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({
        headless: false,
        slowMo: 300
    });

    const page = await browser.newPage();

    await page.goto('https://rbcswat.healthkp.gov.pk/');

    console.log('Log in manually.');
    await page.pause();

    await page.goto(
        'https://rbcswat.healthkp.gov.pk/udhq_new/bmk/_demographics_new'
    );

    await page.waitForLoadState('domcontentloaded');

    console.log('\n===== PAGE CONTROL INSPECTION =====');

    console.log('\nALL VISIBLE BUTTONS:');

    console.log(await page.locator('button:visible, input[type="button"]:visible, input[type="submit"]:visible').evaluateAll(elements =>
        elements.map(el => ({
            text: el.innerText || el.value,
            id: el.id,
            type: el.type
        }))
    ));

    console.log('\nALL VISIBLE LINKS:');

    console.log(await page.locator('a:visible').evaluateAll(elements =>
        elements.map(el => ({
            text: el.innerText.trim(),
            href: el.getAttribute('href')
        }))
    ));

    console.log('\nPAGE HEADINGS:');

    console.log(await page.locator('h1:visible, h2:visible, h3:visible, h4:visible').allInnerTexts());

    console.log('\nVISIBLE PAGE TEXT:');

    console.log(await page.locator('body').innerText());

    console.log('\nInspection complete.');

    await page.pause();

    await browser.close();
})();
