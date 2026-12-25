# Corp

A minimal Hugo theme for small business websites.

Corp uses semantic HTML and minimal CSS. The theme adds no JavaScript
to the pages it generates. You can host the static files anywhere.

## Design Philosophy

Help visitors find services, opening hours, directions and contact details
on any screen. Keep the site simple enough to maintain for years.

- Use native HTML elements for navigation, links and interactive content.
- Start with a mobile layout and keep navigation visible.
- Use system fonts and local CSS. Avoid CSS frameworks and external fonts.
- Configure the site in TOML and write content in Markdown.
- Link to social profiles, maps and booking services instead of embedding them.
- Build with Hugo Extended and Go. No Node.js, CMS or database is required.

These principles guide development. The [configuration](#configuration)
section lists the settings supported today.

## Demo

The Japanese [example site](exampleSite/) targets <https://corp.gkzz.dev/>.
Only the demo uses Cloudflare Workers.
For local development, run `mise run dev` after [setup](#development)
and open <http://localhost:1313/corp/>.
The preview notice and `noindex` setting apply only to the demo.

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
  `content/news/` outside the site. Publish a clean build to remove old pages.

## Development

Install [mise](https://mise.jdx.dev/) to use the pinned Hugo Extended and Go
versions. The demo's `go.mod` points to the repository root. Each build
replaces `exampleSite/public/`.

```sh
mise install
mise run dev
mise run build
```

### Playwright tests

Install Docker for the test suite. The install task uses Node.js and pnpm
to install Playwright Test. The browser runs offline in the matching
Playwright container. The first run downloads the image.

```sh
mise run test:install
mise run check
```

Run `mise run test:integration` to check the demo and an independent Hugo
Modules site under a subpath. The tests check page inventories, canonical
URLs, links, CSS, navigation labels and mobile overflow.

Run `mise run test:visual` to compare all seven demo pages at 375 and
1280 px, company details at 608 px and services at 864 px. Chromium
loads the local build. Only screenshots use a fixed copyright year.

Review differences in `test-results/playwright/` or the CI artifact
`playwright-failures`. For intentional changes, run
`mise run test:visual:update`, inspect the PNGs in
`tests/visual/snapshots/` and rerun `mise run check` before committing.

## Demo deployment

Only the demo uses Cloudflare Workers Static Assets. Pull requests run
`mise run check` and a Wrangler dry run without Cloudflare credentials.
Pushes to `main` in `gkzz/corp` deploy the checked files to the `corp`
Worker. Both deployment jobs check out only the
[publishing action](.github/actions/publish-worker/action.yml). It installs
Wrangler and checks the revision of the downloaded site before publishing.

### Pull request previews

After Deploy succeeds for a same-repository PR, the
[Preview workflow](.github/workflows/preview.yml) on `main` publishes the
static files to a public [Worker Preview](https://developers.cloudflare.com/workers/previews/)
named `pr-<number>`. It skips Dependabot PRs. Open the staging deployment link or the Actions job
summary. New commits update the same public URL. The canonical URL still
points to production.

Set `CLOUDFLARE_ACCOUNT_ID` and a dedicated `CLOUDFLARE_API_TOKEN` in the
`staging` GitHub environment. Enable a workers.dev subdomain on the account.
Restrict `staging` to the `main` branch. Keep the token in the environment
because it can write to other Workers in the same account.
Preview runs the publishing action from `main`. It downloads static files
from the triggering run and checks that the PR is open and its head SHA
matches the run and the artifact. It uses no production routes.

Closing a PR does not remove its preview. To remove it manually, run
`wrangler preview delete --name pr-<number>` for the `corp` Worker.

### Production

Before the first deployment, maintainers should:

1. Create a GitHub environment named `production` and restrict it to `main`.
2. Set environment secrets `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`.
   Use a dedicated Workers deployment token scoped to the target account
   and the `gkzz.dev` zone, with permission to configure the custom domain.
3. Check that `corp.gkzz.dev` is available in the active Cloudflare zone.
   Wrangler configures the custom domain from [wrangler.jsonc](wrangler.jsonc).
   Cloudflare provisions DNS and TLS. Do not add a GitHub Pages CNAME.
4. Ensure HTTP redirects to HTTPS. If the zone does not already enforce
   HTTPS, use a redirect rule scoped to `corp.gkzz.dev`.

The deploy job checks that the commit is still the tip of `main` before
publishing. The verify job checks that `https://corp.gkzz.dev/version.txt`
contains the deployed commit SHA, then checks the HTTPS home page and HTTP
redirect. If initial DNS or TLS provisioning delays verification, wait for it
to complete and rerun only the failed verify job. This confirms the same
deployment without deploying again.

## License

[MIT](LICENSE)
