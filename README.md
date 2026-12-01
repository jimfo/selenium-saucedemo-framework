# Selenium Sauce Demo Test Automation

UI test automation for the [Sauce Demo](https://www.saucedemo.com) practice site, built with **Selenium WebDriver**, **JavaScript**, and **Mocha**, using the **Page Object Model (POM)** design pattern.

This is a learning project. Sauce Demo is a public demo site built for test automation practice, so no real applications or data are involved.

## Tech Stack

- [Node.js](https://nodejs.org) (LTS)
- [selenium-webdriver](https://www.npmjs.com/package/selenium-webdriver)
- [Mocha](https://mochajs.org) test runner
- Node's built-in `assert` module for assertions
- Google Chrome

## Project Structure

```
selenium-project/
├── pages/
│   └── LoginPage.js      # Page Object: locators and actions for the login page
├── test/
│   └── login.test.js     # Login test scenarios
├── .gitignore
├── package.json
└── README.md
```

## What Is Covered

| Scenario | Expected result |
| --- | --- |
| Login with a valid user | User lands on the inventory page |
| Login with a wrong password | Error message says the credentials do not match |
| Login with the locked-out user | Error message says the user is locked out |

## Design Notes

- **Page Object Model:** locators and page actions live in page classes, not in the tests. If the UI changes, only the page object needs updating.
- **Explicit waits:** tests wait for specific conditions (such as the URL changing or an error element appearing) instead of using fixed sleeps, which helps reduce flaky tests.
- **Independent tests:** each test starts from a fresh page load and does not depend on another test.

## Getting Started

### Prerequisites

- Node.js (LTS) installed
- Google Chrome installed (Selenium Manager downloads the matching driver automatically)

### Install

```bash
git clone https://github.com/YOUR-USERNAME/selenium-saucedemo-framework.git
cd selenium-saucedemo-framework
npm install
```

### Run the tests

```bash
npm test
```

Chrome opens, runs each scenario, and the results print in the terminal.

### Windows note

If PowerShell blocks `npm` with a "running scripts is disabled" error, run the commands in Command Prompt instead, or use `npm.cmd test`.

## Roadmap

- [ ] Add an `InventoryPage` object and tests for sorting and adding items to the cart
- [ ] Add a `CartPage` and `CheckoutPage` objects with an end-to-end checkout test
- [ ] Move test data and the base URL into a config file
- [ ] Capture a screenshot when a test fails
- [ ] Add an HTML test report
- [ ] Run headless in CI with GitHub Actions

## Author

Built by James as part of a transition from UAT into test automation.
"# selenium-saucedemo-framework" 
