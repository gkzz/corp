# Repository instructions

- Keep the theme static and build it with the pinned Hugo Extended version in `mise.toml`.
- Keep shared layouts and assets at the root. Each demo owns its content and settings. The professional services demo uses `examples/demo-1/content/` and `examples/demo-1/hugo.toml`.
- Use the local module replacement in `examples/demo-1/go.mod`. Never copy theme templates into the demo.
- Keep layouts accessible and responsive. Prefer Hugo templates, CSS and inline SVG over new dependencies.
- Keep sample company information clearly marked until the owner replaces it.
- After changing site content, templates or build settings, run `mise run build` and `mise run test`. `build` verifies Hugo Extended and builds the professional services demo. `test` prepares the consumer fixture and runs integration, E2E and visual checks. It installs pinned test dependencies when needed.
- Use `mise run test:integration`, `mise run test:e2e` or `mise run test:visual` for a focused run. Keep browser interactions in `tests/e2e/` and generated HTML, link and metadata assertions in `tests/integration/`.
- For each new demo, add its build to the hidden `test:prepare` task and register a unique ID, expectations and visual targets in `tests/site.ts`. Mount outputs outside `tests/` read-only in `tests/playwright.sh`. The wrapper already mounts `tests/` read-only.
- Only update baselines intentionally with `mise run test:visual:update`. Review the PNGs under `tests/visual/snapshots/<site-id>/` and rerun `mise run test`.
- Keep the legacy `check` task and its generated HTML validation available until the private publishing caller has migrated. Do not remove it or change its verification contract without confirming that migration.
- Renovate manages tool updates. Review the Hugo version reported by `vee diff` on pull requests.
- Do not add analytics, contact forms or third-party assets without an explicit request.
- Keep the demo local. CI checks the build without publishing it.
