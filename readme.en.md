# Corp

[日本語](README.md) | English

Corp is a reusable Hugo theme for small businesses without dedicated IT staff.
It provides shared layouts, styles and translations. [Import Corp as a Hugo
module](#installation) in your own site and keep your business details,
content and images there.

The [example site](examples/demo-1/) uses sample data to show the theme
and test changes. To publish your business website, build and deploy your
own Hugo project. You choose the hosting provider and configure the domain
and deployment credentials in that project.

[Live demo](https://corp.gkzz.dev/) · [Use Corp in your site](#installation) · [Develop the theme](development.en.md)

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

[![15-second preview of a professional services website built with Corp](docs/corp-demo-15s.en.gif)](docs/corp-demo-15s.en.gif)

Explore the [live demo](https://corp.gkzz.dev/), a Japanese-language example of a professional services website. Its company and office details are fictional sample content. If you reuse the [demo settings](examples/demo-1/hugo.toml), replace the sample content and `params.footerNote`, set your own `baseURL`, and remove `params.preview = true` to omit the `noindex` directive.

CI builds and checks this demo without publishing it.

[Demo source](examples/demo-1/) · [Local preview and development](development.en.md)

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

The [demo module](examples/demo-1/go.mod) uses a local replacement to test this checkout. Leave that replacement out of your own project.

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

Page references are optional. The home page reads `offerings` from the [services page](examples/demo-1/content/services.md) and `summary` from the [about page](examples/demo-1/content/about.md).

Set a positive `weight` on a page to include
it in the navigation. Only the page selected by `params.contactPage` gets
button styling, regardless of its position.

For example, add this block to `hugo.toml` if your site has [contact](examples/demo-1/content/contact.md) and privacy pages.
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
will maintain the news section. The home page lists the three most recent posts.
The demo omits news. Add posts under `content/news/` to enable it.

- Remove `newsPage` from `content/_index.md` to hide the home page section.
- To keep a public archive without a navigation link, also remove
  `weight` from `content/news/_index.md`. Existing URLs still work.
- To stop publishing news entirely, remove `newsPage` and move
  `content/news/` outside the site. Publish a clean build and remove stale
  news pages from the server.

## License

[MIT](LICENSE)
