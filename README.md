# BEON QA Automation Exercise

[![Tests](https://github.com/AngeloLeonelRivas/beon-qa-automation/actions/workflows/tests.yml/badge.svg)](https://github.com/AngeloLeonelRivas/beon-qa-automation/actions/workflows/tests.yml)

Cypress and TypeScript test automation for two applications:

- **API**: booking lifecycle on [Restful-Booker](https://restful-booker.herokuapp.com): auth, create, read, update and delete.
- **UI**: critical purchase flow on [SauceDemo](https://www.saucedemo.com), written in Gherkin: login, add two random products, cart, checkout and order confirmation.

It also includes a [bug report](#bug-report-problem_user) from an exploratory session with SauceDemo's `problem_user`.

## Tech stack

| Tool                                                                                                 | Purpose                                                 |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| [Cypress 16](https://www.cypress.io) + TypeScript 6                                                  | Test runner for API and UI tests, with type checking    |
| [@badeball/cypress-cucumber-preprocessor](https://github.com/badeball/cypress-cucumber-preprocessor) | Gherkin `.feature` files for UI scenarios (via esbuild) |
| [cypress-mochawesome-reporter](https://github.com/LironEr/cypress-mochawesome-reporter)              | Self-contained HTML test report                         |
| ESLint (`typescript-eslint`, `eslint-plugin-cypress`) and Prettier                                   | Linting and formatting                                  |
| GitHub Actions                                                                                       | Runs the checks and the full suite on every push and PR |

## Prerequisites

- Node.js 22.13+ or 24 (LTS). The repo includes an `.nvmrc`, so `nvm use` selects the right version.
- npm 10+ (bundled with Node.js 22).
- Google Chrome. The npm scripts run in Chrome because Cypress 16 deprecated Electron as a test browser.

## Installation

```bash
npm ci
```

## Running the tests

| Command                        | Scope               | Mode                                 |
| ------------------------------ | ------------------- | ------------------------------------ |
| `npm test`                     | API + UI            | Headless                             |
| `npm run test:api`             | API                 | Headless                             |
| `npm run test:ui`              | UI                  | Headless                             |
| `npm run test:api -- --headed` | API                 | Headed (browser visible)             |
| `npm run test:ui -- --headed`  | UI                  | Headed (browser visible)             |
| `npm run cy:open`              | Pick specs manually | Cypress interactive runner (UI mode) |

Target URLs live in `cypress.config.ts` (`baseUrl` for SauceDemo, `expose.apiUrl` for Restful-Booker) and can be overridden per run:

```bash
npm test -- --config baseUrl=https://staging.example.com --expose apiUrl=https://api.staging.example.com
```

Code quality:

```bash
npm run check      # lint + typecheck + format check (CI runs it before the tests)
npm run lint       # ESLint with typescript-eslint and eslint-plugin-cypress rules
npm run typecheck  # TypeScript compiler, no output files
npm run format     # Prettier, rewrites files
```

## Test report

Every run generates a self-contained HTML report at `cypress/reports/html/index.html`. UI scenarios list their Gherkin steps and the products picked at random for that run, and failed tests include a screenshot. In CI the report is uploaded as the `cypress-report` artifact.

## Project structure

```text
cypress/
├── e2e/
│   ├── api/booking.cy.ts         # Booking lifecycle (Mocha)
│   └── ui/purchase.feature       # Purchase flow (Gherkin)
├── fixtures/
│   ├── api/                      # Restful-Booker credentials and booking payload
│   └── ui/                       # SauceDemo users and checkout customer data
├── pages/                        # Page Objects, one per SauceDemo page
│   ├── components/               # UI parts shared by several pages: header, cart list, product
│   ├── BasePage.ts               # visit() and shouldBeOpen(), shared by every page
│   └── locators.ts               # data-test selector helpers
├── services/                     # Restful-Booker clients: AuthService, BookingService
│   └── BaseService.ts            # Base URL and JSON headers, shared by every service
├── support/
│   ├── step_definitions/         # Cucumber steps: glue between Gherkin and Page Objects
│   ├── e2e.ts                    # Global support file (registers the reporter)
│   └── price.ts                  # Price parsing and formatting
└── types/                        # API and UI data types
.github/workflows/tests.yml       # CI pipeline
docs/bug-report/                  # Evidence for the bug report
cypress.config.ts                 # URLs, spec patterns, Cucumber and reporter plugins
```

## Framework architecture

### Layers

```mermaid
flowchart LR
  feature["purchase.feature<br/>(Gherkin)"] --> steps["Step definitions"] --> pages["Page Objects<br/>+ components"] --> ui[("SauceDemo")]
  spec["booking.cy.ts<br/>(Mocha)"] --> services["Services"] --> api[("Restful-Booker")]
  data["Fixtures + types"] -.-> steps
  data -.-> spec
```

Each layer has one job, so a change in the application touches one place:

- **Specs and features** describe what is tested. They contain no selectors, URLs or headers.
- **Step definitions** translate each Gherkin step into Page Object calls, decide the test data (for example which products to buy) and keep the scenario state.
- **Page Objects** own the selectors and interactions of one page and extend `BasePage`, which provides `visit()` and `shouldBeOpen()`. A method that navigates returns the page it lands on after checking that it opened, so a step reads `cartPage.checkout().fillCustomerInformation(customer).continue()` and every page transition is verified in one place. Page Objects expose page state (elements and data) and leave the assertions to the steps. The only checks inside them confirm that an action took effect: the page opened, the button changed or the field kept its value.
- **Services** wrap the Restful-Booker endpoints in typed methods (`createToken`, `create`, `get`, `update`, `delete`) and extend `BaseService`, which builds the URL from `apiUrl` and adds the JSON `Accept` header. The spec never builds URLs or headers.
- **Fixtures and types**: test data lives in JSON and is imported with its type, so a fixture that stops matching the `Booking` or `Customer` type fails `npm run typecheck` before any test runs.

Each piece of shared knowledge is defined once: the `data-test` selector format (`pages/locators.ts`), the product markup shared by inventory cards and cart lines (`components/product.ts`), the item list shared by the cart and the checkout overview (`components/CartList.ts`), price parsing and formatting (`support/price.ts`), and the API base URL and headers (`BaseService`).

Page Objects and services are stateless, so each module exports a single instance (`loginPage`, `bookingService`). Adding a test usually means adding a scenario that reuses existing steps, or a new method on the page it touches.

**Why the Page Object Model:** the purchase flow is a linear path through six pages, and POM maps one class to each page with very little ceremony. Screenplay pays off with many actors and reusable tasks across large suites, which would be overhead here.

### Data flow between steps

**API:** the lifecycle is one test that chains the requests. Each `.then()` validates a response and sends the next request with data taken from it: the token from `POST /auth` goes into the `PUT` and `DELETE` requests, and the `bookingid` from `POST /booking` is used by every later request. Restful-Booker reads the token from a cookie, so `BookingService` sends it as a `Cookie: token=<token>` header. The chain stays in one test on purpose: splitting each step into its own `it` would pass the token and id between tests through shared variables, so no test could run on its own and one failure would cascade into the rest, which Cypress advises against. Each assertion is labeled with its request (`PUT /booking/:id`), so a failure still points to the exact step. A second test creates its own booking, sends a `PUT` with an invalid token, expects `403` and checks that the booking was not modified, which proves the update really depends on the token.

**UI:** the step reads the catalog with `inventoryPage.products()`, picks two different products at random (`Cypress._.sampleSize`), adds each one with `inventoryPage.addToCart(name)` and stores them in the `@addedProducts` alias. Picking products is a test-data decision, so it lives in the step, while the Page Object only knows how to read and add them. Later steps compare the cart and the checkout overview against the alias: same products in any order, quantity 1 each, and an item total equal to the sum of their prices. Because the products change on every run, they are written to the HTML report.

### Locator strategy

- Only `data-test` attributes, which SauceDemo exposes for test automation. No XPath, CSS classes or positional indexes.
- Selectors are built with `byDataTest('checkout')` from `pages/locators.ts`, so the attribute format lives in one place.
- Product buttons have dynamic ids (`add-to-cart-sauce-labs-backpack`). The Page Object finds the product card by its exact name, then uses a prefix selector (`byDataTestPrefix('add-to-cart')`) inside that card. This works for any product without hardcoding slugs.
- Each Page Object keeps its selectors in a single `selectors` object at the top of the file.

### Waits and page transitions

- No fixed `cy.wait(ms)`; the `cypress/no-unnecessary-waiting` lint rule fails the build if one is added. Every wait is a Cypress retrying assertion.
- `shouldBeOpen()` checks the URL path and the rendered page title. Every navigation method calls it on the destination page before returning it, so steps never act on a page that is still loading.
- After clicking "Add to cart", the test waits for that product's button to turn into "Remove", which confirms the cart state changed before moving on.
- Checkout fields are checked with `have.value` after typing. This is the check that catches the `problem_user` bug below.
- Lists are read only after their item count matches what was added. Text checks such as the item total use `have.text`, which Cypress retries until the page shows the expected value.

## Bug report: `problem_user`

Found in a manual exploratory session on SauceDemo. BUG-1 blocks the purchase flow and is written up as a full ticket. The other findings are summarized below it.

### BUG-1: [problem_user] Checkout blocked: text typed in "Last Name" goes into "First Name"

| Field           | Value                                                                                                                        |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Severity        | Critical (blocks the purchase flow)                                                                                          |
| Priority        | High                                                                                                                         |
| Component       | Checkout: Your Information (`/checkout-step-one.html`)                                                                       |
| Environment     | https://www.saucedemo.com, user `problem_user`; Chromium 148 (manual) and Chrome 158 through Cypress (automated), macOS 26.6 |
| Reproducibility | Always                                                                                                                       |

**Description**

On the checkout information form, text typed in the Last Name field is written into First Name, and Last Name stays empty. Last Name is required, so the form can never be submitted and `problem_user` cannot complete any purchase.

**Steps to reproduce**

1. Open https://www.saucedemo.com and log in as `problem_user` / `secret_sauce`.
2. Click **Add to cart** on Sauce Labs Backpack.
3. Open the cart and click **Checkout**.
4. Type `Jane` in **First Name**.
5. Type `Doe` in **Last Name**.
6. Type `10001` in **Zip/Postal Code** and click **Continue**.

**Expected result**

First Name shows "Jane", Last Name shows "Doe", and **Continue** opens the "Checkout: Overview" page.

**Actual result**

First Name changes to "Doe", Last Name stays empty, and **Continue** shows "Error: Last Name is required". The user stays on the form.

**Evidence**

![problem_user checkout form: First Name shows "Doe", Last Name is empty and the error "Last Name is required" is displayed](docs/bug-report/problem-user-checkout-last-name.png)

### Other findings for `problem_user`

| ID    | Finding                                                                                                                                                                                             | Severity |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| BUG-2 | **Add to cart** does nothing for Sauce Labs Bolt T-Shirt, Sauce Labs Fleece Jacket and Test.allTheThings() T-Shirt (Red): the button keeps saying "Add to cart" and the cart badge does not change. | Major    |
| BUG-3 | Product names open the wrong details page: Sauce Labs Backpack opens Sauce Labs Fleece Jacket (`id=5`), and Sauce Labs Fleece Jacket opens `id=6`, which shows "ITEM NOT FOUND".                    | Major    |
| BUG-4 | Choosing "Name (Z to A)" in the sort dropdown does not reorder the products, and the dropdown goes back to "Name (A to Z)". Sorting works for `standard_user`.                                      | Minor    |
| BUG-5 | Every product shows the same dog photo instead of its own image ([screenshot](docs/bug-report/problem-user-inventory.png)).                                                                         | Minor    |

The automated purchase scenario detects BUG-1 and BUG-2. Running it as `problem_user` (add the user to `cypress/fixtures/ui/users.json` and change the `Given` step) fails when a product affected by BUG-2 is picked, because its button never turns into "Remove". Otherwise it fails at the Last Name `have.value` check.

## Possible improvements

- Validate API responses against a JSON schema, in addition to comparing values.
- Run the UI suite in Firefox and Edge through a CI browser matrix.
- Turn the purchase scenario into a `Scenario Outline` across SauceDemo users, tagging known bugs so they do not block the pipeline.

## AI usage

This solution was built with an AI coding agent (Cursor): project setup, TypeScript configuration, the API services and tests, the Page Objects (with locators taken from the live SauceDemo DOM), the step definitions, the `problem_user` exploratory session and this README. Every reported bug was reproduced in the browser before it was written up, and the UI scenario was run repeatedly to check that the random product selection is stable.
