import { expect, test } from '@playwright/test'
import { professional, openPage, pageURL } from '../site'

test.describe('On the professional site at 375 px', () => {
  test.use({ locale: professional.locale, viewport: { width: 375, height: 800 }, isMobile: true, hasTouch: true })

  test('visitors can open each section and tap the brand to return home', async ({ page }) => {
    await openPage(page, professional, '')
    const header = page.getByRole('banner')
    for (const [name, path] of [
      ['事務所紹介', 'about/'],
      ['取扱業務', 'services/'],
      ['ご相談', 'contact/'],
    ]) {
      await test.step(`Open ${name}, check the current section and return home`, async () => {
        await header.getByRole('link', { name, exact: true }).tap()
        await expect(page).toHaveURL(pageURL(professional, path))
        await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
        await expect(header.locator('a[aria-current=true]')).toHaveText(name)
        await header.getByRole('link', { name: professional.title }).tap()
        await expect(page).toHaveURL(professional.baseURL)
      })
    }
  })
})

test('Keyboard users can reach the contact page from home via services', async ({ page }) => {
  await openPage(page, professional, '')
  const skip = page.getByRole('link', { name: professional.skip, exact: true })
  for (const [name, path] of [
    ['取扱業務を見る', 'services/'],
    ['ご相談', 'contact/'],
  ]) {
    await test.step(`Skip the header and follow the ${name} link using Tab and Enter`, async () => {
      await page.keyboard.press('Tab')
      await expect(skip).toBeFocused()
      await page.keyboard.press('Enter')
      await page.keyboard.press('Tab')
      await expect(page.getByRole('main').getByRole('link', { name })).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(pageURL(professional, path))
    })
  }
})
