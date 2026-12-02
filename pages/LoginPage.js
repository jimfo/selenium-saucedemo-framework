const { By, until } = require('selenium-webdriver');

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
  }

  // get() returns at the browser's load event, but this SPA renders the form afterward,
  // so wait for the username field before returning
  async open() {
    await this.driver.get(this.url);
    await this.driver.wait(until.elementLocated(this.usernameInput), 5000);
  }

  async login(username, password) {
    await this.driver.findElement(this.usernameInput).sendKeys(username);
    await this.driver.findElement(this.passwordInput).sendKeys(password);
    await this.driver.findElement(this.loginButton).click();
  }

  // The error only appears after a failed login, so wait for it to exist
  // before reading its text. Returns the visible message as a string
  async getErrorMessage() {
    const error = await this.driver.wait(
      until.elementLocated(By.css('[data-test="error"]')),
      5000
    );
    return error.getText();
  }
}

module.exports = LoginPage;