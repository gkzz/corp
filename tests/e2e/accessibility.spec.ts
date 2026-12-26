import { expect, test } from '@playwright/test'
import { openPage, pageURL, sitePages, sites } from '../site'

for (const site of sites) {
  test.describe(`Accessibility on the ${site.id} site`, () => {
    test.use({ locale: site.locale })

    for (const width of [320, 1280]) {
      for (const path of width === 320 ? sitePages(site) : ['']) {
        test(`at ${width} px, /${path} supports keyboard skip navigation`, async ({ page }) => {
          await page.setViewportSize({ width, height: width === 320 ? 800 : 720 })
          await openPage(page, site, path)

          const skip = page.getByRole('link', { name: site.skip, exact: true })
          await expect(page.locator('main#main')).toBeVisible()
          await page.keyboard.press('Tab')
          await expect(skip).toBeFocused()
          await expect(skip).toBeInViewport()
          await page.keyboard.press('Enter')
          await expect(page).toHaveURL(pageURL(site, path) + '#main')
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
        })
      }
    }
  })
}
