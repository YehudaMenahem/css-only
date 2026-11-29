import { test, expect } from '@playwright/test'

test('home page loads', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/CSS-Only Showcase/)
})

test('blob-mode analytics stays quiet under automation and without umami', async ({ page }) => {
  const umamiHits = []
  await page.route(/umami\.is/i, (route) => {
    umamiHits.push(route.request().url())
    return route.abort()
  })

  const errors = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => {
    errors.push(error.message)
  })

  await page.goto('/')
  await expect(page.locator('.hero')).toBeVisible()
  // ChromeBlob mounts and runs trackBlobMode; under Playwright that must be a no-op.
  await expect(page.locator('.hero canvas')).toBeVisible()

  // Non-production (local Playwright) must not inject the Umami script.
  await expect(page.locator('script[src*="umami"]')).toHaveCount(0)
  await expect(page.locator('script[data-website-id]')).toHaveCount(0)

  const state = await page.evaluate(() => {
    const view = globalThis
    return {
      webdriver: view.navigator.webdriver === true,
      umamiDefined: typeof view.umami !== 'undefined',
    }
  })
  expect(state.webdriver).toBe(true)
  expect(state.umamiDefined).toBe(false)

  // Same call shape as production tracking: missing umami must not throw.
  await page.evaluate(() => {
    const view = globalThis
    const track = view.umami && view.umami.track
    if (typeof track === 'function') {
      track.call(view.umami, 'blob-mode', { mode: 'webgl' })
    }
  })

  expect(umamiHits).toEqual([])
  expect(errors).toEqual([])
})

test('homepage hero shows a chrome blob canvas without console errors', async ({ page }) => {
  const errors = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => {
    errors.push(error.message)
  })

  await page.goto('/')
  await expect(page.locator('.hero canvas')).toBeVisible()
  expect(errors).toEqual([])
})

test('ready feature cards are links and coming cards show Coming soon', async ({ page }) => {
  await page.goto('/')

  const readyCard = page.locator('.feature-card-ready').first()
  await readyCard.scrollIntoViewIfNeeded()
  await expect(readyCard).toHaveAttribute('href', /\/features\//)
  await expect(readyCard).toBeVisible()
  await expect(readyCard).toHaveCSS('opacity', '1')

  const comingCards = page.locator('.feature-card-coming')
  await comingCards.first().scrollIntoViewIfNeeded()
  await expect(comingCards.first()).toBeVisible()
  await expect(comingCards).toHaveCount(4)
  for (const card of await comingCards.all()) {
    await card.scrollIntoViewIfNeeded()
    await expect(card).toHaveAttribute('href', /\/features\//)
    await expect(card.getByText('Coming soon', { exact: true })).toBeVisible()
  }

  await expect(page.getByRole('heading', { level: 2, name: 'Coming next' })).toBeVisible()
})

test('feature card focus is visible for keyboard users', async ({ page }) => {
  await page.goto('/')

  const firstCard = page.locator('.feature-card-ready').first()
  await firstCard.scrollIntoViewIfNeeded()
  await firstCard.focus()
  await expect(firstCard).toBeFocused()

  const outlineWidth = await firstCard.evaluate((el) => {
    const styles = el.ownerDocument.defaultView.getComputedStyle(el)
    return styles.outlineWidth
  })
  const outlineStyle = await firstCard.evaluate((el) => {
    const styles = el.ownerDocument.defaultView.getComputedStyle(el)
    return styles.outlineStyle
  })
  expect(outlineStyle).not.toBe('none')
  expect(Number.parseFloat(outlineWidth)).toBeGreaterThan(0)
})

test('home feature cards do not overflow at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('/')

  const overflow = await page.locator('html').evaluate((el) => ({
    scrollWidth: el.scrollWidth,
    clientWidth: el.clientWidth,
  }))
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1)

  for (const card of await page.locator('.feature-card').all()) {
    await card.scrollIntoViewIfNeeded()
    const box = await card.boundingBox()
    expect(box).not.toBeNull()
    if (box) {
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(321)
    }
  }
})

test('home page reduced motion keeps hero and cards fully visible', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto('/')

  const title = page.locator('.hero-title')
  const subtitle = page.locator('.hero-subtitle')
  await expect(title).toBeVisible()
  await expect(subtitle).toBeVisible()
  await expect(title).toHaveCSS('opacity', '1')
  await expect(subtitle).toHaveCSS('opacity', '1')

  const cardItem = page.locator('.features-grid > li').first()
  await expect(cardItem).toHaveCSS('animation-name', 'none')
  await expect(cardItem).toHaveCSS('opacity', '1')

  const readyCard = page.locator('.feature-card-ready').first()
  await expect(readyCard).toBeVisible()
  await expect(readyCard).toHaveCSS('opacity', '1')

  await context.close()
})

