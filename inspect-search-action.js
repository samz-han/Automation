
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({
        headless: false,
        slowMo: 300
    });

    const page = await browser.newPage();

    try {
        await page.goto('https://rbcswat.healthkp.gov.pk/');

        console.log('Log in manually.');
        await page.pause();

        await page.goto(
            'https://rbcswat.healthkp.gov.pk/udhq_new/bmk/_demographics_new'
        );

        await page.waitForLoadState('domcontentloaded');

        await page.locator('#localstoragebtnYes').click();

        const search = page.locator('a').filter({
            hasText: /^SEARCH$/
        });

        console.log('\n===== SEARCH LINK DETAILS =====');

        console.log(await search.evaluate(el => ({
            html: el.outerHTML,
            onclick: el.getAttribute('onclick'),
            href: el.getAttribute('href'),
            parentHTML: el.parentElement?.outerHTML
        })));

        console.log('\n===== MOBILE FIELD DETAILS =====');

        console.log(await page.locator('#txtMobileNo').evaluate(el => ({
            html: el.outerHTML,
            parentHTML: el.parentElement?.outerHTML
        })));

        console.log('\n===== SEARCH RELATED PAGE SCRIPTS =====');

        const scripts = await page.locator('script[src]').evaluateAll(
            elements => elements.map(el => el.getAttribute('src'))
        );

        console.log(scripts);

        console.log('\nInspection complete.');

        await page.pause();

    } catch (error) {
        console.error(error.message);
    } finally {
        await browser.close();
    }
})();
