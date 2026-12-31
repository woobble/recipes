import AxeBuilder from '@axe-core/playwright'
import {mkdir, writeFile} from 'node:fs/promises'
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

test('record axe accessibility findings for representative pages', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900})
  await page.goto('/account/login')
  const reports = []

  for (const [label, url] of [
    ['login', '/account/login'],
  ] as const) {
    await page.goto(url)
    await expect(page.getByLabel('Username')).toBeVisible()
    const result = await new AxeBuilder({page}).analyze()
    reports.push({label, violations: result.violations.map(item => ({
      id: item.id,
      impact: item.impact,
      help: item.help,
      helpUrl: item.helpUrl,
      nodes: item.nodes.map(node => ({target: node.target, summary: node.failureSummary})),
    }))})
  }

  await login(page)
  for (const [label, url] of [
    ['home', '/'],
    ['library', '/advanced-search'],
    ['recipe-detail', '/recipe/1'],
    ['recipe-editor', '/edit/recipe/1'],
    ['meal-plan', '/mealplan'],
    ['shopping', '/shopping'],
    ['settings', '/settings/cosmetic'],
  ] as const) {
    await page.goto(url)
    await expect(page.locator('#app .v-application')).toBeVisible()
    const result = await new AxeBuilder({page}).analyze()
    reports.push({label, violations: result.violations.map(item => ({
      id: item.id,
      impact: item.impact,
      help: item.help,
      helpUrl: item.helpUrl,
      nodes: item.nodes.map(node => ({target: node.target, summary: node.failureSummary})),
    }))})
  }

  await mkdir(artifactDir, {recursive: true})
  await writeFile(path.join(artifactDir, 'accessibility-baseline.json'), JSON.stringify({
    browser: 'Playwright Chromium',
    viewport: {width: 1280, height: 900},
    generatedAt: new Date().toISOString(),
    pages: reports,
  }, null, 2))
  test.info().annotations.push({type: 'axe-page-count', description: String(reports.length)})
})
