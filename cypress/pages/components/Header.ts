import { cartPage } from '../CartPage'
import { byDataTest } from '../locators'

const selectors = {
  cartLink: byDataTest('shopping-cart-link'),
  cartBadge: byDataTest('shopping-cart-badge'),
}

class Header {
  cartBadge() {
    return cy.get(selectors.cartBadge)
  }

  openCart() {
    cy.get(selectors.cartLink).click()
    return cartPage.shouldBeOpen()
  }
}

export const header = new Header()
