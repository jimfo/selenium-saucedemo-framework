const { By, until } = require('selenium-webdriver');

class InventoryPage {
  constructor(driver) {
    this.driver = driver;
    this.title = By.css('[data-test="title"]');
    this.items = By.css('.inventory_item');
    this.itemPrices = By.css('.inventory_item_price');
    this.cartLink = By.css('[data-test="shopping-cart-link"]');
    this.cartBadge = By.css('[data-test="shopping-cart-badge"]');
    this.sortDropdown = By.css('[data-test="product-sort-container"]');
  }

  async waitUntilLoaded() {
    await this.driver.wait(until.urlContains('inventory'), 5000);
    await this.driver.wait(until.elementLocated(this.title), 5000);
  }

  async getTitleText() {
    return this.driver.findElement(this.title).getText();
  }

  async getItemCount() {
    const items = await this.driver.findElements(this.items);
    return items.length;
  }

  // slug example: 'sauce-labs-backpack'
  async addItemToCart(slug) {
    await this.driver.findElement(By.css(`[data-test="add-to-cart-${slug}"]`)).click();
  }

  async removeItemFromCart(slug) {
    await this.driver.findElement(By.css(`[data-test="remove-${slug}"]`)).click();
  }

  async getCartCount() {
    // The badge only exists when the cart has items, so use findElements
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

  async getPrices() {
    const elements = await this.driver.findElements(this.itemPrices);
    const texts = await Promise.all(elements.map(e => e.getText()));
    return texts.map(t => parseFloat(t.replace('$', '')));
  }
  async openCart() {
    await this.driver.findElement(this.cartLink).click();
}
}

module.exports = InventoryPage;