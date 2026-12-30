import { expect, test } from '@playwright/test'
import { office, salon, openPage, pageURL, sites } from '../site'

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
    const nav = page.locator('header nav a')
    await expect(nav).toHaveText(site === office
      ? ['取扱業務', '事務所紹介', 'アクセス', 'ご相談']
      : ['メニュー', 'お店のこと', 'アクセス', 'ご予約'])
    const direct = page.getByRole('link', { name: '東京駅周辺の地図を Google マップで開く' })
    const url = new URL((await direct.getAttribute('href'))!)
    expect(url.origin + url.pathname).toBe('https://www.google.com/maps/@')
    expect(url.searchParams.get('api')).toBe('1')
    expect(url.searchParams.get('map_action')).toBe('map')
    expect(url.searchParams.get('center')).toBe('35.6812,139.7671')
    expect(url.searchParams.get('zoom')).toBe('15')
    const frame = page.frameLocator('iframe[title="東京駅周辺の地図"]')
    await expect(frame.locator('html')).toHaveAttribute('lang', 'ja')
    const show = frame.getByRole('link', { name: 'Google マップを表示' })
    await expect(show).toBeVisible()
    expect(requests).toHaveLength(0)
    await page.route('https://www.google.com/maps?*', route =>
      route.fulfill({ contentType: 'text/html', body: '<p>Map loaded</p>' }))
    if (site === office) {
      await show.focus()
      await page.keyboard.press('Enter')
    } else {
      await show.click()
    }
    await expect(frame.getByText('Map loaded')).toBeVisible()
    expect(requests).toHaveLength(1)
    expect(requests[0].searchParams.get('ll')).toBe('35.6812,139.7671')
    expect(requests[0].searchParams.get('z')).toBe('15')
    expect(requests[0].searchParams.get('output')).toBe('embed')
  })
}

test('The consumer uses English labels for the optional map', async ({ page }) => {
  const consumer = sites.find(site => site.role === 'consumer')!
  await openPage(page, consumer, 'post/')
  const frame = page.frameLocator('iframe[title="Example map"]')
  await expect(frame.locator('html')).toHaveAttribute('lang', 'en')
  await expect(frame.getByRole('link', { name: 'Show Google Maps' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Open Example map in Google Maps' })).toBeVisible()
})
