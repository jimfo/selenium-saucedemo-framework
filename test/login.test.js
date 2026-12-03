const { until } = require('selenium-webdriver');
const { createDriver, screenshotIfFailed } = require('../helpers/driver');
const assert = require('assert');
const LoginPage = require('../pages/LoginPage');

describe('Sauce Demo login', function () {
  // Real browser tests are slow, so raise Mocha's 2-second default (2000 ms) to 30 seconds
  this.timeout(30000);
  let driver, loginPage;

  // One browser is shared by all login tests. That's safe here because
  // each test starts by reloading the login page and none depend on cart state
  before(async () => {
    driver = await createDriver();
    loginPage = new LoginPage(driver);
  });

  // Capture the page after any test that did not pass.
  // Must be a regular function, not an arrow function, so Mocha's `this` works
  afterEach(async function () {
    try {
      await screenshotIfFailed(driver, this.currentTest);
    } catch (err) {
      console.error('Could not save screenshot:', err.message);
    }
  });

  // Close the browser (skipped if Chrome never started)
  after(async () => {
    if (driver) {
      await driver.quit();
      driver = undefined;
    }
  });

  it('logs in with a valid user', async () => {
    await loginPage.open();
    await loginPage.login('standard_user', 'secret_sauce');
    // login() returns once the page reacts, so wait for the inventory URL to confirm success
    await driver.wait(until.urlContains('inventory'), 5000);
    assert.ok((await driver.getCurrentUrl()).includes('inventory'));
  });

  it('shows an error for a wrong password', async () => {
    await loginPage.open();
    await loginPage.login('standard_user', 'wrong_password');
    const message = await loginPage.getErrorMessage();
    assert.ok(message.includes('do not match'));
  });

  // locked_out_user is a built-in Sauce Demo account that can never log in
  it('shows an error for the locked out user', async () => {
    await loginPage.open();
    await loginPage.login('locked_out_user', 'secret_sauce');
    const message = await loginPage.getErrorMessage();
    assert.ok(message.includes('locked out'));
  });
});