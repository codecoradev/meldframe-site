# Changelog

All notable changes to the Meldframe site are documented here.
Format: [Keep a Changelog](https://keepachangelog.com/); versions follow 0.x
semantics — minor = feature, patch = fix.

## [0.1.0] - 2026-12-15

### Added

- Landing page: nav pill, hero with the CSS-built editor preview (agent batch
  panel + rendered-token swatches), how-it-works, feature cards, MCP section
  with the live tool table, early access, footer.
- Documentation site (Starlight): welcome with intent doors, quickstart
  (Claude Code / Codex & Cursor / REST & curl), concepts (One Command pipeline,
  tokens, batches, capture, auth), guides, reference (MCP tools generated from
  the upstream catalog + searchable React island).
- CI: bun install, build, astro check, ESLint, Prettier, internal link check.
- Deploy: tag `site-v*` → production Pages project; pushes to `develop` →
  preview Pages project.
- SEO: sitemap, per-page meta/OG/Twitter, JSON-LD SoftwareApplication,
  robots.txt, immutable asset caching via `_headers`.
- License: AGPL-3.0.
