# Corp

A small Japanese corporate website built with Hugo Extended.

## Development

Install the pinned tools with [mise](https://mise.jdx.dev/).

```sh
mise install
mise run dev
```

Build and check all pages locally.

```sh
mise run check
```

Content lives in `content/`. Replace the sample company details in `hugo.toml` and the Markdown pages before launch.

The site is scheduled for GitHub Pages at <https://gkzz.github.io/corp/>. It currently has a preview banner and a `noindex` directive.
