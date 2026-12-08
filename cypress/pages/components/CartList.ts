import type { CartLine } from '../../types'
import { byDataTest } from '../locators'
import { productSelectors, readProduct } from './product'

const selectors = {
  quantity: byDataTest('item-quantity'),
}

export class CartList {
  items() {
    return cy.get(productSelectors.item)
  }

  lines(): Cypress.Chainable<CartLine[]> {
    return this.items().then(($items) =>
      $items.toArray().map((item) => ({
        ...readProduct(item),
        quantity: Number(Cypress.$(item).find(selectors.quantity).text()),
      })),
    )
  }
}

export const cartList = new CartList()
