import { expect, test } from '@playwright/test'
import { corporate, openPage, pageURL, sites } from '../site'

test.describe('On the corporate site at 375 px', () => {
  test.use({ locale: corporate.locale, viewport: { width: 375, height: 800 }, isMobile: true, hasTouch: true })

  test('visitors can open each section and tap the brand to return home', async ({ page }) => {
    await openPage(page, corporate, '')
    const header = page.getByRole('banner')
    for (const [name, path] of [
      ['会社紹介', 'about/'],
      ['事業内容', 'services/'],
      ['お知らせ', 'news/'],
      ['お問い合わせ', 'contact/'],
    ]) {
      await test.step(`Open ${name}, check the current section and return home`, async () => {
        await header.getByRole('link', { name, exact: true }).tap()
        await expect(page).toHaveURL(pageURL(corporate, path))
        await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
        await expect(header.locator('a[aria-current=true]')).toHaveText(name)
        await header.getByRole('link', { name: corporate.title }).tap()
        await expect(page).toHaveURL(corporate.baseURL)
      })
    }
  })
})

for (const site of sites) {
  test.describe(`On the ${site.id} home page`, () => {
    test.use({ locale: site.locale })
    test('keyboard users can skip the header and jump to the main content', async ({ page }) => {
      await openPage(page, site, '')
      const skip = page.getByRole('link', { name: site.skip, exact: true })
      await page.keyboard.press('Tab')
      await expect(skip).toBeFocused()
      await expect(skip).toBeInViewport()
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(site.baseURL + '#main')
    })
  })
}

test('Keyboard users can reach the contact page from home via services', async ({ page }) => {
  await openPage(page, corporate, '')
  const skip = page.getByRole('link', { name: corporate.skip, exact: true })
  for (const [name, path] of [
    ['事業内容を見る', 'services/'],
    ['お問い合わせ', 'contact/'],
  ]) {
    await test.step(`Skip the header and follow the ${name} link using Tab and Enter`, async () => {
      await page.keyboard.press('Tab')
      await expect(skip).toBeFocused()
      await page.keyboard.press('Enter')
      await page.keyboard.press('Tab')
      await expect(page.getByRole('main').getByRole('link', { name })).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(pageURL(corporate, path))
    })
  }
})
