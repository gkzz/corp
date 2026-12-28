# Developing Corp

[日本語](development.md) | English · [Back to README](readme.en.md)

## Setup and local preview

Install [mise](https://mise.jdx.dev/) and run these commands from the repository root.
`mise install` installs the Hugo and Go versions in [mise.toml](mise.toml).

```sh
mise install
mise run dev
```

Open <http://localhost:1313/office/> to preview your changes. Press Ctrl+C to stop the server.

To preview Salon, stop the Office server, run `mise run dev:salon` and open <http://localhost:1313/salon/>.

## How the demo loads the local theme

Build and preview tasks pass `demoConfig` from [mise.toml](mise.toml) to Hugo's `--config` option. Hugo resolves these two files relative to the demo directory.

- [hugo.demo.toml](hugo.demo.toml) defines the language, time zone, disabled taxonomy pages, search exclusion and theme import for all demos.
- [Office](examples/office/hugo.toml) and [Salon](examples/salon/hugo.toml) each specify their URL, site name, design and page links.

See the [color settings](readme.en.md#customizing-colors). Try them in the shared file for both demos or in one demo's `hugo.toml` for that demo alone.

In the shared file, `[[module.imports]]` tells Hugo which theme to load.
The value in `path = "github.com/gkzz/corp"` matches the module name in the theme’s [go.mod](go.mod).

The [demo’s go.mod](examples/office/go.mod) uses that same name to locate Corp.

- `module github.com/gkzz/corp/examples/office` gives the demo its own module so it can manage dependencies separately from the theme.
- `go 1.22` means the demo requires Go 1.22 or later.
- `require github.com/gkzz/corp v0.0.0` declares Corp as a dependency. The version `v0.0.0` serves as a placeholder because the demo uses the local theme.
- `replace github.com/gkzz/corp => ../..` redirects Corp to a local directory. From `examples/office/`, `../..` points two levels up to the repository root.

This lets you preview changes to the root `layouts/` and `assets/` directories before you push to GitHub.
For each demo, use the same lowercase name for `examples/<name>/`, `params.design`, the URL path, the module name suffix and the test ID. Keep `replace` pointing at the repository root.

Your own site does not need the demo’s `replace` directive.

For details, see [Hugo Modules](https://gohugo.io/hugo-modules/use-modules/) and the [go.mod reference](https://go.dev/doc/modules/gomod-ref).

## Build and test

Tests require Docker. See [mise.toml](mise.toml) for the command definitions.

| Command | Purpose |
| --- | --- |
| `mise run build` | Recreate `dist/` and build the demo there |
| `mise run build:salon` | Build Salon in `examples/salon/public/` |
| `mise run test` | Run all integration, end-to-end and visual tests |
| `mise run test:integration` | Check generated HTML and links |
| `mise run test:e2e` | Check browser interactions |
| `mise run test:visual` | Compare screenshots with baselines |
| `mise run test:visual:update` | Update baselines for intentional visual changes |

After updating the [baselines](tests/visual/snapshots/), review the images and rerun `mise run test`.

## Other installation methods

The [README](readme.en.md#installation) uses a Git submodule. You can also use either of these methods in your own site.

- To try Corp with **Git Clone**, run `git clone https://github.com/gkzz/corp themes/corp` from your site’s root directory and set `theme = "corp"` in `hugo.toml`.
- **[Hugo Modules](https://gohugo.io/hugo-modules/use-modules/)** requires Go. Use the following block in `hugo.toml` in place of `theme`.

```toml
[[module.imports]]
path = "github.com/gkzz/corp"
```

If you have no `go.mod` yet, run `hugo mod init example.org/site` with your own module name.
Run `hugo mod get github.com/gkzz/corp` to record the Corp version in `go.mod`.
