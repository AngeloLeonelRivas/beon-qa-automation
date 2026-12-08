import { byDataTest } from './locators'

const titleSelector = byDataTest('title')

export abstract class BasePage {
  protected constructor(
    private readonly path: string,
    private readonly title?: string,
  ) {}

  visit() {
    cy.visit(this.path)
    return this.shouldBeOpen()
  }

  shouldBeOpen() {
    cy.location('pathname').should('eq', this.path)
    if (this.title) {
      cy.get(titleSelector).should('have.text', this.title)
    }
    return this
  }
}
