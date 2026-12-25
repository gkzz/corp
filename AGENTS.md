# Repository instructions

- Keep the theme static and build it with the pinned Hugo Extended version in `mise.toml`.
- Keep shared layouts and assets at the root. Write Japanese demo pages under `exampleSite/content/` and keep demo settings in `exampleSite/hugo.toml`.
- Use the local module replacement in `exampleSite/go.mod`. Never copy theme templates into the demo.
- Keep layouts accessible and responsive. Prefer Hugo templates, CSS and inline SVG over new dependencies.
- Keep sample company information clearly marked until the owner replaces it.
- Run `mise run check` after changing site content, templates or build settings.
- Renovate manages tool updates. Review the Hugo version reported by `vee diff` on pull requests.
- Do not add analytics, contact forms or third-party assets without an explicit request.
- Deploy only the checked example site to the corp Worker from main via GitHub Actions. Keep PR checks free of Cloudflare credentials.
