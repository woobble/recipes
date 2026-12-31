import {defineConfig, devices} from '@playwright/test'

const baseURL = process.env.UI_BASE_URL ?? 'http://127.0.0.1:8000'
const artifacts = process.env.UI_ARTIFACT_DIR ?? '/tmp/recipes-goal01-browser-artifacts'

export default defineConfig({
  testDir: './specs',
  outputDir: artifacts,
  fullyParallel: false,
  workers: 1,
  timeout: 45_000,
  expect: {timeout: 10_000},
  reporter: [['list']],
  use: {
    ...devices['Desktop Chrome'],
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    colorScheme: 'light',
    locale: 'en-US',
    timezoneId: 'UTC',
    serviceWorkers: 'block',
  },
  projects: [{name: 'chromium', use: {...devices['Desktop Chrome']}}],
  webServer: {
    command: 'node ./run-local-app.mjs',
    url: baseURL,
    timeout: 300_000,
    reuseExistingServer: false,
    stdout: 'pipe',
    stderr: 'pipe',
  },
})
