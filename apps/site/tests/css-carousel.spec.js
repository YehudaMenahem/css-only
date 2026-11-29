import { test, expect } from '@playwright/test'

test('css carousel page replaces the coming soon state', async ({ page }) => {
  await page.goto('/features/css-carousel')

  await expect(page).toHaveTitle('CSS Carousel | CSS-Only Showcase')
  await expect(page.getByRole('heading', { level: 1, name: 'CSS Carousel' })).toBeVisible()
  await expect(page.getByText('Coming soon', { exact: true })).toHaveCount(0)
  await expect(page.getByText(/TODO/)).toHaveCount(0)
  await expect(page.getByRole('list', { name: 'CSS scroll carousel' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'JavaScript carousel' })).toBeVisible()
})

test('css carousel snaps without javascript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('/features/css-carousel')

  const track = page.getByRole('list', { name: 'CSS scroll carousel' })
  await expect(track.getByText('One slide fills the frame.')).toBeVisible()
  await expect(track).toHaveCSS('scroll-snap-type', 'x mandatory')

  const before = await track.evaluate((el) => el.scrollLeft)
  await track.evaluate((el) => {
    el.scrollLeft = el.clientWidth
  })
  await expect.poll(async () => track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(before)

  await context.close()
})

function scrollButtonOpacity(track, direction) {
  return track.evaluate((el, dir) => {
    const view = el.ownerDocument.defaultView
    return view.getComputedStyle(el, '::scroll-button(' + dir + ')').opacity
  }, direction)
}

async function clickScrollForward(page, track) {
  const box = await track.boundingBox()
  await page.mouse.click(box.x + box.width - 36, box.y + box.height / 2)
}

test('keyboard and scroll controls move the css carousel', async ({ page }) => {
  await page.goto('/features/css-carousel')

  const track = page.getByRole('list', { name: 'CSS scroll carousel' })
  await track.scrollIntoViewIfNeeded()
  await expect(track).toHaveCSS('scroll-behavior', 'smooth')
  await expect.poll(() => scrollButtonOpacity(track, 'inline-start')).toBe('0.35')
  await expect.poll(() => scrollButtonOpacity(track, 'inline-end')).toBe('1')

  await track.focus()
  await page.keyboard.press('ArrowRight')
  await expect.poll(async () => track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(100)

  const beforeClick = await track.evaluate((el) => el.scrollLeft)
  await clickScrollForward(page, track)
  await expect
    .poll(async () => track.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(beforeClick + 50)

  const slide = await track.evaluate((el) => el.clientWidth)
  await track.focus()
  await expect
    .poll(async () => {
      const left = await track.evaluate((el) => el.scrollLeft)
      if (left <= slide * 2) await page.keyboard.press('ArrowRight')
      return left
    })
    .toBeGreaterThan(slide * 2)

  const active = await track.evaluate((el) => {
    const dots = el.querySelector('.carousel-slide:last-child')
    return dots.ownerDocument.defaultView.getComputedStyle(dots, '::scroll-marker').backgroundColor
  })
  expect(active).toBe('rgb(108, 196, 255)')
})

test('reduced motion removes smooth scrolling', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto('/features/css-carousel')

  const track = page.getByRole('list', { name: 'CSS scroll carousel' })
  await expect(track).toHaveCSS('scroll-behavior', 'auto')
  await expect(page.locator('.carousel-js .carousel-track')).toHaveCSS('transition-duration', '0s')

  await track.focus()
  await page.keyboard.press('ArrowRight')
  await expect.poll(async () => track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(100)

  await context.close()
})

test('scripted carousel moves after hydration and from the keyboard', async ({ page }) => {
  await page.goto('/features/css-carousel')

  const region = page.getByRole('region', { name: 'JavaScript carousel' })
  const track = region.locator('.carousel-track')
  const next = region.getByRole('button', { name: 'Next slide' })
  const previous = region.getByRole('button', { name: 'Previous slide' })

  await expect(previous).toBeDisabled()
  await expect(async () => {
    if (!(await track.getAttribute('style'))?.includes('-100%')) await next.click()
    await expect(track).toHaveAttribute('style', /translateX\(-100%\)/)
  }).toPass()
  await expect(previous).toBeEnabled()

  await region.getByRole('button', { name: 'Show Dots' }).click()
  await expect(track).toHaveAttribute('style', /translateX\(-300%\)/)

  await region.focus()
  await page.keyboard.press('ArrowLeft')
  await expect(track).toHaveAttribute('style', /translateX\(-200%\)/)
})

test('scripted carousel does not glide when motion is reduced', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto('/features/css-carousel')

  const region = page.getByRole('region', { name: 'JavaScript carousel' })
  const track = region.locator('.carousel-track')
  await expect(track).toHaveCSS('transition-duration', '0s')

  await expect(async () => {
    await region.getByRole('button', { name: 'Next slide' }).click()
    await expect(track).toHaveAttribute('style', /translateX\(-100%\)/)
  }).toPass()
  await expect(track).toHaveCSS('transition-duration', '0s')

  await context.close()
})
