import { readdirSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { consumer, demo, localFile, openPage } from '../site'

for (const site of [demo, consumer]) {
  test.describe(site.base, () => {
    const pages = readdirSync(site.root, { recursive: true, encoding: 'utf8' })
      .filter(file => file.endsWith('.html'))
      .map(file => file.replace(/(^|\/)index\.html$/, '$1'))

    test('page inventory', () => {
      expect(pages).toEqual(expect.arrayContaining(site.paths))
      if (site === consumer) expect(pages).toHaveLength(site.paths.length)
    })

    for (const path of pages) {
      test(path || 'home', async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 800 })
        await openPage(page, site, path)
        await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', site.base + path)
        const skip = page.locator('a[href="#main"]')
        await expect(skip).toHaveText(site.skip)
        await expect(page.locator('main#main')).toHaveCount(1)
        await page.keyboard.press('Tab')
        await expect(skip).toBeFocused()
        await expect(skip).toBeInViewport()
        await page.keyboard.press('Enter')
        await expect(page).toHaveURL(site.base + path + '#main')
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
          if (url.host === new URL(site.base).host) localFile(site, url)
        }
        expect(links.filter(link => link.cta).map(link => link.href))
          .toEqual(site === demo ? [site.base + 'contact/'] : [])
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
        if (site === consumer) {
          if (!path) await expect(page.locator('h1')).toHaveText('Acme')
          expect(await page.content()).not.toMatch(/noindex|試験公開|Software &amp; Engineering/)
        } else {
          await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex')
        }
      })
    }
  })
}
