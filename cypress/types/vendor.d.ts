declare module 'cypress-mochawesome-reporter/plugin' {
  function addMochawesomeReporter(on: Cypress.PluginEvents): void
  export = addMochawesomeReporter
}
