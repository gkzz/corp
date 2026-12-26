# Corp

[日本語](README.md) | English

Corp is a reusable Hugo theme for small businesses without dedicated IT staff.
It provides shared layouts, styles and translations. [Import Corp as a Hugo
module](#installation) in your own site and keep your business details,
content and images there.

The [example site](exampleSite/) uses sample data to show the theme
and test changes. To publish your business website, build and deploy your
own Hugo project. You choose the hosting provider and configure the domain
and deployment credentials in that project.

[Preview the demo](#demo) · [Use Corp in your site](#installation) · [Develop the theme](#development)

## Design Philosophy

The website is a digital business card. Customers can find the address,
regular hours, services and contact details in one place. Business owners
use their usual social accounts for promotions, temporary closures and
recent work. They can post updates without learning Git, Hugo or TOML.

- Keep business details and links in TOML, descriptions in Markdown and
  images in the site. Share the same templates and CSS across clients.
- Link to social profiles, maps and booking services. Avoid embedded feeds
  and forms that require collecting customer data.
- Start with a small screen and keep navigation visible. Use system fonts
  and local CSS without JavaScript, CSS frameworks or Node.js dependencies.
- Serve static files over HTTPS on a custom domain. No CMS or database
  is required.

These principles guide development. The [configuration](#configuration)
section lists the settings supported today.

## Demo

Run `mise install` and `mise run dev` from the [repository root](#development) and open the Japanese
[example site](exampleSite/) at <http://localhost:1313/corp/>.
The demo uses sample company details. If you reuse its [settings](exampleSite/hugo.toml), replace the sample content and `params.footerNote`, set your own `baseURL`, and remove `params.preview = true` to omit the `noindex` directive.
CI builds and checks the demo without publishing it. The
[publishing action](#demo-publishing-action) is reserved for this demo.

### Professional services demo

Run `mise run dev:professional` and open the [fictional administrative scrivener's office](examples/professional/) at <http://localhost:1313/professional/>.
Hugo converts the AI-generated office image to 640px and 1280px WebP files. The site serves them locally by default.

To serve the images from Cloudflare R2, set the public image URL when building the demo.

```bash
HUGO_PARAMS_IMAGEBASEURL=https://assets.gkzz.dev/img/corp/professional mise run build:professional
```

The build does not upload images. Before publishing, copy the WebP files from `examples/professional/public/img/` to `img/corp/professional/` in R2, keeping their filenames. Run `mise run build:professional` to restore local image URLs.

## Installation

Use Hugo Extended and Go. In your Hugo site, run `hugo mod init example.org/site`
with your own module path if you don't have a `go.mod` yet.

Add the theme to `hugo.toml` using your own URL and title.

```toml
baseURL = "https://example.org/"
title = "Acme"

[[module.imports]]
path = "github.com/gkzz/corp"
```

From your site's root, fetch the module and start the preview.

```sh
hugo mod get github.com/gkzz/corp
hugo server
```

The [demo module](exampleSite/go.mod) uses a local replacement to test this checkout. Leave that replacement out of your own project.

## Configuration

The home page uses your site title by default. To customize it, add front
matter to `content/_index.md`.

```toml
+++
label = "Acme"
headline = ["Better tools", "for small teams"]
servicesPage = "/services"
aboutPage = "/about"
+++
```

Page references are optional. The home page reads `offerings` from the [services page](exampleSite/content/services.md) and `summary` from the [about page](exampleSite/content/about.md).

Set a positive `weight` on a page to include
it in the navigation. Only the page selected by `params.contactPage` gets
button styling, regardless of its position.

For example, add this block to `hugo.toml` if your site has [contact](exampleSite/content/contact.md) and privacy pages.
If `hugo.toml` already has a `[params]` section, add or update the keys there
instead of repeating the section header.

```toml
[params]
contactPage = "/contact"
privacyPage = "/privacy"
email = "hello@example.org"
```

Set `params.contactPage` and `params.privacyPage` to enable contact and footer
links. On a page with `contact = true`, the theme shows `params.email` or
the page's `notice` when no address is set.

The skip link and navigation label are available in English and Japanese.
To add or override translations, define `skipToContent` and `mainNavigation`
in your site’s `i18n/<language>.toml` (see [English](i18n/en.toml) and [Japanese](i18n/ja.toml)).

### Optional news

Add `newsPage = "/news"` to the home page front matter only if someone
will maintain the news section. The home page lists the three most recent posts. When adapting the [sample content](exampleSite/content/),
choose how much to keep.

- Remove `newsPage` from `content/_index.md` to hide the home page section.
- To keep a public archive without a navigation link, also remove
  `weight` from `content/news/_index.md`. Existing URLs still work.
- To stop publishing news entirely, remove `newsPage` and move
  `content/news/` outside the site. Publish a clean build and remove stale
  news pages from the server.

## Development

Install [mise](https://mise.jdx.dev/).
Run these commands from the repository root. Stop the preview with Ctrl+C before continuing with the build. Start Docker before running the tests.

```sh
mise install
mise run dev
mise run build
mise run test
```

[mise.toml](mise.toml) pins Hugo Extended and Go. `mise run build` verifies
Hugo Extended and builds the demo in `exampleSite/public/` with warnings
treated as errors. `mise run test` prepares both demos and the independent
English Hugo Modules [consumer](tests/fixtures/consumer/), installs the pinned
test dependencies when needed, and runs all test suites. The development and
build commands do not require Node.js, pnpm, Docker or a browser. Tests require
Docker.

The [Site workflow](.github/workflows/site.yml) reports `build`, `integration`, `e2e`, `visual`, `worker` and `vee-diff`
as separate checks. The three Playwright suites run independently, so a
failure identifies its test category and does not hide the results of the
other suites. All six checks are required for pull requests to `main`.

During the publishing migration, the `build` job runs `mise run check`. This task builds the demo once via `build` and runs the legacy [Python checks](tests/check.py) with Python 3.9 or later. The Playwright suites run separately.

### Tests

Start Docker and run all three suites together from the repository root.
The first test run installs the pinned dependencies automatically.

```sh
mise run test
```

| Command | Coverage |
| --- | --- |
| `mise run test:integration` | Generated page inventory, internal links, subpaths, CSS, translations, metadata, theme defaults and demo setting isolation |
| `mise run test:e2e` | Skip links, keyboard focus, mobile navigation, horizontal overflow and the path from services to contact |
| `mise run test:visual` | Demo screenshots at 375 and 1280 px, plus company at 608 px and services at 864 px |
| `mise run test:visual:update` | Intentionally update changed visual baselines |
| `mise run test` | Prepare both sites and run integration, E2E and visual tests |

The hidden `test:install` task uses pinned Node.js and pnpm versions. It installs
Playwright Test with the frozen [tests lockfile](tests/pnpm-lock.yaml). The
Docker tag comes from the pinned `@playwright/test` version in
[tests/package.json](tests/package.json). Renovate can update that dependency
independently of the optional Playwright MCP package at the repository root.
CI does not install or run MCP.

Docker pulls the image on first use. During tests, Chromium has no external
network access. Playwright serves requests from read-only build outputs.
Normal runs also mount the screenshot baselines read-only.

Inspect screenshots, visual diffs and `trace.zip` in `test-results/playwright/`
before the next run or download the CI artifact within one day. Open the
trace in [Trace Viewer](https://trace.playwright.dev/) to inspect the
actions and DOM snapshots leading up to a failure. For intentional layout changes,
run `mise run test:visual:update`, review each changed PNG in
`tests/visual/snapshots/<site-id>/`, then rerun `mise run test`.

#### Adding another demo

The theme owns shared layouts, styles and translations. Each demo owns
its content, images and Hugo configuration. The current corporate demo
lives in `exampleSite/`. To cover another industry with the same tests:

1. Add its Hugo build to the hidden `test:prepare` task. In
   [tests/playwright.sh](tests/playwright.sh), mount any output outside `tests/`
   read-only.
2. Add a demo to `sites` in [tests/site.ts](tests/site.ts). Give it a
   unique ID, its own output path, a base URL ending in `/`, locale,
   labels, contact links and indexing policy. List required pages and
   visual targets with raw paths such as `news/新着/` and widths in pixels.
3. Create and review the new baselines with the update task above.
   Keep the independent consumer fixture minimal. It checks theme defaults
   and catches demo settings leaking into other sites.

### Optional browser checks with Codex

For a trusted checkout, [Codex](https://developers.openai.com/codex/mcp/)
loads [Playwright MCP](https://github.com/microsoft/playwright-mcp) from
[.codex/config.toml](.codex/config.toml). Playwright MCP requires Node.js
20 or later. Make both `node` and `pnpm` available on the Codex PATH.
Install the matching Chromium build once and repeat after updating MCP.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright-mcp install-browser chromium
```

Start a new Codex session and run `mise run dev`. Ask Codex to open the
local demo in Playwright at 320 and 375 px, then check the company details
around 608 px and service cards around 864 px. The browser uses an isolated
profile. The Hugo build does not need pnpm or a browser.

### Publishing tools for maintainers

Theme users can skip these tools. To work on the demo publishing action,
install Node.js 22.19.0 or later and the exact pnpm version specified by
`packageManager` in the [action manifest](.github/actions/publish-worker/package.json).
Both tasks check the active pnpm version before installing dependencies.

- Run `mise run worker:lock` after editing the action manifest. Review and
  commit the updated lockfile alongside the manifest.
- Run `mise run worker:check` with Bash and jq available. The task uses
  [GitHub API and Wrangler mocks](tests/worker.sh) to test revision checks
  and Preview URL selection. It then installs the locked dependencies in a
  temporary directory with install scripts disabled and prints the Wrangler
  version. CI runs the same task in the `worker` job without Cloudflare credentials.

### Demo publishing action

This repository maintains the [action](.github/actions/publish-worker/action.yml)
and checks Wrangler without credentials. Only private repositories can call it. The caller provides
the workflows, staging and production configuration, and secrets.
The action expects a numeric `artifact-id` from the build workflow run, plus the
Cloudflare `account-id` and `api-token` for the target environment. The
`url` output is set only for a pull request preview.

1. Pin the theme commit and record its SHA with the build.
   The marker identifies the build workflow run’s `GITHUB_SHA`. For a push to
   `main`, use the pushed commit SHA. For a `pull_request` check, use the test
   merge commit SHA, which can differ from the PR head.
2. Run `mise run build` with the deployment URL and verify the output.
   Then write the build workflow run’s full SHA followed by a single LF to
   `exampleSite/public/version.txt`.
3. Upload the contents of `exampleSite/public/` so the static files and
   revision marker sit at the artifact root. The action downloads them
   into `exampleSite/public/`. An example artifact contains:

   ```text
   index.html
   version.txt
   news/
     index.html
   ```

4. Before granting access to credentials, the caller must verify that the
   artifact ID came from the expected repository, workflow run, successful
   build job and revision. A matching `version.txt` alone cannot prove
   provenance because the artifact producer controls its contents.
5. In a clean publishing job, call `uses: gkzz/corp/.github/actions/publish-worker@<SHA>`.
   Pin the action to a reviewed 40-character commit SHA independently of the theme.
   Place `wrangler.jsonc` from a trusted revision at the workspace root.
   Keep the action and
   config out of the artifact. Never load executable code or configuration
   from a PR in the job that receives credentials.

Use one Worker for both previews and production. In `wrangler.jsonc`, set
the top-level `name`, `assets.directory` (`./exampleSite/public`), and
`"previews": {}`. For each PR, `wrangler preview --name pr-<number>` updates
that PR's preview. A push to `main` runs `wrangler deploy` for production.
Keep credentials separate in the `staging` and `production` GitHub environments.

Set `"preview_urls": true` to allow Preview URLs even when production has
`workers_dev` disabled. Enable Preview URLs in Cloudflare before the first PR preview.

#### Serialize publishing jobs

In the private repository, grant the publishing job `contents: read` and
`pull-requests: read`. Add the following job-level setting to serialize
previews per PR number and all production deployments in a separate group.

```yaml
concurrency:
  group: ${{ github.event_name != 'push' && format('corp-preview-{0}', github.event.workflow_run.pull_requests[0].number || github.event.pull_request.number) || 'corp-production' }}
  cancel-in-progress: false
```

Canceling a job may leave a deployment running in Cloudflare. Avoid
workflow-level cancellation that could interrupt a publishing job.

Revisions can change while a job waits. After the publishing job starts,
the action checks the latest revision again just before running Wrangler.
The PR must remain open and mergeable against `main`. Its head SHA must match
the build head, and its test merge SHA must match the artifact marker. While GitHub computes
mergeability, the action retries twice at five-second intervals. It stops
if the result remains unknown or the API request fails.

For previews, use `workflow_run` on protected `main` with a GitHub-hosted Ubuntu runner.
Restrict both environments to `main`. The `workflow_run` event starts the publishing
workflow when the build workflow finishes. Grant the publishing workflow `actions: read`.
Check the build workflow path, workflow run ID and run attempt before selecting the artifact.
The action downloads artifacts only from successful builds linked to exactly one PR
in the same repository. Never execute PR code in the publishing job.

Direct PR merge refs and pushes to `main` still use the current workflow run and its SHA.
Production also requires the current tip of `main`.

## License

[MIT](LICENSE)
