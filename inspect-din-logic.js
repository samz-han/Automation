
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({
        headless: false
    });

    const page = await browser.newPage();

    try {
        await page.goto('https://rbcswat.healthkp.gov.pk/');

        console.log('Log in manually.');
        await page.pause();

        const response = await page.request.get(
            'https://rbcswat.healthkp.gov.pk/i/udhq/js/udhqDemographics.js'
        );

        const source = await response.text();
        const lines = source.split('\n');

        function show(start, end, title) {
            console.log(`\n===== ${title} =====`);

            for (let i = start; i <= end; i++) {
                console.log(`${i}: ${lines[i - 1]}`);
            }
        }

        show(429, 540, 'SEARCH AJAX REQUEST');
        show(560, 600, 'DONOR DETAIL REQUEST');

        console.log('\n===== DIN AND RECORD DISPLAY FUNCTIONS =====');

        lines.forEach((line, index) => {
            if (/StructuredViewOfDataFetchAgainstSearchResults|DINNumber|LastDonationDate|CreatedOn/i.test(line)) {
                console.log(`${index + 1}: ${line.trim()}`);
            }
        });

        console.log('\nInspection complete.');
        await page.pause();

    } catch (error) {
        console.error(error.message);
    } finally {
        await browser.close();
    }
})();
