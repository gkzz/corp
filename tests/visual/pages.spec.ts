import { expect, test } from '@playwright/test'
import { demo, openPage } from '../site'

for (const path of demo.paths) {
  const widths = [375, 1280]
  if (path === 'about/') widths.push(608)
  if (path === 'services/') widths.push(864)

  for (const width of widths) {
    const name = (path || 'home').replace(/\/$/, '').replaceAll('/', '-')
    test(`${name} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await openPage(page, demo, path)
      // Stabilize Hugo's now.Year without changing the published HTML.
      await page.locator('footer .copyright span').first().evaluate(el => {
        el.textContent = el.textContent?.replace(/^© \d{4}/, '© 2026') ?? ''
      })
      await expect(page).toHaveScreenshot(`${name}-${width}.png`, { fullPage: true })
    })
  }
}
