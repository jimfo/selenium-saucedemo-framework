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
├── helpers/
│   └── driver.js          # Builds the Chrome driver; HEADLESS option and failure screenshots
├── pages/
│   ├── LoginPage.js       # Login page locators and actions
│   ├── InventoryPage.js   # Products page: add/remove items, sorting, prices
│   ├── CartPage.js        # Cart page: items, remove, continue shopping
│   └── CheckoutPage.js    # All three checkout screens
├── test/
│   ├── login.test.js
│   ├── inventory.test.js
│   ├── cart.test.js
│   └── checkout.test.js
├── .gitignore
├── package.json
└── README.md
```

## What Is Covered

16 automated tests across four areas of the application.

| Area | Scenario | Expected result |
| --- | --- | --- |
| Login | Valid user | User lands on the inventory page |
| Login | Wrong password | Error message says the credentials do not match |
| Login | Locked-out user | Error message says the user is locked out |
| Inventory | Products page loads | Title is "Products" and 6 items are shown |
| Inventory | Add items to cart | Cart badge increments from 0 to 1 to 2 |
| Inventory | Remove item from cart | Cart badge returns to 0 |
| Inventory | Sort by price, low to high | Prices are displayed in ascending order |
| Cart | View cart | Added items appear with the correct names and count |
| Cart | Remove item | Only the removed item disappears |
| Cart | Continue shopping | Cart contents are kept |
| Checkout | Complete a purchase | Confirmation message is displayed |
| Checkout | Order overview | Items are correct and total equals item total plus tax |
| Checkout | Missing first name | Error message says first name is required |
| Checkout | Missing last name | Error message says last name is required |
| Checkout | Missing postal code | Error message says postal code is required |
| Checkout | Cancel checkout | User returns to the cart with items intact |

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
git clone https://github.com/jimfo/selenium-saucedemo-framework.git
cd selenium-saucedemo-framework
npm install
```

### Run the tests

```bash
npm test
```

### Run headless (no browser window)

Windows (Command Prompt):

```bash
set "HEADLESS=true" && npm test
```

macOS / Linux:

```bash
HEADLESS=true npm test
```

Chrome opens, runs each scenario, and the results print in the terminal.

### Windows note

If PowerShell blocks `npm` with a "running scripts is disabled" error, run the commands in Command Prompt instead, or use `npm.cmd test`.

## Roadmap

- [x] Add an `InventoryPage` object and tests for sorting and adding items to the cart
- [x] Add `CartPage` and `CheckoutPage` objects with an end-to-end checkout test
- [x] Support headless runs through the `HEADLESS` environment variable
- [ ] Capture a screenshot when a test fails (checkout tests only so far)
- [ ] Move test data and the base URL into a config file
- [ ] Add an HTML test report
- [ ] Run headless in CI with GitHub Actions

## Author

Built by James as part of a transition from UAT into test automation.