test('no-WebGL: no blob is rendered and hero layout stays reserved', async () => {
  // WebGL can only be disabled with Chromium launch args, so use a dedicated browser.
  const { chromium } = await import('@playwright/test')
  const noWebgl = await chromium.launch({
    args: ['--disable-webgl', '--disable-3d-apis'],
  })
  const page = await noWebgl.newPage({ viewport: { width: 1280, height: 800 } })

  try {
    const blobChunk = page.waitForResponse(
      (response) => response.url().includes('ChromeBlob') && response.ok(),
      { timeout: 10000 }
    )
    await page.goto('http://localhost:3000/')
    await blobChunk

    const blob = page.locator('.hero-blob')
    const title = page.locator('.hero-title')
    await expect(blob).toBeVisible()
    await expect(title).toBeVisible()

    // After the client chunk mounts with WebGL unavailable, nothing is drawn.
    await expect(blob.locator('canvas')).toHaveCount(0)
    await expect(blob.locator(':scope > *')).toHaveCount(0)

    const blobBox = await blob.boundingBox()
    const titleBox = await title.boundingBox()
    expect(blobBox).not.toBeNull()
    expect(titleBox).not.toBeNull()
    if (blobBox && titleBox) {
      // Reserved square from clamp(11.25rem, 28vw, 20rem) at 1280px → 20rem = 320px
      expect(blobBox.width).toBeGreaterThanOrEqual(300)
      expect(blobBox.height).toBeGreaterThanOrEqual(300)
      expect(Math.abs(blobBox.width - blobBox.height)).toBeLessThan(2)
      // Title stays under the reserved blob space (including the -1.5rem overlap).
      expect(titleBox.y).toBeGreaterThan(blobBox.y)
      expect(titleBox.y).toBeLessThan(blobBox.y + blobBox.height)
    }
  } finally {
    await noWebgl.close()
  }
})

test('feature page code blocks collapse on mobile and copy', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/features/invoker-commands')

  const afterPanel = page.locator('.comparison-panel-after')
  const beforePanel = page.locator('.comparison-panel-before')
  const afterBox = await afterPanel.boundingBox()
  const beforeBox = await beforePanel.boundingBox()
  expect(afterBox).not.toBeNull()
  expect(beforeBox).not.toBeNull()
  if (afterBox && beforeBox) {
    expect(afterBox.y).toBeLessThan(beforeBox.y)
  }

  await expect(page.locator('.feature-lead')).toBeVisible()
  await expect(page.locator('.feature-description')).toBeHidden()

  const codeBlock = afterPanel.locator('details.code-block-mobile')
  await expect(afterPanel.locator('.code-block-desktop')).toBeHidden()
  await expect(codeBlock).toBeVisible()
  await expect(codeBlock).not.toHaveAttribute('open', '')
  await expect(codeBlock.locator('pre')).toBeHidden()

  await codeBlock.locator('summary').click()
  await expect(codeBlock).toHaveAttribute('open', '')
  await expect(codeBlock.locator('pre')).toBeVisible()

  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await codeBlock.getByRole('button', { name: 'Copy code' }).click()
  await expect(codeBlock.getByRole('button', { name: 'Copied' })).toBeVisible()
})

test('feature page code stays visible on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/features/invoker-commands')

  const desktop = page.locator('.comparison-panel-after .code-block-desktop')
  await expect(desktop).toBeVisible()
  await expect(desktop.locator('pre')).toBeVisible()
  await expect(page.locator('.comparison-panel-after .code-block-mobile')).toBeHidden()
  await expect(page.locator('.feature-description')).toBeVisible()
  await expect(page.locator('.feature-lead')).toBeHidden()
})

test('modal can be opened', async ({ page }) => {
  await page.goto('/')

  // Look for a modal trigger button
  const modalButton = page.locator('button[commandfor]').first()
  if ((await modalButton.count()) > 0) {
    await modalButton.click()

    // Check that dialog is open
    const dialog = page.locator('dialog[open]')
    await expect(dialog).toBeVisible()
  }
})

test('invoker dialog opens and closes from HTML', async ({ page }) => {
  await page.goto('/features/invoker-commands')

  const open = page.getByRole('button', { name: 'Open with HTML' })
  const dialog = page.locator('dialog#invoker-dialog')

  await open.click()
  await expect(dialog).toBeVisible()

  await dialog.locator('button[command="close"]').click()
  await expect(dialog).toBeHidden()

  await open.click()
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})

const unfinishedFeatures = [
  '/features/view-transitions',
  '/features/custom-select',
  '/features/css-carousel',
  '/features/sibling-functions',
]

for (const path of unfinishedFeatures) {
  test(`${path} shows a coming soon state`, async ({ page }) => {
    await page.goto(path)

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByText('Coming soon', { exact: true })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Back to the showcase' })).toHaveAttribute(
      'href',
      '/'
    )
    await expect(page.getByText(/TODO/)).toHaveCount(0)
  })
}

test('useState dialog opens after hydration', async ({ page }) => {
  await page.goto('/features/invoker-commands')

  const open = page.getByRole('button', { name: 'Open with JavaScript' })
  const dialog = page.locator('dialog#state-dialog')

  await expect(async () => {
    if (!(await dialog.isVisible())) await open.click()
    await expect(dialog).toBeVisible()
  }).toPass()

  await dialog.getByRole('button', { name: 'Close' }).click()
  await expect(dialog).toBeHidden()
})

