import type { Customer } from '../types'
import { BasePage } from './BasePage'
import { checkoutOverviewPage } from './CheckoutOverviewPage'
import { byDataTest } from './locators'

const selectors = {
  firstName: byDataTest('firstName'),
  lastName: byDataTest('lastName'),
  postalCode: byDataTest('postalCode'),
  continueButton: byDataTest('continue'),
}

class CheckoutInformationPage extends BasePage {
  constructor() {
    super('/checkout-step-one.html', 'Checkout: Your Information')
  }

  fillCustomerInformation({ firstName, lastName, postalCode }: Customer) {
    this.fill(selectors.firstName, firstName)
    this.fill(selectors.lastName, lastName)
    this.fill(selectors.postalCode, postalCode)
    return this
  }

  continue() {
    cy.get(selectors.continueButton).click()
    return checkoutOverviewPage.shouldBeOpen()
  }

  private fill(selector: string, value: string) {
    cy.get(selector).type(value)
    cy.get(selector).should('have.value', value)
  }
}

export const checkoutInformationPage = new CheckoutInformationPage()
