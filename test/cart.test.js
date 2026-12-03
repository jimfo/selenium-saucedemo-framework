const { createDriver, screenshotIfFailed } = require('../helpers/driver');
const assert = require('assert');
const LoginPage = require('../pages/LoginPage');
const InventoryPage = require('../pages/InventoryPage');
const CartPage = require('../pages/CartPage');

describe('Sauce Demo cart', function () {
  // Real browser tests are slow, so raise Mocha's 2-second default (2000 ms) to 30 seconds
  this.timeout(30000);
  let driver, inventoryPage, cartPage;

  // A fresh browser per test, because cart contents are stored in the browser.
  // Starting clean keeps every test independent of the others
  beforeEach(async () => {
    driver = await createDriver();
    const loginPage = new LoginPage(driver);
    inventoryPage = new InventoryPage(driver);
    cartPage = new CartPage(driver);
    // Logging in is a precondition here, not what is being tested
    await loginPage.open();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.waitUntilLoaded();
  });

  // Save a screenshot unless the test passed, then always close the browser.
  // Must be a regular function, not an arrow function, so Mocha's `this` works
  afterEach(async function () {
    if (!driver) return;
    try {
      await screenshotIfFailed(driver, this.currentTest);
    } catch (err) {
      console.error('Could not save screenshot:', err.message);
    } finally {
      await driver.quit();
      driver = undefined;
    }
  });

  it('shows the items that were added', async () => {
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.addItemToCart('sauce-labs-bike-light');
    await inventoryPage.openCart();
    // Cart navigation is client-side, so wait for the cart page before reading it
    await cartPage.waitUntilLoaded();

    assert.strictEqual(await cartPage.getTitleText(), 'Your Cart');
    assert.strictEqual(await cartPage.getItemCount(), 2);
    const names = await cartPage.getItemNames();
    assert.ok(names.includes('Sauce Labs Backpack'));
    assert.ok(names.includes('Sauce Labs Bike Light'));
  });

  it('removes an item from the cart', async () => {
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.addItemToCart('sauce-labs-bike-light');
    await inventoryPage.openCart();
    await cartPage.waitUntilLoaded();

    await cartPage.removeItem('sauce-labs-backpack');
    // Check the count and the name, so we know the right item was removed
    assert.strictEqual(await cartPage.getItemCount(), 1);
    const names = await cartPage.getItemNames();
    assert.ok(!names.includes('Sauce Labs Backpack'));
  });

  it('keeps cart items when continuing to shop', async () => {
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.openCart();
    await cartPage.waitUntilLoaded();

    await cartPage.continueShopping();
    await inventoryPage.waitUntilLoaded();
    // The cart badge on the inventory page should still show the item
    assert.strictEqual(await inventoryPage.getCartCount(), 1);
  });
});