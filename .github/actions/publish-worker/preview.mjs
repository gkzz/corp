import { execFileSync } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { join } from 'node:path'

const { GITHUB_ACTION_PATH, PREVIEW_NAME, GITHUB_OUTPUT, GITHUB_STEP_SUMMARY } = process.env
const wrangler = join(GITHUB_ACTION_PATH, 'node_modules/.bin/wrangler')
const result = execFileSync(wrangler, [
  'preview', '--config', 'wrangler.jsonc', '--name', PREVIEW_NAME, '--json',
], { cwd: process.env.GITHUB_WORKSPACE, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })

function previewURL(urls) {
  if (!Array.isArray(urls)) return
  for (const value of urls) {
    if (typeof value !== 'string' || !/^https:\/\/[^/\\\s?#]/i.test(value) || /[\r\n]/.test(value)) continue
    const url = URL.parse(value)
    if (url?.hostname && !url.username && !url.password) return url.href
  }
}

// Wrangler --json uses preview.urls on stdout. Only the structured output file uses preview_urls.
const url = previewURL(JSON.parse(result).preview?.urls)
if (!url) {
  console.error('::error::No valid HTTPS Preview URL returned. Check that Preview URLs are enabled for this Worker.')
  process.exit(1)
}
appendFileSync(GITHUB_OUTPUT, `url=${url}\n`)
appendFileSync(GITHUB_STEP_SUMMARY, `[Open ${PREVIEW_NAME}](<${url}>)\n`)
