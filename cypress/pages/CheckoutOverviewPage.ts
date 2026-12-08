import { BasePage } from './BasePage'
import { checkoutCompletePage } from './CheckoutCompletePage'
import { cartList } from './components/CartList'
import { byDataTest } from './locators'

const selectors = {
  itemTotalLabel: byDataTest('subtotal-label'),
  finishButton: byDataTest('finish'),
}

class CheckoutOverviewPage extends BasePage {
  readonly list = cartList

  constructor() {
    super('/checkout-step-two.html', 'Checkout: Overview')
  }

  itemTotalLabel() {
    return cy.get(selectors.itemTotalLabel)
  }

  finish() {
    cy.get(selectors.finishButton).click()
    return checkoutCompletePage.shouldBeOpen()
  }
}

export const checkoutOverviewPage = new CheckoutOverviewPage()
