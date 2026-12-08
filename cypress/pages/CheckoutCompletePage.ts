import { BasePage } from './BasePage'
import { byDataTest } from './locators'

const selectors = {
  confirmationHeader: byDataTest('complete-header'),
}

class CheckoutCompletePage extends BasePage {
  constructor() {
    super('/checkout-complete.html', 'Checkout: Complete!')
  }

  confirmationHeader() {
    return cy.get(selectors.confirmationHeader)
  }
}

export const checkoutCompletePage = new CheckoutCompletePage()
