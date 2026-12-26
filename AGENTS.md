# Repository instructions

- Keep the theme static and build it with the pinned Hugo Extended version in `mise.toml`.
- Keep shared layouts and assets at the root. Each demo owns its content and settings. The corporate demo uses `exampleSite/content/` and `exampleSite/hugo.toml`.
- Use the local module replacement in `exampleSite/go.mod`. Never copy theme templates into the demo.
- Keep layouts accessible and responsive. Prefer Hugo templates, CSS and inline SVG over new dependencies.
- Keep sample company information clearly marked until the owner replaces it.
- Run `mise run check` after changing site content, templates or build settings. This verifies Hugo Extended and builds both sites. Keep generated HTML and link assertions in Playwright integration tests.
- After `mise run test:install`, use `mise run test` for both build and browser checks. Use `test:integration`, `test:e2e` or `test:visual` with `mise run` for a focused run. Keep browser interactions in `tests/e2e/`.
- For each new demo, build it in `test:prepare`, mount its output read-only in `tests/playwright.sh` and register a unique ID, expectations and visual targets in `tests/site.ts`.
- Run `mise run test:install` and `mise run test:browser` for browser checks. Only update baselines intentionally with `mise run test:visual:update`. Review the PNGs under `tests/visual/snapshots/<site-id>/` and rerun the browser checks.
- Renovate manages tool updates. Review the Hugo version reported by `vee diff` on pull requests.
- Do not add analytics, contact forms or third-party assets without an explicit request.
- Keep the demo local. CI checks the build without publishing it.
