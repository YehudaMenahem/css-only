import { test, expect } from '@playwright/test'

test('custom select page replaces the coming soon state', async ({ page }) => {
  await page.goto('/features/custom-select')

  await expect(page).toHaveTitle('Custom Select | CSS-Only Showcase')
  await expect(page.getByRole('heading', { level: 1, name: 'Custom Select' })).toBeVisible()
  await expect(page.getByText('Coming soon', { exact: true })).toHaveCount(0)
  await expect(page.getByText(/TODO/)).toHaveCount(0)
  await expect(page.getByRole('combobox', { name: 'Edition' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Edition/ })).toBeVisible()
})

test('native select keeps working without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('/features/custom-select')

  const select = page.getByRole('combobox', { name: 'Edition' })
  await expect(select).toBeVisible()
  await expect(select.locator('option')).toHaveCount(4)
  await expect(select).toHaveValue('night')

  const supported = await select.evaluate((element) => {
    const view = element.ownerDocument.defaultView
    return view ? view.CSS.supports('appearance', 'base-select') : false
  })
  if (supported) {
    await expect(select).toHaveCSS('appearance', 'base-select')
  } else {
    const appearance = await select.evaluate((element) => {
      const view = element.ownerDocument.defaultView
      return view ? view.getComputedStyle(element).appearance : ''
    })
    expect(appearance).not.toBe('base-select')
  }

  await select.selectOption('weekend')
  await expect(select).toHaveValue('weekend')

  const scripted = page.getByRole('button', { name: /Edition/ })
  await scripted.click()
  await expect(page.getByRole('listbox', { name: 'Edition' })).toHaveCount(0)

  await context.close()
})

test('scripted select opens only after hydration', async ({ page }) => {
  await page.goto('/features/custom-select')

  const button = page.getByRole('button', { name: /Edition/ })
  const list = page.getByRole('listbox', { name: 'Edition' })

  await expect(async () => {
    if (!(await list.isVisible())) await button.click()
    await expect(list).toBeVisible()
  }).toPass()

  await list.getByRole('option', { name: 'Weekend' }).click()
  await expect(list).toBeHidden()
  await expect(button).toContainText('Weekend')

  await button.click()
  await expect(list).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(list).toBeHidden()
})

test('native select answers the keyboard without page script', async ({ page }) => {
  await page.goto('/features/custom-select')

  const select = page.getByRole('combobox', { name: 'Edition' })
  await select.focus()
  await page.keyboard.type('w')
  await expect(select).toHaveValue('weekend')

  await page.keyboard.press('ArrowDown')
  await expect.poll(async () => select.evaluate((element) => element.matches(':open'))).toBe(true)
  await page.keyboard.press('Escape')
  await expect.poll(async () => select.evaluate((element) => element.matches(':open'))).toBe(false)
  await expect(select).toHaveValue('weekend')
})
