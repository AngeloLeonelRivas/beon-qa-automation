export const byDataTest = (value: string) => `[data-test="${value}"]`

export const byDataTestPrefix = (prefix: string) => `[data-test^="${prefix}"]`

export const exactText = (text: string) => new RegExp(`^${Cypress._.escapeRegExp(text)}$`)
