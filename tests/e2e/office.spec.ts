import { expect, test } from '@playwright/test'
import { openPage, office } from '../site'

test('Keyboard users can open and close an office site FAQ', async ({ page }) => {
  await openPage(page, office, '')

  const faq = page.locator('main details').first()
  const summary = faq.locator('summary')
  await expect(faq).toBeVisible()
  await expect(summary).toBeVisible()
  await expect(faq).not.toHaveAttribute('open', '')

  await summary.focus()
  await page.keyboard.press('Enter')
  await expect(faq).toHaveAttribute('open', '')

  await page.keyboard.press('Space')
  await expect(faq).not.toHaveAttribute('open', '')
})
