import {mkdir} from 'node:fs/promises'
import path from 'node:path'
import {expect, test} from '@playwright/test'

const users = {username: 'goal01-admin', password: 'baseline-test-password'}
const artifactDir = process.env.UI_ARTIFACT_DIR ?? '/tmp/recipes-goal01-browser-artifacts'
const viewports = [
  {width: 390, height: 844},
  {width: 768, height: 1024},
  {width: 1280, height: 900},
  {width: 1920, height: 1080},
]
const appPages = [
  ['home', '/', 'app'],
  ['library', '/advanced-search', 'library'],
  ['recipe-detail', '/recipe/1', 'detail'],
  ['recipe-editor', '/edit/recipe/1', 'editor'],
  ['meal-plan', '/mealplan', 'meal-plan'],
  ['shopping', '/shopping', 'shopping'],
  ['settings', '/settings/cosmetic', 'settings'],
] as const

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

async function setTheme(page, label: 'Light' | 'Dark') {
  await page.goto('/settings/cosmetic')
  await page.getByRole('radio', {name: label, exact: true}).check()
  await page.getByRole('button', {name: 'Save', exact: true}).first().click()
  await expect(page.locator('#app .v-application')).toHaveClass(label === 'Light' ? /v-theme--light/ : /v-theme--dark/)
}

async function capture(page, label: string, width: number, height: number, theme: string) {
  const dir = path.join(artifactDir, 'screenshots', theme, `${width}x${height}`)
  await mkdir(dir, {recursive: true})
  await page.screenshot({
    path: path.join(dir, `${label}.png`),
    fullPage: true,
    animations: 'disabled',
    caret: 'hide',
  })
}

test('capture unchanged app screens at the approved baseline sizes', async ({page}) => {
  test.setTimeout(300_000)
  for (const mode of [
    {label: 'light', setting: 'Light'},
    {label: 'dark', setting: 'Dark'},
  ] as const) {
    await page.setViewportSize({width: 1280, height: 900})
    await login(page)
    await setTheme(page, mode.setting)

    for (const viewport of viewports) {
      await page.setViewportSize(viewport)
      for (const [label, url, readiness] of appPages) {
        await page.goto(url)
        if (readiness === 'library') {
          await expect(page.getByText('Garden Noodle Bowl', {exact: true}).first()).toBeVisible()
        } else if (readiness === 'detail') {
          await expect(page.getByText('Prepare the ingredients', {exact: true})).toBeVisible()
        } else if (readiness === 'editor') {
          await expect(page.getByLabel('Name*')).toHaveValue('Garden Noodle Bowl')
        } else if (readiness === 'meal-plan') {
          await expect(page.getByText(/Meal.?Plan|Dinner/i).first()).toBeVisible()
        } else if (readiness === 'shopping') {
          await expect(page.getByText(/Shoppinglist/i).first()).toBeVisible()
        } else if (readiness === 'settings') {
          await expect(page.getByLabel('Theme')).toBeVisible()
        } else {
          await expect(page.locator('#app .v-application')).toBeVisible()
        }
        await page.waitForTimeout(300)
        await capture(page, label, viewport.width, viewport.height, mode.label)
      }
    }

    await page.setViewportSize({width: 1280, height: 900})
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Network.enable')
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 1_200,
      downloadThroughput: 1_000_000,
      uploadThroughput: 1_000_000,
    })
    const loadingSearchResponse = page.waitForResponse(response => response.url().includes('/api/recipe/'))
    await page.goto('/advanced-search', {waitUntil: 'commit'})
    await expect(page.locator('.v-field--loading')).toBeVisible()
    await capture(page, 'loading-search', 1280, 900, mode.label)
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 0,
      downloadThroughput: -1,
      uploadThroughput: -1,
    })
    await loadingSearchResponse
    await cdp.detach()

    const emptySearchResponse = page.waitForResponse(response => {
      const requestUrl = new URL(response.url())
      return requestUrl.pathname.endsWith('/api/recipe/') &&
        requestUrl.searchParams.get('query') === 'NoMatchingBaselineRecipe987654' &&
        response.status() === 200
    })
    await page.goto('/advanced-search?query=NoMatchingBaselineRecipe987654')
    const emptySearch = await emptySearchResponse
    expect((await emptySearch.json()).count).toBe(0)
    await expect(page.getByText('Garden Noodle Bowl', {exact: true})).toHaveCount(0)
    await capture(page, 'empty-search', 1280, 900, mode.label)

    for (const [label, url, heading] of [
      ['not-found', '/ui-baseline-intentionally-missing', '404'],
      ['no-groups', '/no-group/', 'No Permissions'],
      ['offline', '/offline/', 'Offline'],
    ] as const) {
      await page.goto(url)
      await expect(page.getByRole('heading', {name: heading, exact: true})).toBeVisible()
      await page.waitForTimeout(300)
      await capture(page, label, 1280, 900, mode.label)
    }

    await page.goto('/')
    await expect(page.locator('.v-app-bar .v-avatar')).toBeVisible()
    await page.locator('.v-app-bar .v-avatar').click()
    const logoutResponse = page.waitForResponse(response =>
      response.request().method() === 'DELETE' && response.url().includes('/_allauth/browser/v1/auth/session'))
    await page.getByText('Logout', {exact: true}).click()
    await logoutResponse
    await expect(page).toHaveURL(/\/account\/login/)
    for (const viewport of viewports) {
      await page.setViewportSize(viewport)
      await page.goto('/account/login')
      await expect(page.getByLabel('Username')).toBeVisible()
      await capture(page, 'authentication', viewport.width, viewport.height, mode.label)
    }
  }
})

test('capture System appearance and live operating-system changes', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900})
  await page.emulateMedia({colorScheme: 'light'})
  await login(page)
  await page.goto('/settings/cosmetic')
  await page.getByRole('radio', {name: 'System', exact: true}).check()
  await page.getByRole('button', {name: 'Save', exact: true}).first().click()
  await expect(page.locator('#app .v-application')).toHaveClass(/v-theme--light/)
  await expect(page.getByRole('radio', {name: 'System', exact: true})).toBeChecked()
  await capture(page, 'settings-system-light', 1280, 900, 'system')

  await page.emulateMedia({colorScheme: 'dark'})
  await expect(page.locator('#app .v-application')).toHaveClass(/v-theme--dark/)
  await capture(page, 'settings-system-dark', 1280, 900, 'system')
})
