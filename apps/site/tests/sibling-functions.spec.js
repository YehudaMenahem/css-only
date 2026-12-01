import { expect, test } from '@playwright/test'

function delayMs(value) {
  const amount = Number.parseFloat(value)
  return value.trim().endsWith('ms') ? amount : amount * 1000
}

async function staggerDelays(list) {
  const values = await list
    .locator('.sibling-stagger-item')
    .evaluateAll((elements) =>
      elements.map(
        (element) => element.ownerDocument.defaultView.getComputedStyle(element).animationDelay
      )
    )
  return values.map((value) => Math.round(delayMs(value)))
}

async function circleLayout(list) {
  return list.evaluate((element) => {
    const box = element.getBoundingClientRect()
    const centerX = box.left + box.width / 2
    const centerY = box.top + box.height / 2
    const items = [...element.querySelectorAll('.sibling-ring-item')].map((item) => {
      const itemBox = item.getBoundingClientRect()
      return {
        x: itemBox.left + itemBox.width / 2,
        y: itemBox.top + itemBox.height / 2,
      }
    })
    const radii = items.map((item) => Math.hypot(item.x - centerX, item.y - centerY))
    const mean = radii.reduce((sum, radius) => sum + radius, 0) / radii.length
    const xs = items.map((item) => item.x)
    const ys = items.map((item) => item.y)
    return {
      mean,
      radiusSpread: Math.max(...radii) - Math.min(...radii),
      xSpread: Math.max(...xs) - Math.min(...xs),
      ySpread: Math.max(...ys) - Math.min(...ys),
      firstIsAboveCenter: items[0].y < centerY,
    }
  })
}

test('sibling functions page shows both demos', async ({ page }) => {
  await page.goto('/features/sibling-functions')

  await expect(page).toHaveTitle('Sibling Functions | CSS-Only Showcase')
  await expect(page.getByRole('heading', { level: 1, name: 'Sibling Functions' })).toBeVisible()
  await expect(page.getByRole('list', { name: 'JavaScript stagger' })).toBeVisible()
  await expect(page.getByRole('list', { name: 'CSS stagger' })).toBeVisible()
  await expect(page.getByRole('list', { name: 'JavaScript even widths' })).toBeVisible()
  await expect(page.getByRole('list', { name: 'CSS even widths' })).toBeVisible()
  await expect(page.getByRole('list', { name: 'JavaScript circle' })).toBeVisible()
  await expect(page.getByRole('list', { name: 'CSS circle' })).toBeVisible()
  await expect(page.getByText('Coming soon', { exact: true })).toHaveCount(0)
  await expect(page.getByText(/TODO/)).toHaveCount(0)
})

test('mapped indexes are inline and the css lists carry none', async ({ page }) => {
  await page.goto('/features/sibling-functions')

  const mapped = page.locator('.sibling-demo-js [style]')
  await expect(mapped).toHaveCount(15)
  await expect(mapped.first()).toHaveAttribute('style', /--i:\s*0/)
  await expect(mapped.first()).toHaveAttribute('style', /--n:\s*5/)

  const cssItems = page.locator('.sibling-demo-css li')
  await expect(cssItems).toHaveCount(15)
  const styles = await cssItems.evaluateAll((elements) =>
    elements.map((element) => element.getAttribute('style'))
  )
  expect(styles.every((style) => style == null)).toBe(true)
})

test('css stagger, widths, and circle match the inline index', async ({ page }) => {
  await page.goto('/features/sibling-functions')

  const expectedDelays = [0, 80, 160, 240, 320]
  const jsDelays = await staggerDelays(page.getByRole('list', { name: 'JavaScript stagger' }))
  const cssDelays = await staggerDelays(page.getByRole('list', { name: 'CSS stagger' }))
  expect(jsDelays).toEqual(expectedDelays)
  expect(cssDelays).toEqual(expectedDelays)

  for (const name of ['JavaScript even widths', 'CSS even widths']) {
    const widths = await page
      .getByRole('list', { name })
      .locator('.sibling-spread-item')
      .evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().width))
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(2)
    const labels = await page
      .getByRole('list', { name })
      .locator('.sibling-spread-item')
      .allTextContents()
    expect(new Set(labels).size).toBe(labels.length)
  }

  for (const name of ['JavaScript circle', 'CSS circle']) {
    const layout = await circleLayout(page.getByRole('list', { name }))
    expect(layout.mean).toBeGreaterThan(24)
    expect(layout.radiusSpread).toBeLessThan(8)
    expect(layout.xSpread).toBeGreaterThan(layout.mean)
    expect(layout.ySpread).toBeGreaterThan(layout.mean)
    expect(layout.firstIsAboveCenter).toBe(true)
  }
})

test('css sibling functions run without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('/features/sibling-functions')

  const delays = await staggerDelays(page.getByRole('list', { name: 'CSS stagger' }))
  expect(delays).toEqual([0, 80, 160, 240, 320])

  const styles = await page
    .locator('.sibling-demo-css li')
    .evaluateAll((elements) => elements.map((element) => element.getAttribute('style')))
  expect(styles.every((style) => style == null)).toBe(true)

  const layout = await circleLayout(page.getByRole('list', { name: 'CSS circle' }))
  expect(layout.radiusSpread).toBeLessThan(8)
  expect(layout.firstIsAboveCenter).toBe(true)

  await context.close()
})

test('reduced motion keeps the stagger still and the circle placed', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto('/features/sibling-functions')

  const cssNotes = page.getByRole('list', { name: 'CSS stagger' }).locator('.sibling-stagger-item')
  const jsNotes = page
    .getByRole('list', { name: 'JavaScript stagger' })
    .locator('.sibling-stagger-item')

  await expect(cssNotes.first()).toHaveCSS('animation-name', 'none')
  await expect(cssNotes.first()).toHaveCSS('opacity', '1')
  await expect(jsNotes.first()).toHaveCSS('animation-name', 'none')
  await expect(jsNotes.last()).toHaveCSS('opacity', '1')

  const layout = await circleLayout(page.getByRole('list', { name: 'CSS circle' }))
  expect(layout.mean).toBeGreaterThan(24)
  expect(layout.radiusSpread).toBeLessThan(8)
  expect(layout.firstIsAboveCenter).toBe(true)

  await context.close()
})

test('stylesheet keeps the sibling functions behind @supports', async ({ page }) => {
  await page.goto('/features/sibling-functions')

  const css = await page.evaluate(() => {
    const chunks = []
    for (const sheet of globalThis.document.styleSheets) {
      let rules
      try {
        rules = sheet.cssRules
      } catch {
        continue
      }
      chunks.push([...rules].map((rule) => rule.cssText).join('\n'))
    }
    return chunks.join('\n')
  })

  expect(css).toContain('sibling-index()')
  expect(css).toContain('sibling-count()')
  expect(css).toContain('@supports')
  expect(css).toContain('prefers-reduced-motion: no-preference')
  expect(css).toContain('prefers-reduced-motion: reduce')
})
