import type { Product } from '../types'
import { BasePage } from './BasePage'
import { productSelectors, readProduct } from './components/product'
import { byDataTestPrefix, exactText } from './locators'

const selectors = {
  addToCartButton: byDataTestPrefix('add-to-cart'),
  removeButton: byDataTestPrefix('remove'),
}

class InventoryPage extends BasePage {
  constructor() {
    super('/inventory.html', 'Products')
  }

  products(): Cypress.Chainable<Product[]> {
    return cy.get(productSelectors.item).then(($items) => $items.toArray().map(readProduct))
  }

  addToCart(name: string) {
    this.card(name).within(() => {
      cy.get(selectors.addToCartButton).click()
      cy.get(selectors.removeButton).should('be.visible')
    })
  }

  private card(name: string) {
    return cy.contains(productSelectors.name, exactText(name)).closest(productSelectors.item)
  }
}

export const inventoryPage = new InventoryPage()
