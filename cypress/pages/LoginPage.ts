import type { Credentials } from '../types'
import { BasePage } from './BasePage'
import { inventoryPage } from './InventoryPage'
import { byDataTest } from './locators'

const selectors = {
  username: byDataTest('username'),
  password: byDataTest('password'),
  loginButton: byDataTest('login-button'),
}

class LoginPage extends BasePage {
  constructor() {
    super('/')
  }

  login({ username, password }: Credentials) {
    cy.get(selectors.username).type(username)
    cy.get(selectors.password).type(password, { log: false })
    cy.get(selectors.loginButton).click()
    return inventoryPage.shouldBeOpen()
  }
}

export const loginPage = new LoginPage()
