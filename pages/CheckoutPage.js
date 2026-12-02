const { By, until, Key, error } = require('selenium-webdriver');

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

  // Types into all three fields, then reads them back and retries if any value was lost.
  // Added because the form sometimes ended up with a blank field after typing
  async fillInformation(firstName, lastName, postalCode) {
    const fields = [
      [this.firstNameInput, firstName],
      [this.lastNameInput, lastName],
      [this.postalCodeInput, postalCode],
    ];

    for (let attempt = 1; attempt <= 3; attempt++) {
      for (const [locator, text] of fields) {
        const element = await this.driver.findElement(locator);
        await element.sendKeys(Key.chord(Key.CONTROL, 'a'), Key.BACK_SPACE);
        if (text) await element.sendKeys(text);
      }
      const values = await Promise.all(
        fields.map(([locator]) => this.driver.findElement(locator).getAttribute('value'))
      );
      if (values.every((value, i) => value === fields[i][1])) return;
      // Give the page a moment to finish re-rendering before typing again
      await this.driver.sleep(300);
    }
    throw new Error('Checkout form did not keep the values that were typed');
  }

  // If the click is ignored, neither the overview page nor an error appears, so click again.
  // Safe to repeat: an invalid form just shows the same error again
  async continueToOverview() {
    for (let attempt = 1; attempt <= 3; attempt++) {
      await this.clickWhenReady(this.continueButton);
      try {
        await this.driver.wait(async () => {
          const url = await this.driver.getCurrentUrl();
          const errors = await this.driver.findElements(this.errorMessage);
          return url.includes('checkout-step-two') || errors.length > 0;
        }, 2000);
        return;
      } catch (err) {
        if (!(err instanceof error.TimeoutError) || attempt === 3) throw err;
      }
    }
  }

  async cancel() {
    await this.clickWhenReady(this.cancelButton);
  }

  async finish() {
    await this.clickWhenReady(this.finishButton);
  }

  // The error only appears after an invalid submit, so wait for it to exist
  async getErrorMessage() {
    const errorElement = await this.driver.wait(until.elementLocated(this.errorMessage), 5000);
    return errorElement.getText();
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

  // Scrolls the element to the center of the window with no animation, then clicks it.
  // Added after clicks near the bottom of a small window intermittently did nothing
  async clickWhenReady(locator) {
    const element = await this.driver.wait(until.elementLocated(locator), 5000);
    await this.driver.executeScript(
      'arguments[0].scrollIntoView({ block: "center", behavior: "instant" })',
      element
    );
    await this.driver.wait(until.elementIsVisible(element), 5000);
    await element.click();
  }
}

module.exports = CheckoutPage;