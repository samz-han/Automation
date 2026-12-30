
require('dotenv').config();
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({
        headless: false,
        slowMo: 300
    });

    const page = await browser.newPage();

    try {
        await page.goto('https://rbcswat.healthkp.gov.pk/');

        await page.locator('#username').fill(
            process.env.PORTAL_USERNAME
        );

        await page.locator('#password').fill(
            process.env.PORTAL_PASSWORD
        );

        console.log('Credentials filled.');

        // Inspect the login form submission mechanism.
        const formInfo = await page.locator('#username').evaluate(el => {
            const form = el.closest('form');

            return {
                formExists: !!form,
                formMethod: form?.method || 'No form',
                formAction: form?.action || 'No form',
                buttonType: document.querySelector('.submit')?.type
            };
        });

        console.log('Form information:', formInfo);

        console.log('Checking login overlay...');

        const overlay = page.locator('.submit-button-lock-image');

        console.log('Overlay visible:', await overlay.isVisible());

        console.log('Inspection complete. Browser remains open.');

        await new Promise(resolve =>
            browser.on('disconnected', resolve)
        );

    } catch (error) {
        console.error('Error:', error.message);
        await browser.close();
    }
})();
