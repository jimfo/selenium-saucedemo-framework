const fs = require('fs');
const path = require('path');
const { Builder, error } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

// Builds the Chrome driver used by every test.
// Set HEADLESS=true to run without a visible window (the CI pipeline will do this).
// Chrome occasionally fails to start on a busy machine, so try once more before failing
async function createDriver() {
  const options = new chrome.Options();
  if ((process.env.HEADLESS || '').trim() === 'true') {
    options.addArguments('--headless=new', '--window-size=1920,1080');
  }
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      return await new Builder().forBrowser('chrome').setChromeOptions(options).build();
    } catch (err) {
      if (!(err instanceof error.SessionNotCreatedError) || attempt === 2) throw err;
    }
  }
}

// Saves a PNG of the browser to screenshots/ so a failure can be inspected afterward
async function saveScreenshot(driver, testTitle) {
  const dir = path.join(__dirname, '..', 'screenshots');
  fs.mkdirSync(dir, { recursive: true });
  const fileName = testTitle.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  const image = await driver.takeScreenshot();
  fs.writeFileSync(path.join(dir, `${fileName}.png`), image, 'base64');
}

// Saves a screenshot unless the current test passed, which also covers
// tests whose beforeEach hook failed
async function screenshotIfFailed(driver, test) {
  if (driver && test && test.state !== 'passed') {
    await saveScreenshot(driver, test.title);
  }
}

module.exports = { createDriver, saveScreenshot, screenshotIfFailed };