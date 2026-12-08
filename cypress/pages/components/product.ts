import { parsePrice } from '../../support/price'
import type { Product } from '../../types'
import { byDataTest } from '../locators'

// Inventory cards and cart lines render the product with the same markup.
export const productSelectors = {
  item: byDataTest('inventory-item'),
  name: byDataTest('inventory-item-name'),
  price: byDataTest('inventory-item-price'),
}

export const readProduct = (item: HTMLElement): Product => {
  const $item = Cypress.$(item)
  return {
    name: $item.find(productSelectors.name).text().trim(),
    price: parsePrice($item.find(productSelectors.price).text()),
  }
}
