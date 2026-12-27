# Developing Corp

[日本語](development.md) | English

[Back to the README](readme.en.md)

## Local preview and build

Install [mise](https://mise.jdx.dev/) and run these commands from the repository root. Stop the preview with Ctrl+C before continuing with the build. Start Docker before running the tests.

```sh
mise install
mise run dev
mise run build
mise run test
```

[mise.toml](mise.toml) pins Hugo Extended and Go. `mise run dev` serves the Japanese demo at <http://localhost:1313/demo-1/>. `mise run build` verifies Hugo Extended and builds the demo in `dist/` at the repository root with warnings treated as errors. `mise run test` prepares the demo and the independent English Hugo Modules [consumer](tests/fixtures/consumer/), installs pinned test dependencies when needed, and runs all test suites. The development and build commands do not require Node.js, pnpm, Docker or a browser. Tests require Docker.

### Demo images

Hugo converts the AI-generated office image to 640px and 1280px WebP files. The site serves them locally by default.

To serve the images from external storage, set the public image URL when building the demo.

```bash
HUGO_PARAMS_IMAGEBASEURL=https://assets.gkzz.dev/img/corp/demo-1 mise run build
```

The build does not upload images. Before publishing, copy the WebP files from `dist/img/` to the storage location matching the public image URL, keeping their filenames. Run `mise run build` to restore local image URLs.

## CI and publishing

The [Site workflow](.github/workflows/site.yml) reports `build`, `integration`, `e2e`, `visual` and `vee-diff` as separate checks. The three Playwright suites run independently, so a failure identifies its test category and does not hide the results of the other suites.

The `build` job runs `mise run check` to build the demo and check theme compatibility.

### Publishing the demo

Both `mise run check` and `mise run test` recreate `dist/`. Run the build for deployment after all tests finish.

Run `HUGO_BASEURL=https://example.org/ mise run build` to set the public URL. Without this override, Hugo uses the demo’s configured `baseURL`.

Deploy the contents of `dist/` only if the final build succeeds. You manage deployment in your own workflow. If you used the retired `publish-worker` action, replace that step with one that uploads the contents of `dist/` to your hosting provider.

## Tests

Start Docker and run all three suites together from the repository root. The first test run installs the pinned dependencies automatically.

```sh
mise run test
```

| Command | Coverage |
| --- | --- |
| `mise run test:integration` | Generated page inventory, internal links, subpaths, CSS, translations, metadata, theme defaults and demo setting isolation |
| `mise run test:e2e` | Skip links, keyboard focus, mobile navigation, horizontal overflow and the path from services to contact |
| `mise run test:visual` | Home and services pages at 375 and 1280 px |
| `mise run test:visual:update` | Intentionally update changed visual baselines |
| `mise run test` | Prepare both sites and run integration, E2E and visual tests |

The hidden `test:install` task uses pinned Node.js and pnpm versions. It installs Playwright Test with the frozen [tests lockfile](tests/pnpm-lock.yaml). The Docker tag comes from the pinned `@playwright/test` version in [tests/package.json](tests/package.json). Renovate can update that dependency independently of the optional Playwright MCP package at the repository root. CI does not install or run MCP.

Docker pulls the image on first use. During tests, Chromium has no external network access. Playwright serves requests from read-only build outputs. Normal runs also mount the screenshot baselines read-only.

Inspect screenshots, visual diffs and `trace.zip` in `test-results/playwright/` before the next run or download the CI artifact within one day. Open the trace in [Trace Viewer](https://trace.playwright.dev/) to inspect the actions and DOM snapshots leading up to a failure. For intentional layout changes, run `mise run test:visual:update`, review each changed PNG in `tests/visual/snapshots/<site-id>/`, then rerun `mise run test`.

### Adding another demo

The theme owns shared layouts, styles and translations. Each demo owns its content, images and Hugo configuration. The current professional services demo lives in `examples/demo-1/`. To cover another industry with the same tests:

1. Add its Hugo build to the hidden `test:prepare` task. In [tests/playwright.sh](tests/playwright.sh), mount any output outside `tests/` read-only.
2. Add a demo to `sites` in [tests/site.ts](tests/site.ts). Give it a unique ID, its own output path, a base URL ending in `/`, locale, labels, contact links and indexing policy. List required pages and visual targets with raw paths such as `news/新着/` and widths in pixels.
3. Create and review the new baselines with the update task above. Keep the independent consumer fixture minimal. It checks theme defaults and catches demo settings leaking into other sites.

### Optional browser checks with Codex

For a trusted checkout, [Codex](https://developers.openai.com/codex/mcp/) loads [Playwright MCP](https://github.com/microsoft/playwright-mcp) from [.codex/config.toml](.codex/config.toml). Playwright MCP requires Node.js 20 or later. Make both `node` and `pnpm` available on the Codex PATH. Install the matching Chromium build once and repeat after updating MCP.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright-mcp install-browser chromium
```

Start a new Codex session and run `mise run dev`. Ask Codex to open the local demo in Playwright at 320 and 375 px, then check the company details around 608 px and service cards around 864 px. The browser uses an isolated profile. The Hugo build does not need pnpm or a browser.