test('anchored popover opens from HTML and stays on the button', async ({ page }) => {
  await page.goto('/features/anchor-positioning')

  const open = page.getByRole('button', { name: 'Open with HTML' })
  const popover = page.locator('#anchor-note')

  await open.click()
  await expect(popover).toBeVisible()

  const buttonBox = await open.boundingBox()
  const popoverBox = await popover.boundingBox()
  expect(buttonBox).not.toBeNull()
  expect(popoverBox).not.toBeNull()
  if (buttonBox && popoverBox) {
    const gap = buttonBox.y - (popoverBox.y + popoverBox.height)
    expect(gap).toBeGreaterThan(-1)
    expect(gap).toBeLessThan(24)
    const buttonCenter = buttonBox.x + buttonBox.width / 2
    const popoverCenter = popoverBox.x + popoverBox.width / 2
    expect(Math.abs(buttonCenter - popoverCenter)).toBeLessThan(24)
  }

  await page.keyboard.press('Escape')
  await expect(popover).toBeHidden()
})

test('measured popover tracks the button after hydration', async ({ page }) => {
  await page.goto('/features/anchor-positioning')

  const open = page.getByRole('button', { name: 'Open with JavaScript' })
  const popover = page.locator('#measured-note')

  await expect(async () => {
    if (!(await popover.isVisible())) await open.click()
    await expect(popover).toBeVisible()
  }).toPass()

  const buttonBox = await open.boundingBox()
  const popoverBox = await popover.boundingBox()
  expect(buttonBox).not.toBeNull()
  expect(popoverBox).not.toBeNull()
  if (buttonBox && popoverBox) {
    const gap = buttonBox.y - (popoverBox.y + popoverBox.height)
    expect(gap).toBeGreaterThan(-1)
    expect(gap).toBeLessThan(24)
  }

  await page.keyboard.press('Escape')
  await expect(popover).toBeHidden()
})

test('scroll animations page shows both demos', async ({ page }) => {
  await page.goto('/features/scroll-animations')
  await expect(page).toHaveTitle('Scroll Animations | CSS-Only Showcase')
  await expect(page.getByRole('heading', { level: 1, name: 'Scroll Animations' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'CSS scroll timeline' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'JavaScript scroll listener' })).toBeVisible()
})

test('css scroll timeline runs without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('/features/scroll-animations')

  const scroller = page.getByRole('region', { name: 'CSS scroll timeline' })
  const bar = scroller.locator('.scroll-demo-bar')
  await expect(scroller.getByText('Readable either way')).toBeVisible()

  const before = await bar.evaluate(
    (el) => el.ownerDocument.defaultView.getComputedStyle(el).transform
  )
  await scroller.evaluate((el) => {
    el.scrollTop = el.scrollHeight
  })
  await expect
    .poll(async () =>
      bar.evaluate((el) => el.ownerDocument.defaultView.getComputedStyle(el).transform)
    )
    .not.toBe(before)

  await context.close()
})

test('reduced motion keeps scroll demos still', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto('/features/scroll-animations')

  const css = page.getByRole('region', { name: 'CSS scroll timeline' })
  const card = css.locator('.scroll-demo-card').first()
  await expect(card).toHaveCSS('animation-name', 'none')
  await expect(card).toHaveCSS('opacity', '1')
  const timeline = await card.evaluate(
    (el) => el.ownerDocument.defaultView.getComputedStyle(el).animationTimeline
  )
  if (timeline.includes('view') || timeline.includes('scroll')) {
    throw new Error('reduced motion kept a scroll timeline: ' + timeline)
  }

  const transform = await card.evaluate(
    (el) => el.ownerDocument.defaultView.getComputedStyle(el).transform
  )
  await css.evaluate((el) => {
    el.scrollTop = el.scrollHeight
  })
  await expect
    .poll(async () =>
      card.evaluate((el) => el.ownerDocument.defaultView.getComputedStyle(el).transform)
    )
    .toBe(transform)

  const js = page.locator('.scroll-demo-js')
  await expect(js).toHaveAttribute('data-motion', 'reduce')
  await expect(js.locator('.scroll-demo-card').last()).toHaveCSS('opacity', '1')

  await context.close()
})

test('javascript scroll listener follows the box after hydration', async ({ page }) => {
  await page.goto('/features/scroll-animations')
  const demo = page.locator('.scroll-demo-js')
  await expect(demo).toHaveAttribute('data-motion', 'allow')

  const scroller = page.getByRole('region', { name: 'JavaScript scroll listener' })
  const bar = scroller.locator('.scroll-demo-bar')
  const before = await bar.evaluate(
    (el) => el.ownerDocument.defaultView.getComputedStyle(el).transform
  )
  await scroller.evaluate((el) => {
    el.scrollTop = el.scrollHeight
  })
  await expect
    .poll(async () =>
      bar.evaluate((el) => el.ownerDocument.defaultView.getComputedStyle(el).transform)
    )
    .not.toBe(before)
})
