import { realpathSync, statSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { expect, type Page } from '@playwright/test'

export const demo = {
  base: 'http://localhost:1313/corp/',
  root: 'exampleSite/public',
  paths: ['', 'about/', 'services/', 'news/', 'news/preview/', 'contact/', 'privacy/'],
  skip: '本文へ',
  navigation: 'メイン',
}

export const consumer = {
  base: 'https://example.org/client/',
  root: 'tests/fixtures/consumer/public',
  paths: ['', 'post/', 'categories/', 'tags/', 'tags/test/'],
  skip: 'Skip to main content',
  navigation: 'Main',
}

export type Site = typeof demo

// Resolve URLs against the local build, including the site's base path.
export function localFile(site: Site, url: URL) {
  if (!url.href.startsWith(site.base)) throw new Error(`Outside ${site.base}: ${url}`)
  const path = decodeURIComponent(url.pathname.slice(new URL(site.base).pathname.length))
  const root = realpathSync(site.root)
  const target = resolve(root, path)
  const file = realpathSync(statSync(target).isDirectory() ? resolve(target, 'index.html') : target)
  if (!file.startsWith(root + sep)) throw new Error(`Outside build: ${file}`)
  const stat = statSync(file)
  if (!stat.isFile() || !stat.size) throw new Error(`Missing or empty file: ${file}`)
  return file
}

export async function openPage(page: Page, site: Site, path: string) {
  const failures: string[] = []
  page.on('requestfailed', request => failures.push(request.url()))
  await page.route('**/*', async route => {
    const url = new URL(route.request().url())
    if (!url.href.startsWith(site.base)) return route.abort()
    await route.fulfill({ path: localFile(site, url) })
  })
  const url = site.base + path
  const response = await page.goto(url)
  expect(response?.ok()).toBe(true)
  expect(failures, 'Failed or off-site resource requests').toEqual([])
}
