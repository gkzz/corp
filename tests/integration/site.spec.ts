import { readdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { localFile, openPage, pageURL, sites } from '../site'

async function countNoindexTags(page: Page) {
  const contents = await page.locator('meta[name="robots" i]').evaluateAll(tags =>
    tags.map(tag => tag.getAttribute('content') ?? ''))
  return contents.filter(content => content.toLowerCase().split(/[\s,]+/).includes('noindex')).length
}

test('Only a complete noindex directive in a robots tag counts', async ({ page }) => {
  await page.setContent(`
    <meta name="description" content="noindex">
    <meta name="robots" content="noindexing">
  `)
  expect(await countNoindexTags(page)).toBe(0)

  await page.setContent('<meta name="robots" content="noindex, nofollow">')
  expect(await countNoindexTags(page)).toBe(1)

  await page.setContent(`
    <meta name="ROBOTS" content="nofollow,NOINDEX">
    <meta name="robots" content="noindex nofollow">
  `)
  expect(await countNoindexTags(page)).toBe(2)
})

for (const site of sites) {
  test.describe(`The ${site.id} site`, () => {
    test.use({ locale: site.locale })
    const pages = readdirSync(site.root, { recursive: true, encoding: 'utf8' })
      .filter(file => file.endsWith('.html'))
      .map(file => file.replace(/(^|\/)index\.html$/, '$1'))

    test('includes all required pages', () => {
      expect(pages).toEqual(expect.arrayContaining(site.requiredPages))
      if (site.role === 'consumer') expect(pages).toHaveLength(site.requiredPages.length)
    })

    test('rejects paths outside its build directory', () => {
      expect(() => localFile(site, new URL('../', site.baseURL))).toThrow(/Outside/)
      expect(() => localFile(site, new URL('..%2Foutside', site.baseURL))).toThrow(/Outside build/)
    })

    for (const path of pages) {
      test(`renders /${path} at 320 px`, async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 800 })
        await openPage(page, site, path)
        const canonical = pageURL(site, path)

        await test.step('The canonical URL and language match the site settings', async () => {
          await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', canonical)
          await expect(page.locator('html')).toHaveAttribute('lang', site.locale.split('-')[0])
        })

        await test.step('The first Tab reveals the skip link and Enter takes the reader to the main content', async () => {
          const skip = page.locator('a[href="#main"]')
          await expect(skip).toHaveText(site.skip)
          await expect(page.locator('main#main')).toBeVisible()
          await page.keyboard.press('Tab')
          await expect(skip).toBeFocused()
          await expect(skip).toBeInViewport()
          await page.keyboard.press('Enter')
          await expect(page).toHaveURL(canonical + '#main')
        })

        await test.step('The header links home, the navigation is visible and the footer names the site', async () => {
          const header = page.getByRole('banner')
          const brand = header.getByRole('link', { name: site.title, exact: true })
          await expect(brand).toHaveAttribute('href', new URL(site.baseURL).pathname)
          await expect(header.getByRole('navigation', { name: site.navigation, exact: true })).toBeVisible()
          await expect(page.getByRole('contentinfo')).toContainText(site.title)
        })

        await test.step('The browser loads the local stylesheets', async () => {
          const styles = page.locator('link[rel=stylesheet]')
          expect(await styles.count()).toBeGreaterThan(0)
          for (const style of await styles.all()) {
            localFile(site, new URL(await style.evaluate(el => (el as HTMLLinkElement).href)))
            expect(await style.evaluate(el => !!(el as HTMLLinkElement).sheet?.cssRules.length)).toBe(true)
          }
        })

        await test.step('Internal links resolve within the build and contact buttons lead to the configured pages', async () => {
          const links = await page.locator('a[href]').evaluateAll(anchors =>
            anchors.map(a => ({ href: (a as HTMLAnchorElement).href, cta: a.classList.contains('cta') })))
          for (const { href } of links) {
            const url = new URL(href)
            if (url.host === new URL(site.baseURL).host) localFile(site, url)
          }
          expect(links.filter(link => link.cta).map(link => link.href))
            .toEqual(site.cta.map(target => pageURL(site, target)))
        })

        await test.step('The page fits the screen without horizontal scrolling', async () => {
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
        })

        await test.step('The site uses its own indexing and content settings', async () => {
          expect(await countNoindexTags(page)).toBe(site.noindex ? 1 : 0)
          if (site.role === 'consumer') {
            if (!path) await expect(page.locator('h1')).toHaveText(site.title)
            expect(await page.content()).not.toMatch(/試験公開|Software &amp; Engineering/)
          }
        })
      })
    }
  })
}
