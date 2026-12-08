import createBundler from '@bahmutov/cypress-esbuild-preprocessor'
import { addCucumberPreprocessorPlugin } from '@badeball/cypress-cucumber-preprocessor'
import { createEsbuildPlugin } from '@badeball/cypress-cucumber-preprocessor/esbuild'
import { defineConfig } from 'cypress'
import addMochawesomeReporter from 'cypress-mochawesome-reporter/plugin'
import cypressOnFix from 'cypress-on-fix'

export default defineConfig({
  reporter: 'cypress-mochawesome-reporter',
  reporterOptions: {
    reportTitle: 'BEON QA Automation',
    reportPageTitle: 'BEON QA Automation',
    charts: true,
    embeddedScreenshots: true,
    inlineAssets: true,
  },
  expose: {
    apiUrl: 'https://restful-booker.herokuapp.com',
  },
  e2e: {
    baseUrl: 'https://www.saucedemo.com',
    specPattern: ['cypress/e2e/**/*.feature', 'cypress/e2e/**/*.cy.ts'],
    async setupNodeEvents(cypressOn, config) {
      // The reporter and the Cucumber preprocessor both listen to before:run/after:run,
      // and plain `on` keeps only the last listener registered for each event.
      const on = cypressOnFix(cypressOn)
      addMochawesomeReporter(on)
      await addCucumberPreprocessorPlugin(on, config)
      on('file:preprocessor', createBundler({ plugins: [createEsbuildPlugin(config)] }))
      return config
    },
  },
})
