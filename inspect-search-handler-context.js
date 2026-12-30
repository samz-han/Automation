
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    headless: false,
    slowMo: 300
  });

  const page = await browser.newPage();

  console.log('Log in manually.');

  await page.goto('https://rbcswat.healthkp.gov.pk/');

  await page.pause();

  const response = await page.request.get(
    'https://rbcswat.healthkp.gov.pk/i/udhq/js/udhqDemographics.js'
  );

  if (!response.ok()) {
    console.log('Could not retrieve JavaScript file:', response.status());
    await browser.close();
    return;
  }

  const source = await response.text();
  const lines = source.split('\n');

  function printRange(start, end, title) {
    console.log(`\n===== ${title} (Lines ${start}-${end}) =====`);

    for (let i = start; i <= end; i++) {
      if (i <= lines.length) {
        console.log(`${i}: ${lines[i - 1]}`);
      }
    }
  }

  printRange(350, 435, 'DONOR SEARCH HANDLER');
  printRange(530, 570, 'SELECTED DONORS HANDLER');
  printRange(600, 650, 'SEARCH RESULTS DISPLAY');

  console.log('\nInspection complete. No donor search was performed.');

  await page.pause();
  await browser.close();
})();
