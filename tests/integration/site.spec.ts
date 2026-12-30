import { expect, test, type Page } from '@playwright/test'
import { localFile, openPage, pageURL, office, salon, sitePages, sites } from '../site'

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
    test.use({ viewport: { width: 320, height: 800 } })
    const pages = sitePages(site)

    test('includes all required pages', () => {
      expect(pages).toEqual(expect.arrayContaining(site.requiredPages))
      if (site.role === 'consumer') expect(pages).toHaveLength(site.requiredPages.length)
    })

    test('rejects paths outside its build directory', () => {
      expect(() => localFile(site, new URL('../', site.baseURL))).toThrow(/Outside/)
      expect(() => localFile(site, new URL('..%2Foutside', site.baseURL))).toThrow(/Outside build/)
    })

    for (const path of pages) {
      test(`renders /${path}`, async ({ page }) => {
        await openPage(page, site, path)
        const canonical = pageURL(site, path)

        await test.step('The canonical URL and language match the site settings', async () => {
          await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', canonical)
          await expect(page.locator('html')).toHaveAttribute('lang', site.locale.split('-')[0])
        })

        await test.step('Page titles and social metadata match the site and page', async () => {
          const icon = page.locator('link[rel=icon]')
          const image = page.locator('meta[property="og:image"]')
          if (site.role === 'consumer') {
            await expect(icon).toHaveCount(0)
            await expect(page.locator('meta[property^="og:image"], meta[name^="twitter:image"], meta[name="twitter:card"]')).toHaveCount(0)
            return
          }
          const favicon = new URL('favicon.svg', site.baseURL)
          await expect(icon).toHaveAttribute('href', favicon.pathname)
          localFile(site, favicon)
          if (path) expect(site.pageTitles).toHaveProperty(path)
          const title = path ? `${site.pageTitles[path]} | ${site.title}` : site.title
          await expect(page).toHaveTitle(title)
          const og = (key: string) => page.locator(`meta[property="og:${key}"]`)
          await expect(og('url')).toHaveAttribute('content', canonical)
          await expect(og('type')).toHaveAttribute('content', 'website')
          await expect(og('site_name')).toHaveAttribute('content', site.title)
          await expect(og('title')).toHaveAttribute('content', title)
          await expect(og('description')).toHaveAttribute('content', /\S/)
          await expect(og('image:width')).toHaveAttribute('content', '1200')
          await expect(og('image:height')).toHaveAttribute('content', '630')
          await expect(og('image:alt')).toHaveAttribute('content', site.heroAlt)
          await expect(page.locator('meta[name="twitter:image:alt"]')).toHaveAttribute('content', site.heroAlt)
          const src = await image.getAttribute('content')
          expect(src).toMatch(/\/img\/[a-f0-9]{64}\.jpg$/)
          localFile(site, new URL(src!))
          await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', src!)
          await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image')
          const dimensions = await page.evaluate(async url => {
            const photo = new Image()
            photo.src = url
            await photo.decode()
            return [photo.naturalWidth, photo.naturalHeight]
          }, src!)
          expect(dimensions).toEqual([1200, 630])
        })

        await expect(page.locator('a[href="#main"]')).toHaveText(site.skip)
        await expect(page.locator('main#main')).toBeVisible()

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

        await test.step('The site uses its own indexing and content settings', async () => {
          expect(await countNoindexTags(page)).toBe(site.noindex ? 1 : 0)
          if (site.role === 'consumer') {
            if (!path) await expect(page.locator('h1')).toHaveText(site.title)
            expect(await page.content()).not.toMatch(/試験公開|福来る行政書士事務所（サンプル）/)
          }
        })
      })
    }
  })
}

test('The CDN serves the published hero and social images', async ({ page }) => {
  const site = { ...office, root: 'tests/fixtures/cdn/public' }
  const cdn = 'https://cdn.example.org/photos/'
  const images = { ...site, baseURL: cdn, root: site.root + '/img' }
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    const source = url.href.startsWith(cdn) ? images : site
    return route.fulfill({ path: localFile(source, url) })
  })
  await page.goto(site.baseURL)
  const hero = page.locator('img.hero-photo')
  await expect(hero).toHaveAttribute('src', /^https:\/\/cdn\.example\.org\/photos\/[a-f0-9]{64}\.webp$/)
  for (const candidate of (await hero.getAttribute('srcset'))!.split(',')) {
    localFile(images, new URL(candidate.trim().split(/\s+/)[0]))
  }
  const card = await page.locator('meta[property="og:image"]').getAttribute('content')
  expect(card).toMatch(/^https:\/\/cdn\.example\.org\/photos\/[a-f0-9]{64}\.jpg$/)
  localFile(images, new URL(card!))
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', card!)
})

test('Consumer colors override the theme without importing demo settings', async ({ page }) => {
  const consumer = sites.find(site => site.role === 'consumer')!
  await openPage(page, consumer, '')
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(251, 249, 247)')
  await expect(page.locator('.brand svg')).toHaveCSS('color', 'rgb(102, 51, 68)')
})

for (const site of [office, salon]) {
  test(`Custom colors override the ${site.id} preset`, async ({ page }) => {
    await openPage(page, { ...site, root: `tests/fixtures/colors/public/${site.id}` }, '')
    // An untouched color confirms that the preset itself is still loaded.
    await expect(page.locator('body')).toHaveCSS('color', site === office ? 'rgb(25, 59, 49)' : 'rgb(54, 41, 35)')
    await expect(page.locator('.main-nav .cta')).toHaveCSS('background-color', 'rgb(102, 51, 68)')
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(251, 249, 247)')
    const surface = site === office ? 'section:has(.services)' : '.hero'
    await expect(page.locator(surface)).toHaveCSS('background-color', 'rgb(245, 237, 237)')
  })

  test(`The ${site.id} demo serves both hero sizes locally`, async ({ page }) => {
    await openPage(page, site, '')
    const photo = page.locator('img.hero-photo')
    await expect(photo).toHaveAttribute('alt', /\S/)
    const candidates = await photo.evaluate((image: HTMLImageElement) => image.srcset.split(','))
    expect(candidates).toHaveLength(2)
    for (const [index, candidate] of candidates.entries()) {
      const [path, width] = candidate.trim().split(/\s+/)
      expect(width).toBe(['640w', '1280w'][index])
      localFile(site, new URL(path, site.baseURL))
    }
  })
}
