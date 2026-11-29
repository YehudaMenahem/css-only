/* global window, navigator */

/**
 * Sends exactly one `blob-mode` event to Umami for the homepage hero.
 * Cookie-less, no personal data. Temporary — see docs/DECISIONS.md.
 *
 * Guards:
 * - module-level flag (survives React Strict Mode remounts)
 * - skip when `navigator.webdriver` (Playwright, Lighthouse, bots)
 * - production only (`NEXT_PUBLIC_VERCEL_ENV` or the production hostname)
 * - never throws if the script is missing, blocked, or still loading
 *
 * @param {'webgl' | 'reduced-motion' | 'no-webgl'} mode
 */
let blobModeTracked = false

export function trackBlobMode(mode) {
  if (blobModeTracked) return
  if (typeof window === 'undefined') return
  if (navigator.webdriver) return

  const vercelEnv = process.env.NEXT_PUBLIC_VERCEL_ENV
  const isProduction =
    vercelEnv === 'production' ||
    (!vercelEnv && window.location.hostname === 'css-only-two.vercel.app')
  if (!isProduction) return

  // Set before send so Strict Mode / re-renders cannot double-fire while we wait for the script.
  blobModeTracked = true

  const send = () => {
    try {
      const track = window.umami && window.umami.track
      if (typeof track === 'function') {
        track.call(window.umami, 'blob-mode', { mode })
        return true
      }
    } catch {
      // Ad blockers or a broken tracker must not affect the page.
      return true
    }
    return false
  }

  if (send()) return

  const started = Date.now()
  const id = window.setInterval(() => {
    if (send() || Date.now() - started > 8000) {
      window.clearInterval(id)
    }
  }, 100)
}
