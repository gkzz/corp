# Corp

[日本語](README.md) | English

Corp is a Hugo theme for small businesses. It brings together information about your services and contact details in a site that is easy to read on smartphones.

## Features

- Show your services, frequently asked questions and latest news on the home page.
- Edit page content in Markdown and link to maps or booking services.
- The site is static, so it does not need JavaScript or a database to display pages.

## Designs and demos

| Design | Use | `params.design` | Demo | Source |
| --- | --- | --- | --- | --- |
| Office | Professional services and offices | `office` | [View demo](https://corp.gkzz.dev/office/) | [examples/office/](examples/office/) |
| Salon | Hair salons | `salon` | [Local preview](development.en.md#setup-and-local-preview) | [examples/salon/](examples/salon/) |

The theme name is `corp`. Choose a design and [customize its colors](#customizing-colors) in your site's `hugo.toml`.

```toml
[params]
design = "office"
```

If your site uses `design = "grove"`, change it to `design = "office"` to keep the same colors and logo.

[![15-second preview of a fictional administrative scrivener’s office](docs/corp-demo-15s.en.gif)](docs/corp-demo-15s.en.gif)

## Installation

### Requirements

Install [Hugo](https://gohugo.io/installation/) (verified with standard edition 0.172.2) and Git. Choose either of the following methods.

### Create a site from the demo (recommended)

For Salon, replace `examples/office/` with `examples/salon/` in both copy commands and use the [Salon configuration](examples/salon/README.md).

Add the theme to a new site, then copy the Office demo’s content and image. All information in the demo is fictional.

```sh
hugo new project my-site
cd my-site
git init
git submodule add https://github.com/gkzz/corp themes/corp
cp -R themes/corp/examples/office/content/. content/
cp -R themes/corp/examples/office/assets/. assets/
```

**Replace** the contents of `my-site/hugo.toml` with the following settings. The sample labels and search exclusion remain in place so you can preview a site with the same appearance as the demo.

```toml
baseURL = "https://example.org/"
title = "福来る行政書士事務所（サンプル）"
defaultContentLanguage = "ja"
hasCJKLanguage = true
disableKinds = ["taxonomy", "term"]
timeZone = "Asia/Tokyo"
theme = "corp"

[params]
design = "office"
description = "見本県七福市の架空の行政書士事務所を題材にした Corp のデモサイトです。"
preview = true
footerNote = "架空の行政書士事務所を題材にしたデモサイトです。掲載画像は生成AIで作成しました。"
privacyPage = "/privacy"
contactPage = "/contact"
```

```sh
hugo server
```

Open the URL shown in the terminal and check that the office photo, services and frequently asked questions appear. Press Ctrl+C to stop the server.

### Start with a minimal site

If you are preparing your own text and images, follow Hugo’s [Quick start](https://gohugo.io/getting-started/quick-start/) and add only the theme.

```sh
hugo new project quickstart
cd quickstart
git init
git submodule add https://github.com/gkzz/corp themes/corp
```

Replace the contents of `quickstart/hugo.toml` with the following settings. Use your own URL, site name and language.

```toml
baseURL = "https://example.org/"
title = "Example Company"
defaultContentLanguage = "en"
theme = "corp"
```

```sh
hugo server
```

The minimal site shows your site name in the default style. The Office demo includes a photo, services and an FAQ.

For an existing site, run the `git submodule add` command from the site root and add `theme = "corp"` at the top level of the existing configuration.

## Editing your site

### Directory structure

```text
my-site/
├── hugo.toml
├── content/      # Page content and settings
├── assets/       # Images
└── themes/corp/  # Git submodule
```

Edit your site files. Keep `themes/corp/` unchanged so you can update the theme separately.

### Files to edit

| What you want to change | File to edit | Setting or content |
| --- | --- | --- |
| Site name and URL | `hugo.toml` | `title`, `baseURL` |
| Design | `hugo.toml` | `params.design` |
| Button and background colors | `hugo.toml` | [`[params.corp.colors]`](#customizing-colors) |
| Email address | `hugo.toml` | `params.email` |
| Home page heading | `content/_index.md` | `headline` |
| Frequently asked questions | `content/_index.md` | `faqTitle`, `[[faq]]` |
| Business introduction | `content/about.md` | `summary` and page content |
| Services | `content/services.md` | `[[offerings]]` and page content |
| Contact page | `content/contact.md` | `notice` and page content |
| Privacy policy | `content/privacy.md` | Page content |
| Images | `assets/` | Also update `heroImage` and `heroAlt` in `content/_index.md` |
| Directions | `content/access.md` | Update the address, directions, `summary` and map description. Configure `[params.areaMap]` in the page front matter |
| Browser icon | `assets/favicon.svg` | Replace with a square SVG |
| Social preview | `content/_index.md` | All pages share a 1200 × 630 px center crop of `heroImage`. Set its alternative text in `heroAlt` |

Page structure varies by demo. See the [Office examples](examples/office/README.md) and [Salon prices, photos and booking instructions](examples/salon/README.md).

### Map settings

Edit these settings in the front matter of `content/access.md`.

```toml
[params.areaMap]
center = "35.6812,139.7671"
title = "Map around Tokyo Station"
```

Set `center` in latitude, longitude order. Latitude must be from -90 to 90 and longitude from -180 to 180. `title` is required and describes the map. Google Maps loads only after a visitor selects “Show Google Maps”.

To omit the map, remove `[params.areaMap]` and the map description. For Office, remove the related notice from `content/privacy.md` too.

### Adding news

1. Create `content/news/_index.md` and add these settings at the top.

   ```toml
   +++
   title = "News"
   weight = 4
   +++
   ```

2. Write a post in `content/news/open.md`.

   ```markdown
   +++
   title = "Opening announcement"
   date = 2026-01-15
   +++
   We now accept consultation requests.
   ```

3. If `content/_index.md` exists, add `newsPage = "/news"` immediately after the opening `+++`. Otherwise, create `content/_index.md` with these contents.

   ```toml
   +++
   title = "Home"
   newsPage = "/news"
   +++
   ```

The home page shows up to three posts, newest first.

## Configuration reference

### hugo.toml

Add the trailing slash to the public URL in `baseURL`. The `title` is the site name shown in the header and footer. Add the following settings under `[params]`.

| Setting | Purpose |
| --- | --- |
| `design` | Choose `"office"` or `"salon"` for the colors, typography, logo and layout |
| `description` | Description used when a page has no page-specific description or summary |
| `contactPage` | Path to the page shown as a button in the navigation |
| `email` | Address shown on the contact page. When unset, the page shows `notice` |
| `privacyPage` | Path to the page linked from the footer and contact page |
| `imageBaseURL` | Optional base URL for hero and social images, e.g. `https://cdn.example.org/photos/`. Upload the contents of the generated `img/` directory to this URL |
| `preview` | Set to `true` to output `noindex` for search engines. This does not restrict access |
| `footerNote` | Note shown alongside the copyright notice |

### Customizing colors

Office and Salon share the same color settings. Append this example to your site's `hugo.toml` and keep only the colors you want to change. The design supplies the default values for all other colors.

```toml
[params.corp.colors]
primary = "#70452f"    # Contact or booking button in the navigation
background = "#fffcf7" # Page background
surface = "#f4ede4"    # Office services section or Salon hero background
```

Use `#RRGGBB` values. Choose a dark button color for contrast with the white text.
Edit the photo and headline in `content/_index.md`. Switching designs preserves your page content.

### Front matter

This is the section surrounded by `+++` at the start of each Markdown file. Pages with a positive `weight` appear in the menu.

- The home page’s `headline` is an array of strings, one per line. If omitted, the site name is shown.
- `servicesPage` and `aboutPage` load `offerings` and `summary` from the specified pages.
- Set `contact = true` on the contact page.

Header pages appear in ascending `weight` order. The demos use `1` for services or menu, `2` for the business introduction, `3` for directions and `100` for contact or reservations. Adding news with a weight of `4` places it after directions.

### Demo settings and your site settings

| Item | Demo in this repository | Your site |
| --- | --- | --- |
| Theme loading | Hugo Modules | Git submodule |
| Theme setting | `[[module.imports]]` | `theme = "corp"` |
| `go.mod` | Required | Not needed |
| `replace` | For local development | Not needed |
| `baseURL` | Local `/office/` or `/salon/` | Your public URL |
| `params.preview` | `true` | Remove it if you want search indexing |
| `params.footerNote` | Sample notice | Change or remove it |

Each demo combines [shared settings](hugo.demo.toml) with its own `hugo.toml`. The `replace` directive in `go.mod` points two directories up to the theme. For Git submodules, use the installation examples and skip copying these configuration files.

## Pre-launch checklist

- [ ] Set `baseURL` to the public URL
- [ ] Update the site description (`params.description`)
- [ ] Change or remove the home page `label`
- [ ] Update the image alternative text (`heroAlt`)
- [ ] Change the site name
- [ ] Update the business information
- [ ] Update the access page address, directions and `summary`
- [ ] Update the map coordinates and title, or remove the map
- [ ] Make sure the address matches on the introduction and access pages
- [ ] Review the privacy policy for the external services in use
- [ ] Update the contact details and response guidance
- [ ] Replace the sample text and images
- [ ] Remove or change the sample `footerNote`
- [ ] Remove `preview = true` if you want the site listed in search results

Run `hugo` from your site root, then place the generated `public/` directory contents at your [hosting provider](https://gohugo.io/host-and-deploy/).

## Use of generative AI

We used generative AI to create the consultation room image in Office and the interior images in Salon. The businesses and staff in the demos are fictional. Salon shows only interiors with no people in view.

Each demo discloses the use of generative AI in its footer so visitors can distinguish these images from photographs of real people and places. Corp adopted this policy after consulting the following Japanese publications.

### References

- [Aira City, Procedures for Using Generative AI, Article 7, paragraph 3, item 4 on attribution (page 2)](https://www.city.aira.lg.jp/densan/documents/aipolicy.pdf#page=2)
- [Fukui Prefecture, Guidelines for Using Generative AI, version 3.0, portrait and publicity rights (page 7)](https://www.pref.fukui.lg.jp/doc/dx-suishin/top_d/fil/guideline_Ver3-0.pdf#page=7)
- [Study Group on Intellectual Property Rights in the AI Era, Interim Report, labeling and provenance of AI-generated content (page 37)](https://www.cas.go.jp/jp/seisakukaigi/titeki2/chitekizaisan2024/0528_ai.pdf#page=37)

## Theme development

The [development guide](development.en.md) covers local previews, tests and using Hugo Modules.

## License

[MIT](LICENSE)
