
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

        // Open Search Options popup
        await page.locator('#searchOpt').click();

        await page.waitForTimeout(1000);

        console.log('\n===== SEARCH POPUP INSPECTION =====');

        // Inspect popup fields without reading their values
        const fields = await page.locator(
            '#searchFilters input:visible, #searchFilters select:visible'
        ).evaluateAll(elements =>
            elements.map(el => ({
                id: el.id,
                type: el.type,
                name: el.name,
                options: el.tagName === 'SELECT'
                    ? Array.from(el.options).map(o => o.text.trim())
                    : undefined
            }))
        );

        console.log('\nSEARCH FIELDS:');
        console.log(fields);

        // Inspect buttons
        const buttons = await page.locator(
            '#searchFilters button:visible, #searchFilters input:visible'
        ).evaluateAll(elements =>
            elements.map(el => ({
                id: el.id,
                text: el.innerText || el.value,
                type: el.type
            }))
        );

        console.log('\nSEARCH BUTTONS:');
        console.log(buttons);

        // Inspect table headers only, not donor records
        const headers = await page.locator(
            '#table_withoutDonorImage thead th'
        ).allInnerTexts();

        console.log('\nRESULT TABLE HEADERS:');
        console.log(headers);

        // Inspect JavaScript related to the popup search
        const scriptCode = await page.evaluate(async () => {
            const response = await fetch(
                '/i/udhq/js/udhqDemographics.js'
            );
            return await response.text();
        });

        const lines = scriptCode.split('\n');

        console.log('\n===== SEARCH HANDLER CODE LOCATIONS =====');

        lines.forEach((line, index) => {
            if (/searchCmd|mobInput|searchedEntries|btn_showDetailsOfSelectedDonors/i.test(line)) {
                console.log(`Line ${index + 1}: ${line.trim()}`);
            }
        });

        await page.screenshot({
            path: 'search-popup.png',
            fullPage: true
        });

        console.log('\nScreenshot saved: search-popup.png');
        console.log('\nInspection complete.');

        await page.pause();

    } catch (error) {
        console.error('Inspection error:', error.message);
    } finally {
        await browser.close();
    }
})();
