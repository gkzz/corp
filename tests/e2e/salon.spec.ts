import { expect, test } from '@playwright/test'
import { openPage, pageURL, salon } from '../site'

test.use({ locale: salon.locale, viewport: { width: 375, height: 800 }, isMobile: true, hasTouch: true })

test('Salon visitors can check the menu and find the booking notice', async ({ page }) => {
  await openPage(page, salon, '')
  await page.getByRole('link', { name: 'メニューと料金' }).tap()
  await expect(page).toHaveURL(pageURL(salon, 'menu/'))
  await expect(page.getByText('¥5,500', { exact: true })).toBeVisible()
  await page.getByRole('main').getByRole('link', { name: 'ご予約' }).tap()
  await expect(page).toHaveURL(pageURL(salon, 'reserve/'))
  await expect(page.getByText(/実際の予約は受け付けていません/)).toBeVisible()
})
