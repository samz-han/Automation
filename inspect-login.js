
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({
        headless: false,
        slowMo: 300
    });

    const page = await browser.newPage();

    try {
        await page.goto('https://rbcswat.healthkp.gov.pk/');

        console.log('Website opened.');

        await page.waitForLoadState('domcontentloaded');

        console.log('\n===== LOGIN FORM INSPECTION =====');

        const inputs = await page.locator('input:visible').evaluateAll(elements =>
            elements.map(el => ({
                id: el.id,
                name: el.name,
                type: el.type,
                placeholder: el.placeholder
            }))
        );

        console.log('\nINPUT FIELDS:');
        console.log(inputs);

        const buttons = await page.locator(
            'button:visible, input[type="submit"]:visible'
        ).evaluateAll(elements =>
            elements.map(el => ({
                id: el.id,
                text: (el.innerText || el.value || '').trim()
            }))
        );

        console.log('\nBUTTONS:');
        console.log(buttons);

        console.log('\nInspection complete.');

        await page.pause();

    } catch (error) {
        console.error('Error:', error.message);

    } finally {
        await browser.close();
    }
})();
