const { until } = require('selenium-webdriver');
const { createDriver } = require('../helpers/driver');
const assert = require('assert');
const LoginPage = require('../pages/LoginPage');

describe('Sauce Demo login', function () {
  // Raise Mocha's 2-second default (2000 ms) to 30 seconds
  this.timeout(30000);
  let driver, loginPage;

  // One browser is shared by all login tests. That's safe here because
  // each test starts by reloading the login page and none depend on cart state
  before(async () => {
    driver = await createDriver();
    loginPage = new LoginPage(driver);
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
    // Wait for the redirect, since the login does not wait for navigation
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