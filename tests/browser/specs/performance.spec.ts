import {mkdir, writeFile} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {expect, test} from '@playwright/test'

const users = {username: 'goal01-admin', password: 'baseline-test-password'}
const artifactDir = process.env.UI_ARTIFACT_DIR ?? '/tmp/recipes-goal01-browser-artifacts'

async function login(page) {
  await page.goto('/account/login')
  await page.getByLabel('Username').fill(users.username)
  await page.getByLabel('Password').fill(users.password)
  const responsePromise = page.waitForResponse(response =>
    response.request().method() === 'POST' && response.url().includes('/_allauth/browser/v1/auth/login'))
  await page.getByRole('button', {name: 'Login', exact: true}).click()
  expect((await responsePromise).status()).toBe(200)
  await expect(page.getByRole('link', {name: 'Database', exact: true})).toBeVisible()
}

test('record warmed page navigation timing and request counts', async ({page}) => {
  test.setTimeout(180_000)
  await page.setViewportSize({width: 1280, height: 900})
  await login(page)

  const measurements = []
  for (const [label, url, readyText] of [
    ['home', '/', 'Garden Noodle Bowl'],
    ['library', '/advanced-search', 'Garden Noodle Bowl'],
    ['recipe-detail', '/recipe/1', 'Prepare the ingredients'],
  ] as const) {
    const samples = []
    for (let iteration = 0; iteration < 5; iteration++) {
      await page.evaluate(() => performance.clearResourceTimings())
      const requestLog: Array<{url: string, type: string}> = []
      const listener = request => requestLog.push({url: request.url(), type: request.resourceType()})
      page.on('request', listener)
      const started = performance.now()
      const response = await page.goto(url, {waitUntil: 'load'})
      await expect(page.getByText(readyText, {exact: true}).first()).toBeVisible()
      const functionalReadyMs = performance.now() - started
      await page.waitForTimeout(300)
      const browserTimings = await page.evaluate(() => {
        const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
        const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[]
        return {
          domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd),
          loadEventMs: Math.round(nav.loadEventEnd),
          resourceCount: resources.length,
          resourceTransferBytes: resources.reduce((sum, item) => sum + item.transferSize, 0),
          resourceTypes: resources.reduce((counts, item) => {
            counts[item.initiatorType] = (counts[item.initiatorType] ?? 0) + 1
            return counts
          }, {} as Record<string, number>),
        }
      })
      page.off('request', listener)
      samples.push({
        iteration,
        status: response?.status() ?? null,
        functionalReadyMs: Math.round(functionalReadyMs),
        requestCount: requestLog.length,
        browserTimings,
      })
    }
    const sorted = samples.slice(1).map(item => item.functionalReadyMs).sort((a, b) => a - b)
    measurements.push({
      label,
      url,
      firstNavigation: samples[0],
      warmedMedianFunctionalReadyMs: Math.round((sorted[1] + sorted[2]) / 2),
      warmedSamples: samples.slice(1),
    })
  }

  const report = {
    generatedAt: new Date().toISOString(),
    browser: page.context().browser()?.version() ?? 'unknown',
    node: process.version,
    platform: `${os.platform()} ${os.release()} ${os.arch()}`,
    cpuCount: os.cpus().length,
    totalMemoryBytes: os.totalmem(),
    viewport: {width: 1280, height: 900},
    fixture: 'synthetic browser fixture; disposable SQLite database',
    method: 'production Vite bundle served by local Django runserver; one first navigation and four warmed direct navigations per route; browser cache enabled; service workers blocked; user-visible readiness asserted before timing stop',
    measurements,
  }
  await mkdir(artifactDir, {recursive: true})
  await writeFile(path.join(artifactDir, 'performance-baseline.json'), JSON.stringify(report, null, 2))
})
