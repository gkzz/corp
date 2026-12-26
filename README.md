# Corp

Corp is a reusable Hugo theme for small businesses without dedicated IT staff.
It provides shared layouts, styles and translations. [Import Corp as a Hugo
module](#installation) in your own site and keep your business details,
content and images there.

The [example site](exampleSite/) uses sample data to demonstrate the theme
and test changes. To publish your business website, build and deploy your
own Hugo project. You choose the hosting provider and configure the domain
and deployment credentials in that project.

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

Run `mise run dev` after [setup](#development) and open the Japanese
[example site](exampleSite/) at <http://localhost:1313/corp/>.
The preview notice and `noindex` setting apply only to the demo.
CI builds and checks the demo without publishing it. The
[publishing action](#demo-publishing-action) is reserved for this demo.

## Installation

Use Hugo Extended and Go. In your Hugo site, run `hugo mod init example.org/site`
with your own module path if you don't have a `go.mod` yet.

Add the theme to `hugo.toml` and run `hugo mod get github.com/gkzz/corp`.

```toml
baseURL = "https://example.org/"
title = "Acme"

[[module.imports]]
path = "github.com/gkzz/corp"
```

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

Page references are optional. Set a positive `weight` on a page to include
it in the navigation. Only the page selected by `params.contactPage` gets
button styling, regardless of its position.

Set `params.contactPage` and `params.privacyPage` to enable contact and footer
links. On a page with `contact = true`, the theme shows `params.email` or
the page's `notice` when no address is set.

The skip link and navigation label are available in English and Japanese.
To add or override translations, define `skipToContent` and `mainNavigation`
in your site’s `i18n/<language>.toml` (see [English](i18n/en.toml)).

### Optional news

Add `newsPage = "/news"` to the home page front matter only if someone
will maintain the news section. When adapting the [sample content](exampleSite/content/),
choose how much to keep.

- Remove `newsPage` from `content/_index.md` to hide the home page section.
- To keep a public archive without a navigation link, also remove
  `weight` from `content/news/_index.md`. Existing URLs still work.
- To stop publishing news entirely, remove `newsPage` and move
  `content/news/` outside the site. Publish a clean build so previously
  generated pages are removed.

## Development

Install [mise](https://mise.jdx.dev/).
Mise manages the pinned versions of Hugo Extended and Go.

```sh
mise install
mise run dev
mise run build
mise run test
```

The demo's `go.mod` points to the repository root. `mise run build` verifies
Hugo Extended and builds the demo in `exampleSite/public/` with warnings
treated as errors. `mise run test` prepares the demo and the independent
English Hugo Modules [consumer](tests/fixtures/consumer/), installs the pinned
test dependencies when needed, and runs all test suites. The development and
build commands do not require Node.js, pnpm, Docker or a browser. Tests require
Docker.

CI reports `build`, `integration`, `e2e`, `visual`, `worker` and `vee-diff`
as separate checks. The three Playwright suites run independently, so a
failure identifies its test category and does not hide the results of the
other suites. All six checks are required for pull requests to `main`.

### Tests

Start Docker and run the same mise tasks used by CI from the repository root.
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
- Run `mise run worker:check` to install the locked dependencies in a temporary
  directory with install scripts disabled and print the Wrangler version.
  CI runs this check separately without Cloudflare credentials.

The legacy `mise run check` task remains available for the private publishing
caller during migration. It requires Python 3.9 or later and retains the
generated HTML checks as well as the
Hugo Extended check. Remove or change this task only after the caller has
moved to the replacement checks.

### Demo publishing action

This repository maintains the [action](.github/actions/publish-worker/action.yml)
and checks Wrangler without credentials. A separate repository owns
the calling workflows, staging and production configuration, and secrets.
The action expects a numeric `artifact-id` from the same workflow run, plus the
Cloudflare `account-id` and `api-token` for the target environment. The
`url` output is set only for a pull request preview.

1. Build and check the demo at the theme revision pinned by the
   caller. Record that pin alongside the build so it can be verified.
   The marker below identifies the **caller's** `GITHUB_SHA`. For a push to
   `main`, this is the pushed commit. For a `pull_request` check, it is
   the test merge commit, which can differ from the PR head.
2. After `mise run check`, the calling workflow must write that full SHA
   followed by a single LF in `exampleSite/public/version.txt`. The check rebuilds
   the directory and does not create this file.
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
5. In a clean publishing job, check out the reviewed Corp commit by full
   SHA and place the entire action directory at `.github/actions/publish-worker/`
   in the workspace. Invoke it with `uses: ./.github/actions/publish-worker`.
   Supply `wrangler.staging.jsonc` for PR previews or `wrangler.jsonc` for
   pushes to main at the workspace root from a trusted revision.
   Both configs must point to `./exampleSite/public`. Keep the action and
   config out of the artifact. Never load executable code or configuration
   from a PR in the job that receives credentials.

The action does not support `workflow_run`. It downloads from the current
run and compares the marker with the current event's `GITHUB_SHA`.

## License

[MIT](LICENSE)
