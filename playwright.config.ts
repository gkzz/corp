import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  workers: 2,
  outputDir: 'test-results/playwright',
  reporter: 'list',
  updateSnapshots: 'none',
  snapshotPathTemplate: '{testDir}/visual/snapshots/{arg}{ext}',
  use: {
    browserName: 'chromium',
    locale: 'ja-JP',
    timezoneId: 'Asia/Tokyo',
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  },
  expect: {
    toHaveScreenshot: { animations: 'disabled', maxDiffPixels: 0 },
  },
})
