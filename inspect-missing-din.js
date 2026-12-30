
const { chromium } = require('playwright');
const readline = require('readline');

function ask(question) {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    return new Promise(resolve => {
        rl.question(question, answer => {
            rl.close();
            resolve(answer.trim());
        });
    });
}

// Find donor records without assuming the exact response nesting.
function findDonorRecords(obj, results = []) {
    if (!obj || typeof obj !== 'object') return results;

    if (Array.isArray(obj)) {
        for (const item of obj) {
            if (
                item &&
                typeof item === 'object' &&
                item._id &&
                item.CreatedOn
            ) {
                results.push(item);
            } else {
                findDonorRecords(item, results);
            }
        }
    } else {
        for (const value of Object.values(obj)) {
            findDonorRecords(value, results);
        }
    }

    return results;
}

function findDetailObjects(obj, results = []) {
    if (!obj || typeof obj !== 'object') return results;

    if (Array.isArray(obj)) {
        for (const item of obj) {
            findDetailObjects(item, results);
        }
    } else {
        if (
            'DINNumber' in obj ||
            'CreatedOn' in obj ||
            'LastDonationDate' in obj ||
            'FinalActionTaken' in obj
        ) {
            results.push(obj);
        }

        for (const value of Object.values(obj)) {
            findDetailObjects(value, results);
        }
    }

    return results;
}

(async () => {
    const mobile = await ask('Enter the test mobile number: ');

    if (!mobile) {
        console.log('No mobile number entered. Exiting.');
        return;
    }

    const browser = await chromium.launch({
        headless: false,
        slowMo: 300
    });

    const page = await browser.newPage();

    try {
        await page.goto('https://rbcswat.healthkp.gov.pk/');

        console.log('\nLog in manually.');
        await page.pause();

        await page.goto(
            'https://rbcswat.healthkp.gov.pk/udhq_new/bmk/_demographics_new'
        );

        await page.waitForLoadState('domcontentloaded');

        const localStorageYes = page.locator('#localstoragebtnYes');

        if (await localStorageYes.isVisible().catch(() => false)) {
            await localStorageYes.click();
        }

        await page.locator('#searchOpt').click();
        await page.locator('#mobInput').fill(mobile);

        console.log('\nSearching donor records...');

        const searchResponsePromise = page.waitForResponse(response =>
            response.url().includes('/udhq/searchDemographics/') &&
            response.request().method() === 'POST'
        );

        await page.locator('#searchCmd:visible').first().click();

        const searchResponse = await searchResponsePromise;
        const searchJson = await searchResponse.json();

        if (!searchResponse.ok()) {
            throw new Error(`Search HTTP error: ${searchResponse.status()}`);
        }

        const records = findDonorRecords(searchJson);

        console.log(`\nRecords found: ${records.length}`);

        const missingDinRecords = records.filter(record =>
            !record.DINNumber ||
            String(record.DINNumber).trim() === ''
        );

        if (missingDinRecords.length === 0) {
            console.log('No record with a missing DIN was found.');
            return;
        }

        if (missingDinRecords.length > 1) {
            console.log(
                `Found ${missingDinRecords.length} records without DIN.`
            );
            console.log('Stopping to avoid selecting the wrong record.');
            return;
        }

        const target = missingDinRecords[0];

        console.log('\nRecord selected for read-only inspection:');
        console.log('Created On:', target.CreatedOn);
        console.log('DIN in search response: Missing');

        const recordId = String(target._id);

        const checkbox = page.locator(
            `input.checkBox_viewDonorRecords[data-recordID="${recordId}"]`
        );

        await checkbox.waitFor({ state: 'visible', timeout: 10000 });
        await checkbox.check();

        console.log('\nOpening the selected record details...');

        const detailResponsePromise = page.waitForResponse(response =>
            response.url().includes('/udhq/searchDonorDetail/') &&
            response.request().method() === 'POST'
        );

        await page.locator('#btn_showDetailsOfSelectedDonors').click();

        const detailResponse = await detailResponsePromise;
        const detailJson = await detailResponse.json();

        if (!detailResponse.ok()) {
            throw new Error(
                `Detail HTTP error: ${detailResponse.status()}`
            );
        }

        console.log('\nDetail response received.');
        console.log('Response status:', detailJson.status);

        const detailObjects = findDetailObjects(detailJson.data);

        if (detailObjects.length === 0) {
            console.log(
                'No matching detail fields were found in the response.'
            );
            console.log(
                'Top-level response keys:',
                Object.keys(detailJson)
            );
        } else {
            console.log('\nRelevant detail fields:');

            detailObjects.forEach((item, index) => {
                console.log(`\nDetail item ${index + 1}:`);

                console.log('DIN Number:', item.DINNumber ?? 'Not present');
                console.log('Created On:', item.CreatedOn ?? 'Not present');
                console.log(
                    'Last Donation Date:',
                    item.LastDonationDate ?? 'Not present'
                );

                if (
                    typeof item.FinalActionTaken === 'string' ||
                    typeof item.FinalActionTaken === 'number'
                ) {
                    console.log(
                        'Final Action Taken:',
                        item.FinalActionTaken
                    );
                } else {
                    console.log(
                        'Final Action Taken:',
                        item.FinalActionTaken ? 'Present' : 'Not present'
                    );
                }
            });
        }

        console.log('\nRead-only inspection completed.');
        console.log('No donor information was changed or saved.');

        await page.pause();

    } catch (error) {
        console.error('\nERROR:', error.message);
    } finally {
        await browser.close();
    }
})();
