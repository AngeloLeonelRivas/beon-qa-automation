import { BasePage } from './BasePage'
import { checkoutInformationPage } from './CheckoutInformationPage'
import { cartList } from './components/CartList'
import { byDataTest } from './locators'

const selectors = {
  checkoutButton: byDataTest('checkout'),
}

class CartPage extends BasePage {
  readonly list = cartList

  constructor() {
    super('/cart.html', 'Your Cart')
  }

  checkout() {
    cy.get(selectors.checkoutButton).click()
    return checkoutInformationPage.shouldBeOpen()
  }
}

export const cartPage = new CartPage()
