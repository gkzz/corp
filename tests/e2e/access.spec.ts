import { expect, test } from '@playwright/test'
import { office, salon, openPage, pageURL } from '../site'

for (const site of [office, salon]) {
  test(`${site.id} loads the example map only on request`, async ({ page }) => {
    const requests: URL[] = []
    page.on('request', request => {
      const url = new URL(request.url())
      if (url.hostname === 'www.google.com') requests.push(url)
    })
    await openPage(page, site, site === office ? 'about/' : 'studio/')
    await page.getByRole('link', { name: 'アクセスを見る' }).click()
    await expect(page).toHaveURL(pageURL(site, 'access/'))
    await expect(page.getByText(/東京駅周辺の表示例/)).toBeVisible()
    const frame = page.frameLocator('iframe[title="東京駅周辺の地図"]')
    const show = frame.getByRole('link', { name: 'Google マップを表示' })
    await expect(show).toBeVisible()
    expect(requests).toHaveLength(0)
    await page.route('https://www.google.com/maps?*', route =>
      route.fulfill({ contentType: 'text/html', body: '<p>Map loaded</p>' }))
    await show.click()
    await expect(frame.getByText('Map loaded')).toBeVisible()
    expect(requests).toHaveLength(1)
    expect(requests[0].searchParams.get('ll')).toBe('35.6812,139.7671')
    expect(requests[0].searchParams.get('output')).toBe('embed')
  })
}
