const { Builder, until } = require('selenium-webdriver');
const assert = require('assert');
const LoginPage = require('../pages/LoginPage');

describe('Sauce Demo login', function () {
  this.timeout(30000);
  let driver, loginPage;

  before(async () => {
    driver = await new Builder().forBrowser('chrome').build();
    loginPage = new LoginPage(driver);
  });

  after(async () => {
    await driver.quit();
  });

  it('logs in with a valid user', async () => {
    await loginPage.open();
    await loginPage.login('standard_user', 'secret_sauce');
    await driver.wait(until.urlContains('inventory'), 5000);
    assert.ok((await driver.getCurrentUrl()).includes('inventory'));
  });

  it('shows an error for a wrong password', async () => {
  await loginPage.open();
  await loginPage.login('standard_user', 'wrong_password');
  const message = await loginPage.getErrorMessage();
  assert.ok(message.includes('do not match'));
});

it('shows an error for the locked out user', async () => {
  await loginPage.open();
  await loginPage.login('locked_out_user', 'secret_sauce');
  const message = await loginPage.getErrorMessage();
  assert.ok(message.includes('locked out'));
});
});