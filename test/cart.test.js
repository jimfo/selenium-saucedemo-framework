const { Builder } = require('selenium-webdriver');
const assert = require('assert');
const LoginPage = require('../pages/LoginPage');
const InventoryPage = require('../pages/InventoryPage');
const CartPage = require('../pages/CartPage');

describe('Sauce Demo cart', function () {
  this.timeout(30000);
  let driver, inventoryPage, cartPage;

  beforeEach(async () => {
    driver = await new Builder().forBrowser('chrome').build();
    const loginPage = new LoginPage(driver);
    inventoryPage = new InventoryPage(driver);
    cartPage = new CartPage(driver);
    await loginPage.open();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.waitUntilLoaded();
  });

  afterEach(async () => {
    await driver.quit();
  });

  it('shows the items that were added', async () => {
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.addItemToCart('sauce-labs-bike-light');
    await inventoryPage.openCart();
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
    assert.strictEqual(await inventoryPage.getCartCount(), 1);
  });
});