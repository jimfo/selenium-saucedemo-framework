const { By, until } = require('selenium-webdriver');
const { clickUntil } = require('../helpers/interactions');

/**
 * Page Object for the Sauce Demo inventory (Products) page.
 * Locators are defined once here so tests never contain selectors.
 */
class InventoryPage {
  constructor(driver) {
    this.driver = driver;
    this.title = By.css('[data-test="title"]');
    this.items = By.css('.inventory_item');
    this.itemPrices = By.css('.inventory_item_price');
    this.cartLink = By.css('[data-test="shopping-cart-link"]');
    this.cartBadge = By.css('[data-test="shopping-cart-badge"]');
  }

  // SPA navigation doesn't trigger a full page load. Wait for the URL change first,
  // because every page has a title element and the old page's title would satisfy the wait
  async waitUntilLoaded() {
    await this.driver.wait(until.urlContains('inventory'), 5000);
    await this.driver.wait(until.elementLocated(this.title), 5000);
  }

  async getTitleText() {
    return this.driver.findElement(this.title).getText();
  }

  // Uses findElements so an empty cart returns 0 instead of throwing NoSuchElementError
  async getItemCount() {
    const items = await this.driver.findElements(this.items);
    return items.length;
  }

  // itemKey is the lowercase, hyphenated product name, e.g. 'sauce-labs-backpack'
  async addItemToCart(itemKey) {
    await this.driver.findElement(By.css(`[data-test="add-to-cart-${itemKey}"]`)).click();
  }

  async removeItemFromCart(itemKey) {
    await this.driver.findElement(By.css(`[data-test="remove-${itemKey}"]`)).click();
  }

  // The badge only exists when the cart has items, so use findElements
  // to return 0 instead of throwing NoSuchElementError
  async getCartCount() {
    const badges = await this.driver.findElements(this.cartBadge);
    if (badges.length === 0) return 0;
    return parseInt(await badges[0].getText(), 10);
  }

  async sortBy(value) {
    // values: 'az', 'za', 'lohi', 'hilo'
    await this.driver
      .findElement(By.css(`[data-test="product-sort-container"] option[value="${value}"]`))
      .click();
  }

  // Returns prices as numbers (e.g. 29.99), not strings like '$29.99',
  // so tests can compare and sort them correctly
  async getPrices() {
    const elements = await this.driver.findElements(this.itemPrices);
    const texts = await Promise.all(elements.map(e => e.getText()));
    return texts.map(t => parseFloat(t.replace('$', '')));
  }

  // Retries the click if the cart page doesn't open (see clickUntil)
  async openCart() {
    await clickUntil(this.driver, this.cartLink, async () =>
      (await this.driver.getCurrentUrl()).includes('cart')
    );
  }
}

module.exports = InventoryPage;