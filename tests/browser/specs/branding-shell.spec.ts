import {expect, test} from '@playwright/test'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'

const user = {username: 'goal01-admin', password: 'baseline-test-password'}
const artifactDir = process.env.UI_ARTIFACT_DIR ?? '/tmp/recipes-goal01-browser-artifacts'

async function capture(page, name: string) {
  const directory = path.join(artifactDir, 'screenshots', 'goal03b')
  await mkdir(directory, {recursive: true})
  await page.screenshot({path: path.join(directory, name), fullPage: true, animations: 'disabled', caret: 'hide'})
}

async function login(page) {
  await page.goto('/account/login')
  await expect(page.getByText('Tandoor Modern · unofficial fork')).toBeVisible()
  await expect(page).toHaveTitle(/Tandoor/)
  await expect(page.locator('.modern-brand-lockup__wordmark')).toHaveText('tandoor')
  await page.getByLabel('Username').fill(user.username)
  await page.getByLabel('Password').fill(user.password)
  const responsePromise = page.waitForResponse(response =>
    response.request().method() === 'POST' && response.url().includes('/_allauth/browser/v1/auth/login'))
  await page.getByRole('button', {name: 'Login', exact: true}).click()
  expect((await responsePromise).status()).toBe(200)
  await expect(page.getByRole('link', {name: 'Database', exact: true})).toBeVisible()
}

async function chooseAppearance(page, mode: 'Light' | 'Dark' | 'System') {
  await page.goto('/settings/cosmetic')
  await page.getByRole('radio', {name: mode, exact: true}).check()
  await page.getByRole('button', {name: 'Save', exact: true}).first().click()
}

test('public shell brand follows System appearance on the neutral canvas', async ({page}) => {
  await page.emulateMedia({colorScheme: 'light'})
  await page.goto('/account/login')
  const mark = page.locator('.modern-brand-lockup')
  await expect(mark).toHaveAttribute('data-brand-variant', 'light')
  await page.emulateMedia({colorScheme: 'dark'})
  await expect(page.locator('#app .v-application')).toHaveClass(/v-theme--dark/)
  await expect(mark).toHaveAttribute('data-brand-variant', 'dark')
})

test('default branding follows explicit appearance and System appearance', async ({page}) => {
  await page.emulateMedia({colorScheme: 'light'})
  await login(page)
  await chooseAppearance(page, 'Light')

  const mark = page.locator('.modern-brand-lockup')
  await expect(mark).toHaveAttribute('data-brand-variant', 'light')
  await page.setViewportSize({width: 1280, height: 900})
  await capture(page, 'shell-default-light-desktop.png')
  await page.emulateMedia({colorScheme: 'dark'})
  await expect(page.locator('#app .v-application')).toHaveClass(/v-theme--light/)
  // The user's persisted light navigation color wins over theme mode for logo
  // contrast, so the light-surface variant stays selected.
  await expect(mark).toHaveAttribute('data-brand-variant', 'light')

  await chooseAppearance(page, 'Dark')
  await expect(page.locator('#app .v-application')).toHaveClass(/v-theme--dark/)
  await expect(mark).toHaveAttribute('data-brand-variant', 'light')
  await page.emulateMedia({colorScheme: 'light'})
  await expect(page.locator('#app .v-application')).toHaveClass(/v-theme--dark/)
  await expect(mark).toHaveAttribute('data-brand-variant', 'light')

  await chooseAppearance(page, 'System')
  await expect(page.locator('#app .v-application')).toHaveClass(/v-theme--light/)
  await expect(page.getByRole('radio', {name: 'System', exact: true})).toBeChecked()
  await expect(mark).toHaveAttribute('data-brand-variant', 'light')
  await page.emulateMedia({colorScheme: 'dark'})
  await expect(page.locator('#app .v-application')).toHaveClass(/v-theme--dark/)
  await expect(mark).toHaveAttribute('data-brand-variant', 'light')

  // Restore the synthetic user's upstream-backed preference for later specs.
  await chooseAppearance(page, 'Light')
  await expect(page.locator('#app .v-application')).toHaveClass(/v-theme--light/)
})

