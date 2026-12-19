import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import simpleImportSort from 'eslint-plugin-simple-import-sort'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

const FSD_LAYERS = ['app', 'pages', 'widgets', 'features', 'entities', 'shared']

const layerRestrictions = FSD_LAYERS.map((layer, index) => ({
  files: [`src/${layer}/**/*.{ts,tsx}`],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          ...(FSD_LAYERS.slice(0, index).length
            ? [
                {
                  group: FSD_LAYERS.slice(0, index).map((upper) => `@/${upper}/**`),
                  message: `Слой «${layer}» не может импортировать вышележащие слои`,
                },
              ]
            : []),
          {
            group: ['@/{pages,widgets,features,entities}/*/**', '@/features/*/*/**'],
            message: 'Импортируйте слайс через его public API (index.ts)',
          },
        ],
      },
    ],
  },
}))

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    plugins: { 'simple-import-sort': simpleImportSort },
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
    },
    rules: {
      'simple-import-sort/imports': 'error',
      'simple-import-sort/exports': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  ...layerRestrictions,
  prettier,
])
