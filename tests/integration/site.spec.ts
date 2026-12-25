import { readdirSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { localFile, openPage, pageURL, sites } from '../site'

for (const site of sites) {
  test.describe(site.id, () => {
    test.use({ locale: site.locale })
    const pages = readdirSync(site.root, { recursive: true, encoding: 'utf8' })
      .filter(file => file.endsWith('.html'))
      .map(file => file.replace(/(^|\/)index\.html$/, '$1'))

    test('page inventory', () => {
      expect(pages).toEqual(expect.arrayContaining(site.requiredPages))
      if (site.role === 'consumer') expect(pages).toHaveLength(site.requiredPages.length)
    })

    test('reject paths outside the build', () => {
      expect(() => localFile(site, new URL('../', site.baseURL))).toThrow(/Outside/)
      expect(() => localFile(site, new URL('..%2Foutside', site.baseURL))).toThrow(/Outside build/)
    })

    for (const path of pages) {
      test(path || 'home', async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 800 })
        await openPage(page, site, path)
        const canonical = pageURL(site, path)
        await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', canonical)
        const skip = page.locator('a[href="#main"]')
        await expect(skip).toHaveText(site.skip)
        await expect(page.locator('main#main')).toHaveCount(1)
        await page.keyboard.press('Tab')
        await expect(skip).toBeFocused()
        await expect(skip).toBeInViewport()
        await page.keyboard.press('Enter')
        await expect(page).toHaveURL(canonical + '#main')
        await expect(page.getByRole('navigation', { name: site.navigation, exact: true })).toBeVisible()
        const styles = page.locator('link[rel=stylesheet]')
        expect(await styles.count()).toBeGreaterThan(0)
        for (const style of await styles.all()) {
          localFile(site, new URL(await style.evaluate(el => (el as HTMLLinkElement).href)))
          expect(await style.evaluate(el => !!(el as HTMLLinkElement).sheet?.cssRules.length)).toBe(true)
        }
        const links = await page.locator('a[href]').evaluateAll(anchors =>
          anchors.map(a => ({ href: (a as HTMLAnchorElement).href, cta: a.classList.contains('cta') })))
        for (const { href } of links) {
          const url = new URL(href)
          if (url.host === new URL(site.baseURL).host) localFile(site, url)
        }
        expect(links.filter(link => link.cta).map(link => link.href))
          .toEqual(site.cta.map(target => pageURL(site, target)))
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
        await expect(page.locator('meta[name=robots][content~="noindex" i]')).toHaveCount(site.noindex ? 1 : 0)
        if (site.role === 'consumer') {
          if (!path) await expect(page.locator('h1')).toHaveText(site.title)
          expect(await page.content()).not.toMatch(/試験公開|Software &amp; Engineering/)
        }
      })
    }
  })
}
