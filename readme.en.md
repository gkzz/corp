# Corp

[日本語](README.md) | English

Corp is a Hugo theme for small businesses without dedicated IT staff.
Present your company, services, news and contact details on a site that’s easy to read on smartphones.

## [Live demo](https://corp.gkzz.dev/)

The demo features a fictional administrative scrivener’s office in Japan. All details are examples.

[![15-second preview of a professional services website built with Corp](docs/corp-demo-15s.en.gif)](docs/corp-demo-15s.en.gif)

## Features

- Highlight services and frequently asked questions on the home page.
- Link to maps, booking services and social media.
- Edit content in Markdown. The site runs without JavaScript or a database.

## Installation

Install [Hugo Extended](https://gohugo.io/installation/) and Git.
These commands follow Hugo’s [Quick start](https://gohugo.io/getting-started/quick-start/) with Corp in place of Ananke.

```sh
hugo new project quickstart
cd quickstart
git init
git submodule add https://github.com/gkzz/corp themes/corp
echo "theme = 'corp'" >> hugo.toml
hugo server
```

Open the URL in your terminal output.
Edit your existing `hugo.toml` as shown below, using your site’s URL for `baseURL` and its name for `title`.

```toml
baseURL = 'https://example.org/'
locale = 'en-US'
defaultContentLanguage = 'en'
title = 'Example Company'
theme = 'corp'
```

The `title` appears in the browser tab, header, home page heading and footer.

See the development guide for [other installation methods](development.en.md#other-installation-methods).

## Corp settings

| Setting in [hugo.toml](examples/demo-1/hugo.toml) | Effect |
| --- | --- |
| `params.design = "grove"` | Uses the demo’s design. |
| `params.contactPage` | Shows the specified page as a button in the navigation menu. |
| `params.email` | Shows the email address on the [contact page](examples/demo-1/content/contact.md) (`contact = true`). If empty, the page shows its `notice`. |
| `params.privacyPage` | Links to the privacy policy from the footer and contact page. |

Set a positive `weight` in a page’s front matter to include it in the menu.
The [home page](examples/demo-1/content/_index.md) supports these settings.

- `headline` replaces the site title as the heading. Use `faq` for questions and answers.
- `servicesPage` and `aboutPage` pull in `offerings` from [services](examples/demo-1/content/services.md) and `summary` from [about](examples/demo-1/content/about.md).
- Set `newsPage` to the news section to show the three latest posts.

**Before [publishing](https://gohugo.io/host-and-deploy/)**

If you reuse the demo, replace the sample business name, content and `params.footerNote`, and set `baseURL` to your public URL.
`params.preview = true` adds `noindex`. Remove this setting to allow search engines to index your site.

## Theme development

See the [development guide](development.en.md) for local previews and tests.

## License

[MIT](LICENSE)