test('the existing user Show Logo preference hides and restores the default brand', async ({page}) => {
  await login(page)
  const mark = page.locator('.modern-brand-lockup')
  await expect(mark).toBeVisible()

  await page.goto('/settings/cosmetic')
  const showLogo = page.getByRole('checkbox', {name: 'Show Logo', exact: true})
  await expect(showLogo).toBeChecked()
  await showLogo.uncheck()
  await page.getByRole('button', {name: 'Save', exact: true}).first().click()
  await expect(mark).toHaveCount(0)

  await showLogo.check()
  await page.getByRole('button', {name: 'Save', exact: true}).first().click()
  await expect(mark).toBeVisible()
})

test('About information exposes fork status, attribution, and exact build source when verified', async ({page}) => {
  await login(page)
  await page.locator('.v-app-bar .v-avatar').click()
  await page.getByText('About and legal information', {exact: true}).last().click()

  await expect(page.getByRole('heading', {name: 'About and legal information'})).toBeVisible()
  await capture(page, 'about-legal-desktop.png')
  await expect(page.getByText(/unofficial modified fork of Tandoor Recipes/i)).toBeVisible()
  await expect(page.getByRole('link', {name: 'Tandoor Recipes'})).toHaveAttribute('href', 'https://github.com/TandoorRecipes/recipes')
  await expect(page.getByRole('link', {name: 'woobble/recipes'})).toHaveAttribute('href', 'https://github.com/woobble/recipes')
  await expect(page.getByText(/GNU AGPL v3 and Commons Clause v1\.0/i)).toBeVisible()

  const sourceRevision = process.env.VITE_FORK_SOURCE_REVISION
  if (sourceRevision && /^[0-9a-f]{40}$/i.test(sourceRevision)) {
    await expect(page.getByRole('link').filter({hasText: sourceRevision.toLowerCase()}))
      .toHaveAttribute('href', `https://github.com/woobble/recipes/tree/${sourceRevision.toLowerCase()}`)
    const sourceDate = process.env.VITE_FORK_SOURCE_DATE
    if (sourceDate && !Number.isNaN(Date.parse(sourceDate))) {
      await expect(page.locator('time')).toHaveAttribute('datetime', sourceDate)
    }
    const upstreamVersion = process.env.VITE_FORK_UPSTREAM_VERSION
    if (upstreamVersion && /^v?\d+\.\d+\.\d+$/.test(upstreamVersion)) {
      await expect(page.getByText(upstreamVersion.replace(/^v/, ''), {exact: true})).toBeVisible()
    } else {
      await expect(page.getByText('Not reported by this build')).toBeVisible()
    }
  } else {
    await expect(page.getByText('Local build; source revision not verified')).toBeVisible()
    await expect(page.getByText('Not reported by this build')).toBeVisible()
  }
})

test('search, space switching, mobile navigation, and print suppression stay available', async ({page}) => {
  await login(page)

  await page.getByRole('button', {name: /Search/}).click()
  await expect(page.locator('#id_global_search_input')).toBeVisible()
  await page.getByRole('button', {name: 'Close', exact: true}).click()

  await page.locator('.v-app-bar .v-avatar').click()
  await expect(page.getByText('Baseline Test Kitchen', {exact: true}).last()).toBeVisible()
  await expect(page.getByText('Baseline Second Kitchen', {exact: true}).last()).toBeVisible()
  const switchedSpaceLogo = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"%3E%3Crect width="64" height="64" rx="8" fill="%23735500"/%3E%3Cpath d="M16 40h32M20 24h24" stroke="white" stroke-width="6"/%3E%3C/svg%3E'
  let showSwitchedSpaceLogo = false
  await page.route('**/api/space/current/', async route => {
    const response = await route.fetch()
    const space = await response.json()
    if (showSwitchedSpaceLogo) {
      space.nav_logo = {
        id: 988,
        name: 'synthetic second space logo',
        file_download: switchedSpaceLogo,
        preview: switchedSpaceLogo,
        file_size_kb: 1,
        created_at: '2027-01-01T00:00:00Z',
      }
    }
    await route.fulfill({response, json: space})
  })
  let switchRequests = 0
  await page.route('**/api/switch-active-space/*/', async route => {
    switchRequests += 1
    showSwitchedSpaceLogo = true
    await route.fulfill({status: 200, body: ''})
  })
  await page.getByText('Baseline Second Kitchen', {exact: true}).last().click()
  await expect.poll(() => switchRequests).toBe(1)
  const customSpaceLogo = page.locator('img[alt="Custom space logo"]')
  await expect(customSpaceLogo).toHaveAttribute('src', switchedSpaceLogo)
  showSwitchedSpaceLogo = false
  await page.reload()
  await expect(page.locator('.modern-brand-lockup__wordmark')).toHaveText('tandoor')

  await page.setViewportSize({width: 390, height: 844})
  await expect(page.locator('.v-bottom-navigation')).toBeVisible()
  await expect(page.locator('.modern-brand-lockup__wordmark')).toHaveText('tandoor')
  await capture(page, 'shell-mobile-light.png')

  await page.goto('/?print=true')
  await expect(page.locator('.v-app-bar')).toHaveCount(0)
  await expect(page.locator('.v-bottom-navigation')).toHaveCount(0)
})

