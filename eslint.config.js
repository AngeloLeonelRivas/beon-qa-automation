const { defineConfig } = require('eslint/config')
const js = require('@eslint/js')
const pluginCypress = require('eslint-plugin-cypress')
const globals = require('globals')
const tseslint = require('typescript-eslint')

module.exports = defineConfig([
  {
    ignores: ['cypress/reports/', 'cypress/screenshots/', 'cypress/videos/', 'cypress/downloads/'],
  },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: ['cypress/**/*.ts'],
    extends: [pluginCypress.configs.recommended],
  },
  {
    files: ['eslint.config.js'],
    languageOptions: {
      sourceType: 'commonjs',
      globals: globals.node,
    },
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
])
