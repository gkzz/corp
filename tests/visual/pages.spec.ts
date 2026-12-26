import { expect, test } from '@playwright/test'
import { openPage, sites } from '../site'

for (const site of sites) {
  test.describe(`On the ${site.id} site`, () => {
    test.use({ locale: site.locale })
    for (const [path, widths] of Object.entries(site.visual)) {
      const name = (path || 'home').replace(/\/$/, '').replaceAll('/', '-')
      for (const width of widths) {
        test(`the layout of /${path} matches the baseline at ${width} px`, async ({ page }) => {
          await page.setViewportSize({ width, height: 800 })
          await openPage(page, site, path)
          // Stabilize Hugo's now.Year without changing the published HTML.
          await page.locator('footer .copyright span').first().evaluate(el => {
            el.textContent = el.textContent?.replace(/^© \d{4}/, '© 2026') ?? ''
          })
          await expect(page).toHaveScreenshot([site.id, `${name}-${width}.png`], { fullPage: true })
        })
      }
    }
  })
}
