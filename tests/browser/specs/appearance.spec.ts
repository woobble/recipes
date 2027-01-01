import {mkdir, writeFile} from 'node:fs/promises'
import path from 'node:path'
import {expect, test} from '@playwright/test'

const users = {
  admin: {username: 'goal01-admin', password: 'baseline-test-password'},
  member: {username: 'goal01-member', password: 'baseline-test-password'},
}

async function login(page, user = users.admin) {
  await page.goto('/account/login')
  await page.getByLabel('Username').fill(user.username)
  await page.getByLabel('Password').fill(user.password)
  const responsePromise = page.waitForResponse(response =>
    response.request().method() === 'POST' && response.url().includes('/_allauth/browser/v1/auth/login'))
  await page.getByRole('button', {name: 'Login', exact: true}).click()
  expect((await responsePromise).status()).toBe(200)
  await expect(page.locator('#app .v-application')).toBeVisible()
}

async function selectAppearance(page, mode: 'Light' | 'Dark' | 'System') {
  await page.goto('/settings/cosmetic')
  const radio = page.getByRole('radio', {name: mode, exact: true})
  await radio.check()
  const saveResponse = page.waitForResponse(response =>
    response.request().method() === 'PATCH' && response.url().includes('/api/user-preference/'))
  await page.getByRole('button', {name: 'Save', exact: true}).first().click()
  await saveResponse
  await expect(radio).toBeChecked()
}

async function expectEffectiveAppearance(page, mode: 'light' | 'dark') {
  await expect(page.locator('#app .v-application')).toHaveClass(new RegExp(`v-theme--${mode}`))
  await expect(page.locator('html')).toHaveAttribute('data-appearance', mode)
}

async function logout(page) {
  await page.goto('/')
  await page.locator('.v-app-bar .v-avatar').click()
  const responsePromise = page.waitForResponse(response =>
    response.request().method() === 'DELETE' && response.url().includes('/_allauth/browser/v1/auth/session'))
  await page.getByText('Logout', {exact: true}).click()
  await responsePromise
  await expect(page).toHaveURL(/\/account\/login/)
}

test('explicit Light and Dark remain server-backed and ignore OS changes', async ({page}) => {
  await page.emulateMedia({colorScheme: 'dark'})
  await login(page)
  await selectAppearance(page, 'Light')
  await expectEffectiveAppearance(page, 'light')

  const serverThemes: string[] = []
  page.on('request', request => {
    if (request.method() === 'PATCH' && request.url().includes('/api/user-preference/')) {
      serverThemes.push(request.postDataJSON()?.theme)
    }
  })

  await selectAppearance(page, 'Dark')
  await expectEffectiveAppearance(page, 'dark')
  await page.emulateMedia({colorScheme: 'light'})
  await expectEffectiveAppearance(page, 'dark')
  await page.reload()
  await expectEffectiveAppearance(page, 'dark')
  await expect(page.getByRole('radio', {name: 'Dark', exact: true})).toBeChecked()

  await selectAppearance(page, 'Light')
  await expectEffectiveAppearance(page, 'light')
  await page.emulateMedia({colorScheme: 'dark'})
  await expectEffectiveAppearance(page, 'light')
  expect(serverThemes).toContain('TANDOOR_DARK')
  expect(serverThemes).toContain('TANDOOR')
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('TANDOOR_DEVICE_SETTINGS') ?? '{}').appearance)).toBeUndefined()
})

test('System follows live OS changes, persists, and never sends an unsupported enum', async ({page}) => {
  await page.emulateMedia({colorScheme: 'light'})
  await login(page)
  let savedServerTheme: unknown
  page.on('request', request => {
    if (request.method() === 'PATCH' && request.url().includes('/api/user-preference/')) {
      savedServerTheme = request.postDataJSON()?.theme
    }
  })

  await selectAppearance(page, 'System')
  await expectEffectiveAppearance(page, 'light')
  expect(savedServerTheme).not.toBe('SYSTEM')
  expect(savedServerTheme).not.toBe('system')
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('TANDOOR_DEVICE_SETTINGS') ?? '{}').appearance)).toBe('system')

  await page.emulateMedia({colorScheme: 'dark'})
  await expectEffectiveAppearance(page, 'dark')
  await expect(page.getByRole('radio', {name: 'System', exact: true})).toBeChecked()
  await page.reload()
  await expectEffectiveAppearance(page, 'dark')
  await expect(page.getByRole('radio', {name: 'System', exact: true})).toBeChecked()
  await page.emulateMedia({colorScheme: 'light'})
  await expectEffectiveAppearance(page, 'light')
})

