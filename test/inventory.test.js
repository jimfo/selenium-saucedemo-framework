const { Builder } = require('selenium-webdriver');
const assert = require('assert');
const LoginPage = require('../pages/LoginPage');
const InventoryPage = require('../pages/InventoryPage');

describe('Sauce Demo inventory', function () {
  this.timeout(30000);
  let driver, inventoryPage;

  // A fresh browser per test keeps tests independent (cart state is stored in the browser)
  beforeEach(async () => {
    driver = await new Builder().forBrowser('chrome').build();
    const loginPage = new LoginPage(driver);
    inventoryPage = new InventoryPage(driver);
    await loginPage.open();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.waitUntilLoaded();
  });

  afterEach(async () => {
    await driver.quit();
  });

  it('shows the Products page with 6 items', async () => {
    assert.strictEqual(await inventoryPage.getTitleText(), 'Products');
    assert.strictEqual(await inventoryPage.getItemCount(), 6);
  });

  it('updates the cart count when items are added', async () => {
    assert.strictEqual(await inventoryPage.getCartCount(), 0);
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    assert.strictEqual(await inventoryPage.getCartCount(), 1);
    await inventoryPage.addItemToCart('sauce-labs-bike-light');
    assert.strictEqual(await inventoryPage.getCartCount(), 2);
  });

  it('updates the cart count when an item is removed', async () => {
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.removeItemFromCart('sauce-labs-backpack');
    assert.strictEqual(await inventoryPage.getCartCount(), 0);
  });

  it('sorts items by price from low to high', async () => {
    await inventoryPage.sortBy('lohi');
    const prices = await inventoryPage.getPrices();
    const sorted = [...prices].sort((a, b) => a - b);
    assert.deepStrictEqual(prices, sorted);
  });
});