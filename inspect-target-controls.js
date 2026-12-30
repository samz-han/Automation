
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

        // Select In-House: Yes
        console.log('\nSelecting In-House: Yes');

        await page.locator('#localstoragebtnYes').click();

        await page.waitForTimeout(1500);

        console.log('\n===== SEARCH CONTROL INSPECTION =====');

        // Inspect all links, including links that may have changed visibility
        const links = await page.locator('a').evaluateAll(elements =>
            elements.map(el => ({
                text: el.innerText.trim(),
                href: el.getAttribute('href'),
                visible: !!(el.offsetWidth || el.offsetHeight)
            }))
        );

        console.log('\nLINKS:');
        console.log(links);

        // Inspect visible inputs
        const inputs = await page.locator('input:visible').evaluateAll(elements =>
            elements.map(el => ({
                id: el.id,
                type: el.type,
                name: el.name
            }))
        );

        console.log('\nVISIBLE INPUTS:');
        console.log(inputs);

        // Inspect relevant buttons
        const buttons = await page.locator('button:visible').evaluateAll(elements =>
            elements.map(el => ({
                id: el.id,
                text: el.innerText.trim()
            }))
        );

        console.log('\nVISIBLE BUTTONS:');
        console.log(buttons);

        console.log('\nCURRENT URL:', page.url());

        await page.screenshot({
            path: 'after-inhouse-yes.png',
            fullPage: true
        });

        console.log('\nScreenshot saved.');

        await page.pause();

    } catch (error) {
        console.error('Inspection error:', error.message);
    } finally {
        await browser.close();
    }
})();
