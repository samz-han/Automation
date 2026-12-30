
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({
        headless: false,
        slowMo: 300
    });

    const page = await browser.newPage();

    await page.goto('https://rbcswat.healthkp.gov.pk/');

    console.log('Please log in manually.');
    await page.pause();

    // Open Donor Selection
    await page.getByRole('button', {
        name: 'Donor Selection',
        exact: true
    }).click();

    // Open Registration
    await page.locator(
        'a[href="/udhq_new/bmk/_demographics_new"]'
    ).click();

    await page.waitForLoadState('domcontentloaded');

    console.log('\n===== REGISTRATION FORM =====');
    console.log('URL:', page.url());

    // Inspect input fields without exposing their values
    const inputs = await page.locator('input:visible').evaluateAll(elements =>
        elements.map((el, index) => ({
            index,
            type: el.type,
            id: el.id,
            name: el.name,
            placeholder: el.placeholder
        }))
    );

    console.log('\nINPUT FIELDS:');
    console.log(inputs);

    // Inspect dropdowns and their available option labels
    const selects = await page.locator('select:visible').evaluateAll(elements =>
        elements.map((el, index) => ({
            index,
            id: el.id,
            name: el.name,
            options: Array.from(el.options).map(option => option.text.trim())
        }))
    );

    console.log('\nDROPDOWNS:');
    console.log(selects);

    // Inspect buttons
    const buttons = await page.locator(
        'button:visible, input[type="submit"]:visible'
    ).evaluateAll(elements =>
        elements.map((el, index) => ({
            index,
            text: el.innerText || el.value,
            id: el.id,
            type: el.type
        }))
    );

    console.log('\nBUTTONS:');
    console.log(buttons);

    // Inspect visible form labels
    const labels = await page.locator('label:visible').allInnerTexts();

    console.log('\nFORM LABELS:');
    console.log(labels);

    console.log('\nInspection complete.');

    await page.pause();
    await browser.close();
})();
