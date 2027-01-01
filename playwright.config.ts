import { defineConfig, devices } from '@playwright/test'

// Em máquina que já tem um Chromium, PARTIU_CHROMIUM aponta para ele e evita baixar outro.
const executablePath = process.env.PARTIU_CHROMIUM

export default defineConfig({
  testDir: 'tests/navegador',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://localhost:4173', locale: 'pt-BR', launchOptions: { executablePath } },
  projects: [
    { name: 'celular', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 740 } } },
    { name: 'computador', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: { command: 'npm run preview -- --port 4173 --strictPort', port: 4173, reuseExistingServer: !process.env.CI },
})
