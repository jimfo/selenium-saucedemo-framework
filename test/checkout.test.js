const { createDriver, saveScreenshot } = require('../helpers/driver');
const assert = require('assert');
const LoginPage = require('../pages/LoginPage');
const InventoryPage = require('../pages/InventoryPage');
const CartPage = require('../pages/CartPage');
const CheckoutPage = require('../pages/CheckoutPage');

describe('Sauce Demo checkout', function () {
  // Real browser tests are slow, so raise Mocha's 2-second default (2000 ms) to 30 seconds
  this.timeout(30000);
  let driver, inventoryPage, cartPage, checkoutPage;

  // Every test starts on the checkout information page with two items in the cart.
  // A fresh browser per test keeps them independent, since cart state lives in the browser
  beforeEach(async () => {
    driver = await createDriver();
    const loginPage = new LoginPage(driver);
    inventoryPage = new InventoryPage(driver);
    cartPage = new CartPage(driver);
    checkoutPage = new CheckoutPage(driver);

    await loginPage.open();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.waitUntilLoaded();
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.addItemToCart('sauce-labs-bike-light');
    await inventoryPage.openCart();
    await cartPage.waitUntilLoaded();
    await cartPage.startCheckout();
    await checkoutPage.waitUntilInformationLoaded();
  });

  // Save a screenshot if the test failed, then always close the browser.
  // This must be a regular function, not an arrow function, so Mocha's `this` works
  afterEach(async function () {
    if (!driver) return;
    try {
      if (this.currentTest.state === 'failed') {
        await saveScreenshot(driver, this.currentTest.title);
      }
    } catch (err) {
      console.error('Could not save screenshot:', err.message);
    } finally {
      await driver.quit();
      driver = undefined;
    }
  });

  it('completes a purchase with valid information', async () => {
    await checkoutPage.fillInformation('James', 'Fody', '17921');
    await checkoutPage.continueToOverview();
    await checkoutPage.waitUntilOverviewLoaded();
    await checkoutPage.finish();
    await checkoutPage.waitUntilCompleteLoaded();
    assert.strictEqual(await checkoutPage.getConfirmationMessage(), 'Thank you for your order!');
  });

  it('shows the chosen items and a correct total on the overview', async () => {
    await checkoutPage.fillInformation('James', 'Fody', '17921');
    await checkoutPage.continueToOverview();
    await checkoutPage.waitUntilOverviewLoaded();

    const names = await checkoutPage.getItemNames();
    assert.deepStrictEqual(names.sort(), ['Sauce Labs Backpack', 'Sauce Labs Bike Light']);

    // Expected total = item total + tax, calculated here independently of the site.
    // Compare with a small tolerance because decimal math can be off by a fraction of a cent
    const expectedTotal = (await checkoutPage.getSubtotal()) + (await checkoutPage.getTax());
    assert.ok(Math.abs(expectedTotal - (await checkoutPage.getTotal())) < 0.005);
  });

  it('requires a first name', async () => {
    await checkoutPage.fillInformation('', 'Fody', '17921');
    await checkoutPage.continueToOverview();
    assert.ok((await checkoutPage.getErrorMessage()).includes('First Name is required'));
  });

  it('requires a last name', async () => {
    await checkoutPage.fillInformation('James', '', '17921');
    await checkoutPage.continueToOverview();
    assert.ok((await checkoutPage.getErrorMessage()).includes('Last Name is required'));
  });

  it('requires a postal code', async () => {
    await checkoutPage.fillInformation('James', 'Fody', '');
    await checkoutPage.continueToOverview();
    assert.ok((await checkoutPage.getErrorMessage()).includes('Postal Code is required'));
  });

  it('returns to the cart when checkout is cancelled', async () => {
    await checkoutPage.cancel();
    await cartPage.waitUntilLoaded();
    // Cancelling should not empty the cart
    assert.strictEqual(await cartPage.getItemCount(), 2);
  });
});