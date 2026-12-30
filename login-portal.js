
require('dotenv').config();
const { chromium } = require('playwright');

(async () => {
    if (!process.env.PORTAL_USERNAME || !process.env.PORTAL_PASSWORD) {
        console.error('Username or password is missing from .env');
        process.exit(1);
    }

    const browser = await chromium.launch({
        headless: false,
        slowMo: 300
    });

    const page = await browser.newPage();

    try {
        await page.goto('https://rbcswat.healthkp.gov.pk/');

        console.log('Website opened.');

        await page.locator('#username').fill(process.env.PORTAL_USERNAME);
        await page.locator('#password').fill(process.env.PORTAL_PASSWORD);

        console.log('Login fields filled.');

        const loginButton = page.locator('button.submit');
        const overlay = page.locator('.submit-button-lock-image');

        console.log('Login button count:', await loginButton.count());

        console.log(
            'Overlay visible:',
            await overlay.isVisible().catch(() => false)
        );

        console.log(
            'Button HTML:',
            await loginButton.evaluate(el => el.outerHTML)
        );

        console.log(
            'Overlay HTML:',
            await overlay.evaluate(el => el.outerHTML).catch(() => 'Overlay not found')
        );

        console.log('Browser paused for inspection.');
        console.log('Please inspect the Sign In button and overlay.');

        await page.pause();

    } catch (error) {
        console.error('Automation error:', error.message);
    } finally {
        await browser.close();
    }
})();
