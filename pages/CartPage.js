const { By, until } = require('selenium-webdriver');

class CartPage {
  constructor(driver) {
    this.driver = driver;
    this.title = By.css('[data-test="title"]');
    this.cartItems = By.css('.cart_item');
    this.itemNames = By.css('[data-test="inventory-item-name"]');
    this.checkoutButton = By.css('[data-test="checkout"]');
    this.continueShoppingButton = By.css('[data-test="continue-shopping"]');
  }

  async waitUntilLoaded() {
    await this.driver.wait(until.urlContains('cart'), 5000);
    await this.driver.wait(until.elementLocated(this.title), 5000);
  }

  async getTitleText() {
    return this.driver.findElement(this.title).getText();
  }

  async getItemCount() {
    const items = await this.driver.findElements(this.cartItems);
    return items.length;
  }

  async getItemNames() {
    const elements = await this.driver.findElements(this.itemNames);
    return Promise.all(elements.map(e => e.getText()));
  }

  async removeItem(slug) {
    await this.driver.findElement(By.css(`[data-test="remove-${slug}"]`)).click();
  }

  async continueShopping() {
    await this.driver.findElement(this.continueShoppingButton).click();
  }

  async startCheckout() {
    await this.driver.findElement(this.checkoutButton).click();
  }
}

module.exports = CartPage;