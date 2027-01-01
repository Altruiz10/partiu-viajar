import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist/', 'node_modules/', 'coverage/', 'public/', 'test-results/', 'playwright-report/', '.specify/', '.claude/'] },
  ...tseslint.configs.recommended,
  { files: ['src/**/*.tsx'], ...reactHooks.configs.flat.recommended },
  {
    // As regras do produto não conhecem tela, navegador nem serviço (plan.md, Structure Decision).
    files: ['src/dominio/**'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ group: ['react', 'react-dom', 'react/*', '**/telas/**', '**/servicos/**', '**/idiomas/**', '**/dados/**'], message: 'src/dominio só importa src/dominio.' }] }],
      'no-restricted-globals': ['error', 'window', 'document', 'localStorage', 'navigator', 'fetch'],
    },
  },
)