test('cached System initializes before the SPA and retains other device settings', async ({page}) => {
  await page.addInitScript(() => {
    localStorage.setItem('TANDOOR_DEVICE_SETTINGS', JSON.stringify({appearance: 'system', shopping_show_debug: true}))
  })
  await page.emulateMedia({colorScheme: 'dark'})
  await page.goto('/account/login', {waitUntil: 'domcontentloaded'})
  await expect(page.locator('html')).toHaveAttribute('data-appearance', 'dark')
  await login(page)
  await page.goto('/settings/cosmetic')
  await expect(page.getByRole('radio', {name: 'System', exact: true})).toBeChecked()
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('TANDOOR_DEVICE_SETTINGS') ?? '{}').shopping_show_debug)).toBe(true)

  await page.goto('/docs/markdown/')
  await expect(page.getByRole('heading', {name: 'Markdown Info'})).toBeVisible()
  await expect(page.locator('body')).toHaveClass(/modern-ui-legacy/)
  await expect(page.locator('html')).toHaveAttribute('data-appearance', 'dark')
  expect(await page.locator('body').evaluate(el => getComputedStyle(el).fontFamily)).toContain('Inter')
})

test('a genuinely unset server appearance resolves to System', async ({page}) => {
  let unsetPreferenceWasServed = false
  await page.route('**/*', async route => {
    if (route.request().resourceType() !== 'document') return route.continue()
    const response = await route.fetch()
    const html = (await response.text()).replace(/data-server-theme="[^"]+"/, 'data-server-theme="system"')
    await route.fulfill({response, body: html})
  })
  await page.route(/\/api\/user-preference\//, async route => {
    if (route.request().method() !== 'GET') return route.continue()
    const response = await route.fetch()
    if (!response.ok()) return route.fulfill({response})
    const preferences = await response.json()
    if (Array.isArray(preferences)) {
      for (const preference of preferences) preference.theme = null
      unsetPreferenceWasServed = preferences.length > 0
      return route.fulfill({response, json: preferences})
    }
    if (Array.isArray(preferences.results)) {
      for (const preference of preferences.results) preference.theme = null
      unsetPreferenceWasServed = preferences.results.length > 0
      return route.fulfill({response, json: preferences})
    }
    return route.fulfill({response})
  })
  await login(page)
  await page.goto('/settings/cosmetic')
  expect(unsetPreferenceWasServed).toBe(true)
  await expect(page.getByRole('radio', {name: 'System', exact: true})).toBeChecked()
})

test('failed explicit appearance saves preserve the previous local and server choices', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('TANDOOR_DEVICE_SETTINGS', JSON.stringify({appearance: 'system'})))
  await page.emulateMedia({colorScheme: 'dark'})
  await login(page)
  await expectEffectiveAppearance(page, 'dark')
  await page.route(/\/api\/user-preference\/[^/]+\/$/, route =>
    route.request().method() === 'PATCH'
      ? route.fulfill({status: 500, contentType: 'application/json', body: JSON.stringify({detail: 'test save failure'})})
      : route.continue())
  await page.goto('/settings/cosmetic')
  await page.getByRole('radio', {name: 'Dark', exact: true}).check()
  await page.getByRole('button', {name: 'Save', exact: true}).first().click()
  await expect(page.getByRole('radio', {name: 'System', exact: true})).toBeChecked()
  await expectEffectiveAppearance(page, 'dark')
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('TANDOOR_DEVICE_SETTINGS') ?? '{}').appearance)).toBe('system')
})

test('System persists across account changes and print mode remains light', async ({page}) => {
  await page.emulateMedia({colorScheme: 'dark'})
  await login(page)
  await selectAppearance(page, 'System')
  await logout(page)
  await login(page, users.member)
  await expectEffectiveAppearance(page, 'dark')
  await expect(page.getByRole('link', {name: 'Database', exact: true})).toBeVisible()

  await page.goto('/recipe/1?print=true')
  await expectEffectiveAppearance(page, 'light')
  await page.goto('/settings/cosmetic')
  await expect(page.getByRole('radio', {name: 'System', exact: true})).toBeChecked()
})

test('reduced-motion preference limits application transitions', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'})
  await login(page)
  const transitionDuration = await page.locator('.v-btn').first().evaluate(element =>
    getComputedStyle(element).transitionDuration.split(',')[0].trim())
  expect(parseFloat(transitionDuration)).toBeLessThan(0.001)
})

