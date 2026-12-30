
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({
        headless: false,
        slowMo: 300
    });

    const page = await browser.newPage();

    try {
        await page.goto('https://rbcswat.healthkp.gov.pk/');

        console.log('Please log in manually.');
        await page.pause();

        await page.goto(
            'https://rbcswat.healthkp.gov.pk/udhq_new/bmk/_demographics_new'
        );

        await page.waitForLoadState('domcontentloaded');

        // Select In-House if the confirmation popup is displayed.
        const inHouseButton = page.locator('#localstoragebtnYes');

        if (await inHouseButton.isVisible().catch(() => false)) {
            await inHouseButton.click();
        }

        // Open Search Options.
        await page.locator('#searchOpt').click();
        await page.locator('#mobInput').waitFor({
            state: 'visible',
            timeout: 10000
        });

        // Enter the previously supplied test mobile number.
        await page.locator('#mobInput').fill('03481906068');

        console.log('\nMobile number entered.');
        console.log('Preparing read-only search...');

        // Wait for the actual search request and then click Search.
        const searchResponsePromise = page.waitForResponse(response =>
            response.url().includes('/udhq/searchDemographics/') &&
            response.request().method() === 'POST',
            { timeout: 30000 }
        );

        const searchButton = page.locator('#searchCmd:visible').first();

        await searchButton.click();

        const response = await searchResponsePromise;

        console.log('\n===== SEARCH RESPONSE =====');
        console.log('HTTP status:', response.status());

        const result = await response.json();

        console.log('Search successful:', result.status);
        console.log('Total matching records:', result.counts);

        if (!result.status) {
            console.log('Search returned an unsuccessful status.');
            console.log('No further action taken.');
            return;
        }

        // Extract only the fields needed for DIN/date comparison.
        const records = Array.isArray(result.demographics)
            ? result.demographics
            : [];

        console.log('\n===== DONOR RECORD SUMMARY =====');

        records.forEach((record, index) => {
            console.log(`\nRecord ${index + 1}:`);
            console.log('DIN:', record.DINNumber ?? 'Not present');
            console.log(
                'Last Donation Date:',
                record.LastDonationDate ?? 'Not present'
            );
            console.log(
                'Created On:',
                record.CreatedOn ?? 'Not present'
            );
        });

        if (records.length === 0) {
            console.log('\nNo records returned on this page.');
        }

        console.log('\n===== RESPONSE FIELD CHECK =====');

        if (records.length > 0) {
            console.log(
                'Available record fields:',
                Object.keys(records[0])
            );
        }

        console.log('\nSearch inspection complete.');
        console.log('No donor was selected or modified.');
        console.log('No record was saved or printed.');

        await page.pause();

    } catch (error) {
        console.error('\nSearch inspection error:', error.message);
        console.log('Please share the terminal output if an error occurs.');

    } finally {
        await browser.close();
    }
})();