test('custom space logo remains the selected image through appearance changes', async ({page}) => {
  const customLogo = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"%3E%3Crect width="64" height="64" rx="8" fill="%23005f73"/%3E%3Ccircle cx="32" cy="32" r="16" fill="white"/%3E%3C/svg%3E'
  let intercepted = 0
  await page.route('**/api/space/current/', async route => {
    intercepted += 1
    const response = await route.fetch()
    const space = await response.json()
    await route.fulfill({response, json: {...space, nav_logo: {
      id: 987,
      name: 'synthetic custom space logo',
      file_download: customLogo,
      preview: customLogo,
      file_size_kb: 1,
      created_at: '2027-01-01T00:00:00Z',
    }}})
  })

  await login(page)
  await page.reload()
  expect(intercepted).toBeGreaterThan(0)
  const customImage = page.locator('img[alt="Custom space logo"]')
  await expect(customImage).toBeVisible()
  await expect(customImage).toHaveAttribute('src', customLogo)
  await expect(page.locator('.modern-brand-lockup__wordmark')).toHaveCount(0)
  await capture(page, 'custom-space-logo-light.png')

  await chooseAppearance(page, 'Dark')
  await expect(customImage).toHaveAttribute('src', customLogo)
  await capture(page, 'custom-space-logo-dark.png')
  await chooseAppearance(page, 'Light')
})

test('corrected branding renders on authentication, gold navigation, and dark shell', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900})
  await page.emulateMedia({colorScheme: 'light'})
  await page.goto('/account/login')
  await expect(page.locator('.modern-brand-lockup__mark')).toBeVisible()
  await expect(page.locator('.modern-brand-lockup__wordmark')).toHaveText('tandoor')
  await expect(page.locator('.modern-brand-lockup__wordmark')).toHaveCSS('font-family', /Inter/)
  await capture(page, 'authentication-light-desktop.png')

  await login(page)
  await chooseAppearance(page, 'Light')
  const lockup = page.locator('.modern-brand-lockup')
  await expect(lockup).toHaveAttribute('data-brand-variant', 'light')
  await expect(page.locator('.v-app-bar')).toHaveCSS('background-color', 'rgb(221, 191, 134)')
  await capture(page, 'shell-light-gold-navigation-desktop.png')

  await page.locator('.v-app-bar .v-avatar').click()
  await page.getByText('About and legal information', {exact: true}).last().click()
  await capture(page, 'about-light-gold-navigation-desktop.png')
  await page.getByRole('button', {name: 'Close', exact: true}).click()

  await page.route('**/api/space/current/', async route => {
    const response = await route.fetch()
    const space = await response.json()
    await route.fulfill({response, json: {...space, nav_bg_color: '#1D221E'}})
  })
  await page.reload()
  await expect(lockup).toHaveAttribute('data-brand-variant', 'dark')
  await chooseAppearance(page, 'Dark')
  await expect(lockup).toHaveAttribute('data-brand-variant', 'dark')
  const darkMarkSource = await lockup.locator('img').getAttribute('src')
  expect(decodeURIComponent(darkMarkSource ?? '')).toContain('#A4CDA9')
  await capture(page, 'shell-dark-desktop.png')

  await page.locator('.v-app-bar .v-avatar').click()
  await page.getByText('About and legal information', {exact: true}).last().click()
  await capture(page, 'about-dark-desktop.png')
  await page.unroute('**/api/space/current/')
  await chooseAppearance(page, 'Light')
  await page.reload()
  await expect(lockup).toHaveAttribute('data-brand-variant', 'light')
})
