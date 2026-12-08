import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor'
import customer from '../../fixtures/ui/customer.json'
import users from '../../fixtures/ui/users.json'
import {
  cartPage,
  checkoutCompletePage,
  checkoutOverviewPage,
  header,
  inventoryPage,
  loginPage,
} from '../../pages'
import type { CartList } from '../../pages/components/CartList'
import type { Credentials, Product } from '../../types'
import { formatPrice } from '../price'

const addedProductsAlias = 'addedProducts'

const usersByName: Record<string, Credentials | undefined> = users

const findUser = (username: string) => {
  const user = usersByName[username]
  if (!user) {
    throw new Error(`No "${username}" user in cypress/fixtures/ui/users.json`)
  }
  return user
}

const addedProducts = () => cy.get<Product[]>(`@${addedProductsAlias}`)

const shouldListAddedProducts = (list: CartList) => {
  addedProducts().then((products) => {
    list.items().should('have.length', products.length)
    list.lines().then((lines) => {
      expect(lines).to.have.deep.members(products.map((product) => ({ ...product, quantity: 1 })))
    })
  })
}

Given('I am logged in as {string}', (username: string) => {
  loginPage.visit().login(findUser(username))
})

When('I add {int} different products to the cart', (count: number) => {
  inventoryPage.products().then((catalog) => {
    const products = Cypress._.sampleSize(catalog, count)
    expect(products, 'products picked from the catalog').to.have.length(count)
    products.forEach(({ name }) => inventoryPage.addToCart(name))
    cy.wrap(products).as(addedProductsAlias, { type: 'static' })
    cy.addTestContext({ title: 'Products added to the cart', value: products })
  })
})

Then('the cart badge shows {int}', (count: number) => {
  header.cartBadge().should('have.text', String(count))
})

When('I go to the cart', () => {
  header.openCart()
})

Then('the cart lists the added products with a quantity of 1 each', () => {
  shouldListAddedProducts(cartPage.list)
})

When('I check out with my customer details', () => {
  cartPage.checkout().fillCustomerInformation(customer).continue()
})

Then('the order overview lists the added products and their item total', () => {
  shouldListAddedProducts(checkoutOverviewPage.list)
  addedProducts().then((products) => {
    const itemTotal = formatPrice(Cypress._.sumBy(products, 'price'))
    checkoutOverviewPage.itemTotalLabel().should('have.text', `Item total: ${itemTotal}`)
  })
})

When('I complete the purchase', () => {
  checkoutOverviewPage.finish()
})

Then('I see the confirmation message {string}', (message: string) => {
  checkoutCompletePage.confirmationHeader().should('have.text', message)
})

Then('my cart is empty', () => {
  header.cartBadge().should('not.exist')
})
