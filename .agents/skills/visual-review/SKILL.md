---
name: visual-review
description: Review Corp layout changes and Playwright screenshot differences before accepting new baselines.
---

Read the test tasks in mise.toml and the Docker mounts in tests/playwright.sh.
Use the repository's test:install task for a fresh checkout, then run the
test:visual task. Inspect expected, actual and diff images in
test-results/playwright/ before running another suite, which clears results.

Check navigation wrapping, text clipping, focus visibility and Japanese glyphs.
Compare mobile and desktop pages and the company and service breakpoints.
Report affected pages, viewport widths and any regressions.

For intentional design changes, use test:visual:update after confirming the
expected appearance. Review every changed PNG and run the check task with
read-only baselines. Keep the published HTML independent of test settings.
