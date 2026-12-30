import { readdirSync, realpathSync, statSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { expect, type Page } from '@playwright/test'

type Site = {
  id: string
  baseURL: string
  root: string
  locale: string
  requiredPages: string[]
  skip: string
  navigation: string
  title: string
  cta: string[]
  noindex: boolean
  visual: Record<string, number[]>
} & (
  | { role: 'demo'; pageTitles: Record<string, string>; heroAlt: string }
  | { role: 'consumer' }
)

export const office: Site = {
  id: 'office',
  role: 'demo',
  baseURL: 'http://localhost:1313/office/',
  root: 'dist',
  locale: 'ja-JP',
  requiredPages: ['', 'services/', 'about/', 'access/', 'contact/', 'privacy/'],
  skip: '本文へ',
  navigation: 'メイン',
  title: '福来る行政書士事務所（サンプル）',
  pageTitles: {
    'access/': 'アクセス',
    'services/': '取扱業務',
    'about/': '事務所紹介',
    'contact/': 'ご相談',
    'privacy/': '個人情報の取り扱い',
  },
  heroAlt: '庭の緑を望む木のテーブルと椅子のある相談室のイメージ',
  cta: ['contact/'],
  noindex: true,
  visual: {
    '': [375, 1280],
    'access/': [375, 1280],
    'services/': [375, 1280],
  },
}

export const salon: Site = {
  id: 'salon',
  role: 'demo',
  baseURL: 'http://localhost:1313/salon/',
  root: 'examples/salon/public',
  locale: 'ja-JP',
  requiredPages: ['', 'menu/', 'studio/', 'access/', 'reserve/'],
  skip: '本文へ',
  navigation: 'メイン',
  title: '福来る',
  pageTitles: {
    'access/': 'アクセス',
    'menu/': 'メニュー',
    'studio/': 'お店のこと',
    'reserve/': 'ご予約',
  },
  heroAlt: '日差しが入る店内の茶色いセット椅子と鏡',
  cta: ['reserve/'],
  noindex: true,
  visual: {
    '': [375, 1280],
    'access/': [375, 1280],
    'menu/': [375, 1280],
  },
}

export const sites: Site[] = [
  office,
  salon,
  {
    id: 'consumer',
    role: 'consumer',
    baseURL: 'https://example.org/client/',
    root: 'tests/fixtures/consumer/public',
    locale: 'en-US',
    requiredPages: ['', 'post/', 'categories/', 'tags/', 'tags/test/', 'news/', 'news/新着/'],
    skip: 'Skip to main content',
    navigation: 'Main',
    noindex: false,
    title: 'Acme',
    cta: [],
    visual: {},
  },
]

export function sitePages(site: Site) {
  return readdirSync(site.root, { recursive: true, encoding: 'utf8' })
    .filter(file => file.endsWith('.html'))
    .map(file => file.replace(/(^|\/)index\.html$/, '$1'))
}

// Only filesystem paths and raw paths from the site definitions need encoding.
export function pageURL(site: Site, path: string) {
  return site.baseURL + path.split('/').map(encodeURIComponent).join('/')
}

// Resolve URLs against the local build, including the site's base path.
export function localFile(site: Site, url: URL) {
  if (!url.href.startsWith(site.baseURL)) throw new Error(`Outside ${site.baseURL}: ${url}`)
  const path = decodeURIComponent(url.pathname.slice(new URL(site.baseURL).pathname.length))
  const root = realpathSync(site.root)
  const target = resolve(root, path)
  if (target !== root && !target.startsWith(root + sep)) throw new Error(`Outside build: ${target}`)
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
    if (!url.href.startsWith(site.baseURL)) return route.abort()
    await route.fulfill({ path: localFile(site, url) })
  })
  const url = pageURL(site, path)
  const response = await page.goto(url)
  expect(response?.ok()).toBe(true)
  expect(failures, 'Failed or off-site resource requests').toEqual([])
}
