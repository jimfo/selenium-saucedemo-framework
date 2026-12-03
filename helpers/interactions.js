const { until, error } = require('selenium-webdriver');

// Clicks an element, then waits for the click to have an effect (checked by `succeeded`).
// If nothing happens, click again, up to 3 attempts. A click can be ignored when the
// page shows a button before the app has finished attaching its click handler
async function clickUntil(driver, locator, succeeded, timeoutMs = 3000) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const element = await driver.wait(until.elementLocated(locator), 5000);
    await element.click();
    try {
      await driver.wait(succeeded, timeoutMs);
      return;
    } catch (err) {
      if (!(err instanceof error.TimeoutError) || attempt === 3) throw err;
    }
  }
}

module.exports = { clickUntil };