const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ headless: false });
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

            for (let i = start - 1; i < end; i++) {
                console.log(`${i + 1}: ${lines[i]}`);
            }
        }

        show(680, 810, 'DONOR RECORD DISPLAY AND DATE FIELDS');

        console.log('\n===== RECORD ORDER / SORTING REFERENCES =====');

        lines.forEach((line, index) => {
            if (/sort\(|CreatedOn|LastDonationDate|DINNumber|orderBy|sortBy/i.test(line)) {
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