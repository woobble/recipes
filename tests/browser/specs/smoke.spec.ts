import {expect, test} from '@playwright/test'

const users = {
  admin: {username: 'goal01-admin', password: 'baseline-test-password'},
  member: {username: 'goal01-member', password: 'baseline-test-password'},
  guest: {username: 'goal01-guest', password: 'baseline-test-password'},
}

async function login(page, user = users.admin) {
  await page.goto('/account/login')
  await page.getByLabel('Username').fill(user.username)
  await page.getByLabel('Password').fill(user.password)
  const responsePromise = page.waitForResponse(response =>
    response.request().method() === 'POST' && response.url().includes('/_allauth/browser/v1/auth/login'))
  await page.getByRole('button', {name: 'Login', exact: true}).click()
  expect((await responsePromise).status()).toBe(200)
  await expect(page).toHaveURL(/\/$/)
  await expect(page.locator('#app .v-application')).toBeVisible()
  await expect(page.getByRole('link', {name: 'Database', exact: true})).toBeVisible()
}

test('login and browse the synthetic recipe library', async ({page}) => {
  await login(page)

  await page.goto('/advanced-search')
  await expect(page.getByText('Garden Noodle Bowl', {exact: true}).first()).toBeVisible()
  await expect(page.getByText('A Long Synthetic Recipe Name for Layout Regression and Narrow Screens', {exact: true}).first()).toBeVisible()
})

test('open a recipe, adjust servings, and open the editor', async ({page}) => {
  await login(page)
  await page.goto('/advanced-search')
  await page.getByText('Garden Noodle Bowl', {exact: true}).first().click()
  await expect(page).toHaveURL(/\/recipe\/\d+/)
  await expect(page.getByText('Prepare the ingredients', {exact: true})).toBeVisible()
  await expect(page.getByText('Simmer and serve', {exact: true})).toBeVisible()

  const recipeUrl = new URL(page.url())
  recipeUrl.searchParams.set('servings', '8')
  await page.goto(recipeUrl.toString())
  await expect(page.getByLabel('Servings')).toHaveValue('8.00')
  await expect(page.getByText('480', {exact: true}).first()).toBeVisible()

  await page.goto(`/edit/recipe/${recipeUrl.pathname.split('/').at(-1)}`)
  const recipeName = page.getByLabel('Name*')
  await expect(recipeName).toHaveValue('Garden Noodle Bowl')
  await recipeName.fill('Garden Noodle Bowl Baseline Edit')
  const saveResponse = page.waitForResponse(response =>
    ['PATCH', 'PUT'].includes(response.request().method()) && /\/api\/recipe\/\d+\/?/.test(response.url()))
  await page.getByRole('button', {name: 'Save', exact: true}).click()
  expect((await saveResponse).ok()).toBe(true)
  await page.goto(`/recipe/${recipeUrl.pathname.split('/').at(-1)}`)
  await expect(page.getByRole('heading', {name: 'Garden Noodle Bowl Baseline Edit', exact: true})).toBeVisible()

  // Keep the shared synthetic fixture deterministic for the later visual captures.
  await page.goto(`/edit/recipe/${recipeUrl.pathname.split('/').at(-1)}`)
  await recipeName.fill('Garden Noodle Bowl')
  const restoreResponse = page.waitForResponse(response =>
    ['PATCH', 'PUT'].includes(response.request().method()) && /\/api\/recipe\/\d+\/?/.test(response.url()))
  await page.getByRole('button', {name: 'Save', exact: true}).click()
  expect((await restoreResponse).ok()).toBe(true)
  await page.goto(`/recipe/${recipeUrl.pathname.split('/').at(-1)}`)
  await expect(page.getByRole('heading', {name: 'Garden Noodle Bowl', exact: true})).toBeVisible()
})

test('open meal planner, shopping, cookbook, pantry, and appearance settings', async ({page}) => {
  await login(page)

  for (const [path, text] of [
    ['/mealplan', /Meal.?Plan|Dinner/i],
    ['/shopping', /Shopping|Synthetic noodles/i],
    ['/books', /Baseline Favorites/i],
    ['/pantry', /Pantry|Synthetic Pantry/i],
    ['/settings/cosmetic', /Appearance|Theme|Tandoor/i],
  ] as const) {
    await page.goto(path)
    await expect(page.getByText(text).first()).toBeVisible()
  }
})

test('guest membership does not expose space administration controls', async ({page}) => {
  await login(page, users.guest)
  await page.goto('/settings/space')
  await expect(page.locator('#app .v-application')).toBeVisible()
  await expect(page.getByRole('button', {name: /save/i})).toHaveCount(0)
})

test('logout returns to the public login page', async ({page}) => {
  await login(page)
  await page.locator('.v-app-bar .v-avatar').click()
  const responsePromise = page.waitForResponse(response =>
    response.request().method() === 'DELETE' && response.url().includes('/_allauth/browser/v1/auth/session'))
  await page.getByText('Logout', {exact: true}).click()
  const logoutStatus = (await responsePromise).status()
  expect([200, 401]).toContain(logoutStatus)
  await expect(page).toHaveURL(/\/account\/login/)
  await expect(page.getByLabel('Username')).toBeVisible()
  await page.goto('/advanced-search')
  await expect(page.getByRole('link', {name: 'Database', exact: true})).toHaveCount(0)
  test.info().annotations.push({type: 'observed-logout-status', description: String(logoutStatus)})
})
