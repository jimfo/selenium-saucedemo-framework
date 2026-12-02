const { By, until } = require('selenium-webdriver');

/**
 * Page Object for the Sauce Demo checkout flow:
 * step one (your information), step two (overview) and the confirmation page.
 */
class CheckoutPage {
  constructor(driver) {
    this.driver = driver;
    this.title = By.css('[data-test="title"]');
    this.firstNameInput = By.css('[data-test="firstName"]');
    this.lastNameInput = By.css('[data-test="lastName"]');
    this.postalCodeInput = By.css('[data-test="postalCode"]');
    this.continueButton = By.css('[data-test="continue"]');
    this.cancelButton = By.css('[data-test="cancel"]');
    this.finishButton = By.css('[data-test="finish"]');
    this.errorMessage = By.css('[data-test="error"]');
    this.itemNames = By.css('[data-test="inventory-item-name"]');
    this.subtotalLabel = By.css('[data-test="subtotal-label"]');
    this.taxLabel = By.css('[data-test="tax-label"]');
    this.totalLabel = By.css('[data-test="total-label"]');
    this.completeHeader = By.css('[data-test="complete-header"]');
  }

  // Each step waits for its own URL first
  async waitUntilInformationLoaded() {
    await this.driver.wait(until.urlContains('checkout-step-one'), 5000);
    await this.driver.wait(until.elementLocated(this.firstNameInput), 5000);
  }

  async waitUntilOverviewLoaded() {
    await this.driver.wait(until.urlContains('checkout-step-two'), 5000);
    await this.driver.wait(until.elementLocated(this.finishButton), 5000);
  }

  async waitUntilCompleteLoaded() {
    await this.driver.wait(until.urlContains('checkout-complete'), 5000);
    await this.driver.wait(until.elementLocated(this.completeHeader), 5000);
  }

  // Pass an empty string to leave a field blank when testing validation
  async fillInformation(firstName, lastName, postalCode) {
    await this.driver.findElement(this.firstNameInput).sendKeys(firstName);
    await this.driver.findElement(this.lastNameInput).sendKeys(lastName);
    await this.driver.findElement(this.postalCodeInput).sendKeys(postalCode);
  }

  async continueToOverview() {
    await this.driver.findElement(this.continueButton).click();
  }

  async cancel() {
    await this.driver.findElement(this.cancelButton).click();
  }

  async finish() {
    await this.driver.findElement(this.finishButton).click();
  }

  // The error only appears after an invalid submit, so wait for it to exist
  async getErrorMessage() {
    const error = await this.driver.wait(until.elementLocated(this.errorMessage), 5000);
    return error.getText();
  }

  async getItemNames() {
    const elements = await this.driver.findElements(this.itemNames);
    return Promise.all(elements.map(e => e.getText()));
  }

  // Labels read like 'Item total: $39.98', so pull out the number after the $
  async getAmount(locator) {
    const text = await this.driver.findElement(locator).getText();
    return parseFloat(text.match(/\$([\d.]+)/)[1]);
  }

  async getSubtotal() { return this.getAmount(this.subtotalLabel); }
  async getTax() { return this.getAmount(this.taxLabel); }
  async getTotal() { return this.getAmount(this.totalLabel); }

  async getConfirmationMessage() {
    return this.driver.findElement(this.completeHeader).getText();
  }
}

module.exports = CheckoutPage;