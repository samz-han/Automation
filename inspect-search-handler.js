const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({
        headless: false,
        slowMo: 200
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

        console.log('\n===== SEARCH EVENT HANDLERS =====');

        const handlers = await page.evaluate(() => {
            const element = document.querySelector('#searchOpt');

            if (!element || !window.jQuery) {
                return 'Search element or jQuery not found.';
            }

            const events = jQuery._data(element, 'events');

            if (!events) {
                return 'No direct jQuery events found on SEARCH.';
            }

            return Object.fromEntries(
                Object.entries(events).map(([event, items]) => [
                    event,
                    items.map(item => ({
                        selector: item.selector,
                        handler: item.handler.toString()
                    }))
                ])
            );
        });

        console.log(handlers);

        console.log('\n===== SEARCH CODE IN DEMOGRAPHICS SCRIPT =====');

        const scriptCode = await page.evaluate(async () => {
            const response = await fetch('/i/udhq/js/udhqDemographics.js');
            return await response.text();
        });

        const lines = scriptCode.split('\n');

        const matches = [];

        lines.forEach((line, index) => {
            if (/searchOpt|txtMobileNo/i.test(line)) {
                const start = Math.max(0, index - 4);
                const end = Math.min(lines.length, index + 7);

                matches.push(
                    `--- Lines ${start + 1}-${end} ---\n` +
                    lines.slice(start, end).join('\n')
                );
            }
        });

        console.log(matches.length ? matches.join('\n\n') : 'No matching code found.');

        console.log('\nInspection complete.');
        await page.pause();

    } catch (error) {
        console.error(error.message);
    } finally {
        await browser.close();
    }
})();