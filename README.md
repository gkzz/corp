# Corp

A minimal Hugo theme for corporate websites.

## Demo

[GitHub Pages](https://gkzz.github.io/corp/) serves the Japanese sample in
[`exampleSite/`](exampleSite/). Its preview notice and `noindex` setting apply
only to the demo.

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
then verifies pages, internal links, CSS and subpath URLs. On pushes to
`main`, GitHub Pages deploys the checked demo artifact.

## License

[MIT](LICENSE)
