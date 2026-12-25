# Corp

A minimal Hugo theme for corporate websites.

## Demo

The Japanese [example site](exampleSite/) targets <https://corp.gkzz.dev/>.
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
newsPage = "/news"
aboutPage = "/about"
+++
```

All three page references are optional. Set a positive `weight` on pages
to include them in the navigation. See [sample content](exampleSite/content/)
for service cards, link labels and news posts.

Set `params.contactPage` and `params.privacyPage` to enable contact and footer
links. On a page with `contact = true`, the theme shows `params.email` or
the page's `notice` when no address is set.

The skip link and navigation label are available in English and Japanese.
To add or override translations, define `skipToContent` and `mainNavigation`
in your site’s `i18n/<language>.toml` (see [English](i18n/en.toml)).

## Development

Install [mise](https://mise.jdx.dev/) and Python 3.9+.
Mise manages the pinned versions of Hugo Extended and Go.

```sh
mise install
mise run dev
mise run build
mise run check
```

The demo's `go.mod` points to the repository root. Each build replaces
`exampleSite/public/`. The check builds the demo and a temporary consumer,
then verifies pages, internal links, CSS and subpath URLs.

## Demo deployment

Only the demo uses Cloudflare Workers Static Assets. Pull requests run
`mise run check` and a Wrangler dry run without Cloudflare credentials.
Pushes to `main` in `gkzz/corp` deploy the checked files to the `corp`
Worker. The workflow does not publish branch previews.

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

After deployment, CI checks the HTTPS home page and the HTTP redirect.
If initial DNS or certificate provisioning outlasts the check, verify the
domain in Cloudflare before rerunning the failed job.

## License

[MIT](LICENSE)
