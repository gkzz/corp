# Repository instructions

- Keep the site static and build it with the pinned Hugo Extended version in `mise.toml`.
- Write public pages in Japanese Markdown under `content/`.
- Keep layouts accessible and responsive. Prefer Hugo templates, CSS and inline SVG over new dependencies.
- Keep sample company information clearly marked until the owner replaces it.
- Run `mise run check` after changing site content, templates or build settings.
- Renovate manages tool updates. Review the Hugo version reported by `vee diff` on pull requests.
- Do not add analytics, contact forms or third-party assets without an explicit request.
- Deploy to GitHub Pages through the workflow after changes reach `main`.
