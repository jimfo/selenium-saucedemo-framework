const { By, until } = require('selenium-webdriver');
const { clickUntil } = require('../helpers/interactions');

/**
 * Page Object for the Sauce Demo login page (the site's home page).
 * Locators are defined once here so tests never contain selectors.
 */
class LoginPage {
  constructor(driver) {
    this.driver = driver;
    this.url = 'https://www.saucedemo.com';
    this.usernameInput = By.id('user-name');
    this.passwordInput = By.id('password');
    this.loginButton = By.id('login-button');
    this.errorMessage = By.css('[data-test="error"]');
  }

  // get() returns at the browser's load event, but this SPA renders the form afterward,
  // so wait for the username field before returning
  async open() {
    await this.driver.get(this.url);
    await this.driver.wait(until.elementLocated(this.usernameInput), 5000);
  }

  // Clicks Login and waits for something to happen (the inventory page or an error).
  // The click is repeated if neither appears, since it can be ignored right after the page renders
  async login(username, password) {
    await this.driver.findElement(this.usernameInput).sendKeys(username);
    await this.driver.findElement(this.passwordInput).sendKeys(password);
    await clickUntil(this.driver, this.loginButton, async () => {
      const url = await this.driver.getCurrentUrl();
      const errors = await this.driver.findElements(this.errorMessage);
      return url.includes('inventory') || errors.length > 0;
    });
  }

  // The error only appears after a failed login, so wait for it to exist
  // before reading its text. Returns the visible message as a string
  async getErrorMessage() {
    const errorElement = await this.driver.wait(until.elementLocated(this.errorMessage), 5000);
    return errorElement.getText();
  }
}

module.exports = LoginPage;