test('rendered palette and component geometry meet the design targets', async ({page}) => {
  await login(page)
  await page.goto('/settings/cosmetic')
  const renderedChecks = []

  for (const mode of ['Light', 'Dark'] as const) {
    await page.getByRole('radio', {name: mode, exact: true}).check()
    await page.getByRole('button', {name: 'Save', exact: true}).first().click()
    await expectEffectiveAppearance(page, mode.toLowerCase() as 'light' | 'dark')
    const notification = page.locator('.v-snackbar').filter({hasText: 'Updated'}).first()
    await expect(notification).toBeVisible()

    const metrics = await page.evaluate(() => {
      const rgb = (value: string) => {
        const parts = value.match(/[\d.]+/g)?.slice(0, 3).map(Number)
        if (!parts || parts.length !== 3) throw new Error(`Not an RGB color: ${value}`)
        return parts
      }
      const luminance = (value: string) => {
        const channels = rgb(value).map(channel => {
          const normalized = channel / 255
          return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4
        })
        return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
      }
      const contrast = (foreground: string, background: string) => {
        const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a)
        return (values[0] + 0.05) / (values[1] + 0.05)
      }
      const app = document.querySelector<HTMLElement>('.v-application')!
      const heading = document.querySelector<HTMLElement>('.v-application .text-h6')!
      const save = [...document.querySelectorAll<HTMLElement>('.v-application .v-btn')]
        .find(button => button.textContent?.trim() === 'Save')!
      const card = document.createElement('div')
      card.className = 'v-card rounded-modern-card'
      app.append(card)
      const appBackground = getComputedStyle(app).backgroundColor
      const appStyle = getComputedStyle(app)
      const buttonStyle = getComputedStyle(save)
      const overlay = save.querySelector<HTMLElement>('.v-btn__overlay')
      const snackbar = document.querySelector<HTMLElement>('.v-snackbar')
      const snackbarSurface = snackbar?.querySelector<HTMLElement>('.v-snackbar__wrapper') ?? snackbar
      const snackbarText = snackbar?.querySelector<HTMLElement>('h3, .v-snackbar__content') ?? snackbar
      const themeAncestors = []
      for (let element: HTMLElement | null = save; element; element = element.parentElement) {
        const themeClass = [...element.classList].find(name => name.startsWith('v-theme--'))
        if (themeClass) {
          const style = getComputedStyle(element)
          themeAncestors.push({themeClass, success: style.getPropertyValue('--v-theme-success').trim(), onSuccess: style.getPropertyValue('--v-theme-on-success').trim()})
        }
      }
      const cardRadius = parseFloat(getComputedStyle(card).borderTopLeftRadius)
      card.remove()
      return {
        themeClass: app.className,
        saveClass: save.className,
        themeAncestors,
        successToken: appStyle.getPropertyValue('--v-theme-success').trim(),
        onSuccessToken: appStyle.getPropertyValue('--v-theme-on-success').trim(),
        textContrast: contrast(getComputedStyle(heading).color, appBackground),
        actionColor: buttonStyle.color,
        actionBackground: buttonStyle.backgroundColor,
        actionContrast: contrast(buttonStyle.color, buttonStyle.backgroundColor),
        overlayOpacity: overlay ? getComputedStyle(overlay).opacity : null,
        notificationColor: snackbarText ? getComputedStyle(snackbarText).color : null,
        notificationBackground: snackbarSurface ? getComputedStyle(snackbarSurface).backgroundColor : null,
        notificationContrast: snackbarText && snackbarSurface
          ? contrast(getComputedStyle(snackbarText).color, getComputedStyle(snackbarSurface).backgroundColor)
          : null,
        buttonRadius: parseFloat(buttonStyle.borderTopLeftRadius),
        cardRadius,
      }
    })

    expect(metrics.textContrast).toBeGreaterThanOrEqual(4.5)
    expect(metrics.actionContrast, JSON.stringify(metrics)).toBeGreaterThanOrEqual(4.5)
    expect(metrics.notificationContrast, JSON.stringify(metrics)).toBeGreaterThanOrEqual(4.5)
    expect(metrics.buttonRadius).toBe(8)
    expect(metrics.cardRadius).toBe(12)
    renderedChecks.push({mode, ...metrics})
    // The success message is 1.5 seconds long, but Vuetify can keep the first
    // item visible while queued update messages and its leave transition run.
    await expect(notification).toBeHidden({timeout: 8_000})
  }

  const artifactDir = process.env.UI_ARTIFACT_DIR ?? '/tmp/recipes-goal01-browser-artifacts'
  await mkdir(artifactDir, {recursive: true})
  await writeFile(path.join(artifactDir, 'appearance-contrast.json'), JSON.stringify({
    browser: 'Playwright Chromium',
    viewport: page.viewportSize(),
    checks: renderedChecks,
  }, null, 2))
})
