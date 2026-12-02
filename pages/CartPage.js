const { By, until } = require('selenium-webdriver');

/**
 * Page Object for the Sauce Demo cart page (/cart.html).
 * Locators are defined once here so tests never contain selectors.
 */
class CartPage {
  constructor(driver) {
    this.driver = driver;
    this.title = By.css('[data-test="title"]');
    this.cartItems = By.css('.cart_item');
    this.itemNames = By.css('[data-test="inventory-item-name"]');
    this.checkoutButton = By.css('[data-test="checkout"]');
    this.continueShoppingButton = By.css('[data-test="continue-shopping"]');
  }

  // SPA navigation doesn't trigger a full page load. Wait for the URL change first,
  // because every page has a title element and the old page's title would satisfy the wait
  async waitUntilLoaded() {
    await this.driver.wait(until.urlContains('cart'), 5000);
    await this.driver.wait(until.elementLocated(this.title), 5000);
  }

  async getTitleText() {
    return this.driver.findElement(this.title).getText();
  }

  // Uses findElements so an empty cart returns 0 instead of throwing NoSuchElementError
  async getItemCount() {
    const items = await this.driver.findElements(this.cartItems);
    return items.length;
  }

  // Returns the visible product names, e.g. ['Sauce Labs Backpack']
  async getItemNames() {
    const elements = await this.driver.findElements(this.itemNames);
    return Promise.all(elements.map(e => e.getText()));
  }

  async removeItem(itemKey) {
    await this.driver.findElement(By.css(`[data-test="remove-${itemKey}"]`)).click();
  }

  async continueShopping() {
    await this.driver.findElement(this.continueShoppingButton).click();
  }

  async startCheckout() {
    await this.driver.findElement(this.checkoutButton).click();
  }
}

module.exports = CartPage;