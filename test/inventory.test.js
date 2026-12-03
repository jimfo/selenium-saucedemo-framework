const { createDriver, screenshotIfFailed } = require('../helpers/driver');
const assert = require('assert');
const LoginPage = require('../pages/LoginPage');
const InventoryPage = require('../pages/InventoryPage');

describe('Sauce Demo inventory', function () {
  // Real browser tests are slow, so raise Mocha's 2-second default (2000 ms) to 30 seconds
  this.timeout(30000);
  let driver, inventoryPage;

  // A fresh browser per test, because cart contents are stored in the browser.
  // Starting clean keeps every test independent of the others
  beforeEach(async () => {
    driver = await createDriver();
    const loginPage = new LoginPage(driver);
    inventoryPage = new InventoryPage(driver);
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

  it('shows the Products page with 6 items', async () => {
    assert.strictEqual(await inventoryPage.getTitleText(), 'Products');
    assert.strictEqual(await inventoryPage.getItemCount(), 6);
  });

  it('updates the cart count when items are added', async () => {
    // Confirm the cart starts empty, so the counts below mean what they say
    assert.strictEqual(await inventoryPage.getCartCount(), 0);
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    assert.strictEqual(await inventoryPage.getCartCount(), 1);
    await inventoryPage.addItemToCart('sauce-labs-bike-light');
    assert.strictEqual(await inventoryPage.getCartCount(), 2);
  });

  it('updates the cart count when an item is removed', async () => {
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.removeItemFromCart('sauce-labs-backpack');
    // The badge disappears at zero items, and getCartCount() returns 0 in that case
    assert.strictEqual(await inventoryPage.getCartCount(), 0);
  });

  it('sorts items by price from low to high', async () => {
    await inventoryPage.sortBy('lohi');
    const prices = await inventoryPage.getPrices();
    // Expected result: sort a copy ourselves, independent of how the site sorts.
    // The copy matters because sort() changes the array it is called on
    const sorted = [...prices].sort((a, b) => a - b);
    assert.deepStrictEqual(prices, sorted);
  });
});