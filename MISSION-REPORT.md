# Mission report: landing + docs MVP

Branch `feat/landing-mvp`, base `main` @ `ca12521`. Nothing was pushed; no remote was written; the
`codecoradev/meldframe` repository and Cloudflare were not touched.

## Top-level file tree

```
meldframe-site/
├── .github/workflows/ci.yml        # bun install → build → astro check → eslint → prettier → link check
├── astro.config.mjs                # site https://meldframe.dev, static output, Starlight (/docs), React, sitemap, Tailwind v4
├── package.json                    # dev, build, preview, sync, og, check, lint, format, format:check, check:links
├── tsconfig.json, eslint.config.mjs, .prettierrc, .prettierignore
├── README.md
├── AGENTS.md, docs/brief/           # unchanged (owner's documents)
├── public/
│   ├── og/default.png              # 1200×630 Open Graph image (rendered by scripts/generate-og.mjs)
│   ├── fonts/                      # self-hosted latin WOFF2 subsets: Inter, JetBrains Mono
│   ├── favicon.svg
│   └── robots.txt
├── scripts/
│   ├── sync-mcp-tools.mjs          # upstream docs/mcp-tools.json → src/data/tools.json + reference MDX
│   ├── generate-og.mjs             # headless Chrome → public/og/default.png (colors read from tokens.css)
│   └── check-links.mjs             # internal link, asset and fragment checker over dist/ (no dependencies)
└── src/
    ├── content.config.ts           # Starlight docs collection: typed schema, description required (40–170 chars)
    ├── env.d.ts
    ├── data/
    │   ├── site.ts                 # every outward URL and the PUBLIC_* switches
    │   └── tools.json              # generated, never hand-edited
    ├── lib/
    │   ├── tools.ts                # typed catalog, count, batch limit, summaries
    │   ├── tokens.ts               # reads tokens.css at build time
    │   └── color.ts                # hex → OKLCH
    ├── styles/
    │   ├── tokens.css              # single source of tokens (brand primitives + semantic aliases)
    │   ├── theme.css               # tokens → Tailwind v4 utilities
    │   ├── components.css          # shared component classes (buttons, tier badges, cards, code)
    │   ├── global.css              # landing entry (Tailwind with Preflight)
    │   └── starlight.css           # docs entry (Tailwind without Preflight; semantic tokens follow Starlight's theme)
    ├── layouts/
    │   ├── BaseLayout.astro        # title, description, canonical, OG + Twitter, fonts, skip link
    │   └── LandingLayout.astro
    ├── components/
    │   ├── Logo.astro
    │   ├── landing/                # Nav, Hero, HowItWorks, Features, McpSection, ToolsTable, EarlyAccess, Footer
    │   ├── preview/                # EditorPreview, TokenSwatches, BatchPanel (the CSS-built editor graphic)
    │   └── react/
    │       ├── ToolTable.tsx       # island: search, tier filter, expandable parameters
    │       └── tool-table-classes.ts
    ├── pages/
    │   ├── index.astro             # landing + SoftwareApplication JSON-LD
    │   └── 404.astro
    └── content/docs/               # 15 pages
        ├── welcome.mdx             # served at /docs/
        ├── quickstart/             # claude-code, codex-cursor, rest
        ├── concepts/               # one-command-pipeline, tokens, batches, capture, auth-gatehouse
        ├── guides/                 # import-tokens, export-two-way, make-variant
        └── reference/              # mcp-tools (generated), rest-api, error-codes
```

## Commits (`git log --oneline origin/main..HEAD`)

```
15ec21a docs: describe scripts, checks, generated content and configuration
8d207f8 ci: build, check, lint and verify internal links
71fa5c7 feat(docs): add the Starlight documentation skeleton
d7ff1e3 feat(landing): add the landing page, layouts, editor preview and SEO assets
f08a5fe feat(tools): sync the MCP tool catalog and render it with a searchable table
9969b47 feat(styles): add design tokens, self-hosted fonts, and global styles
107dcdb chore: scaffold Astro 5, Starlight, Tailwind v4, React, and lint configs
```

This report is the commit that follows. Author and committer of every commit: `ajianaz <ajianaz@users.noreply.github.com>`.

## Build summary

`bun run build`: **17 pages, 0 errors, 0 warnings** (≈7 s warm).

| Output | Pages |
| --- | --- |
| Landing | `/` |
| Error page | `/404.html` |
| Docs | `/docs/` (welcome), 3 quickstart, 5 concepts, 3 guides, 3 reference |

Also produced: `sitemap-index.xml` + `sitemap-0.xml`, the Pagefind search index (17 files), one CSS file per
context (landing, docs) and the Starlight runtime. The only client island is `ToolTable` on
`/docs/reference/mcp-tools/` (`client:load`); the landing ships Astro's page script and a five-line menu script.

## Verification run after the last edit

| Check | Result |
| --- | --- |
| `bun run build` | 17 pages, no errors or warnings, `dist/sitemap-index.xml` present |
| `bun run check` (astro check, 30 files) | 0 errors, 0 warnings, 0 hints |
| `bun run lint` (ESLint) | clean |
| `bun run format:check` (Prettier) | clean |
| `bun run check:links` | 900 internal references across 17 pages resolve (links, assets, fragments, sitemap) |
| Exact copy in built HTML | H1 `Design that stays code. Agents that stay audited.` and the brief §4 subhead found verbatim in `dist/index.html` |
| Tool count | landing table 18 rows; reference island 18 rows; "18 contract MCP tools"; no "13 tools" string anywhere in tracked files |
| Browser (Chromium, 1440 / 1024 / 768 / 390 / 375 / 320 px) | `documentElement.scrollWidth === clientWidth` on the landing and on docs pages: no horizontal overflow; at 390 px the nav collapses to a disclosure menu, grids stack, the island rows wrap |
| Island | hydrates (`ssr` attribute removed), search "variant" → 2 rows, tier `delete` → 1 row, `apply_commands` expands to its parameters, empty state renders |
| Docs themes | light and dark both switch; the shared components follow the theme, the editor illustration keeps the brand palette |
| Motion | `prefers-reduced-motion: reduce`: hero entrance `animation: none`, caret and cursor not animated, transitions off; every transition uses `--mf-ease-out` |
| Layout shift | CLS 0 on a landing load (desktop, unthrottled) |
| OKLCH labels | `hexToOklch` round-trips 8 colours against Chrome's own colour engine (`#ff0000` → `oklch(0.628 0.258 29.2)`) |
| Identity and attribution | one author and committer on every commit (above); a `git grep` for the two attribution phrases named in AGENTS.md rule 2 matches only `AGENTS.md` itself, the rule text already on `main` |

Not measured: Lighthouse scores, Lighthouse LCP, real-device checks, Playwright screenshots as PR artefacts.
The brief's QA skills (`break-ui`, `fix-layout-shift`, `mobile-native`, …) were not available in this
environment; the responsive and motion checks above were done directly in a browser.

## Deviations, and why

1. **Upstream has no `main` branch and 18 tools, not 13.**
   `raw.githubusercontent.com/codecoradev/meldframe/main/docs/mcp-tools.json` answers 404 (the default branch is
   `develop`). `scripts/sync-mcp-tools.mjs` tries `main` first and falls back to `develop`, so it keeps working
   unchanged once `main` exists. The catalog holds **18 tools** (9 read, 8 change, 1 delete, `batchLimit` 100).
   Every "13 contract tools" claim was replaced by the real count, computed from `src/data/tools.json` at build
   time. The committed catalog is the upstream state at the end of the mission (the `capture` description
   changed upstream while the mission ran; the last `bun run sync` picked it up).
2. **"Annotations" became "declared risk tier".**
   Upstream tools carry `tier` (`read` / `change` / `delete`), not MCP annotations, so the MCP-native card says
   "18 contract tools, each with a declared risk tier".
3. **Early access: the email form exists but is off until a handler is configured.**
   The component is complete (labelled `type="email"` input + "Request early access" button, `method="post"`) and
   posts to `PUBLIC_EARLY_ACCESS_ENDPOINT`. No form handler exists in this repository, in the product or in the
   brief, and this repo has no backend. A default build therefore shows two working buttons (quickstart, watch
   the releases) instead of an input that could not submit. Set the variable to switch the form on. There is no
   pricing anywhere.
4. **Footer: no Discord link yet.**
   No public invite exists in the product repository, the organisation profile or codecora.dev. The footer renders
   `Discord` only when `PUBLIC_DISCORD_URL` is set, rather than shipping a dead link. Changelog points to the
   repository's releases page; Roadmap to `docs/roadmap.md`.
5. **Versions.** Starlight `0.37.7` is the last release that supports Astro 5 (`0.38+` requires Astro 6);
   `@astrojs/react` `4.4.2` (5+ needs Vite 7/8, Astro 5 ships Vite 6); `@astrojs/mdx` `4.3.14`; TypeScript `5.9.3`
   (the ranges of `typescript-eslint` and `astro check`). All declared peer ranges are satisfied.
6. **No `src/pages/docs/[...slug].astro`.** Starlight 0.37 injects the root `[...slug]` route itself; the docs ids
   carry the `docs/` prefix through `docsLoader({ generateId })`, and `welcome.mdx` is the `/docs/` index. Starlight's
   own 404 route is disabled in favour of one branded `src/pages/404.astro`.
7. **No scroll-reveal animation.** A CSS scroll-driven reveal was built and then removed: content that is
   `opacity: 0` until scrolled is treated as hidden by renderers that never scroll. Motion that remains: the hero
   entrance (ease-out, staggered, opacity and transform only), hover transitions, the caret blink and the actor
   cursor drift. All are reduced-motion guarded; the disclosure menu opens without animation.
8. **"Approve batch"** is the label the mission asked for on the illustration. The product glossary reserves
   "approval" for an Ask-policy call and calls the after-the-fact mark a review; docs use the glossary's words.
9. **Docs accuracy notes.** The Codex and Cursor snippets follow each client's configuration reference and are
   marked as not yet verified end to end (the upstream quickstart says the same). The auth page describes
   Gatehouse OAuth as "in final verification": upstream E2.2 is built and proven against a local Gatehouse, and
   the real-client run is still the owner's. `reference/rest-api.mdx` lists routes and the write body; upstream
   publishes no request schemas for most routes, so none were invented. `reference/error-codes.mdx` is a curated
   set of the common codes with a link to the canonical upstream table.
10. **One Open Graph image** (`public/og/default.png`) is used by every page, as the mission allowed. It is a PNG
    rendered from an HTML template whose colors come from `tokens.css`; regenerate with `bun run og` (needs Chrome
    or Chromium).
11. **Fonts.** The brief's "self-host subset" is implemented as committed latin WOFF2 subsets of Inter and
    JetBrains Mono (SIL OFL) in `public/fonts/`, preloaded on the landing, `font-display: swap`. No webfont
    request leaves the origin.
12. **Token architecture.** `tokens.css` holds immutable brand primitives (`--brand-*`) and semantic aliases
    (`--mf-*`). `theme.css` maps the aliases onto Tailwind utilities; `starlight.css` re-points the aliases to
    Starlight's variables on docs pages so the island follows the light/dark choice. No component carries a
    literal color, spacing or type value (the only literals are inside `tokens.css` and the static favicon).

## For the owner

- PR body: `## What` landing + docs MVP on Astro 5 / Starlight / Tailwind v4; `## Why` brief §0–§2; `## Changes`
  the seven commits above; `## Testing` the verification table.
- Two one-line switches before or after merge: `PUBLIC_DISCORD_URL`, `PUBLIC_EARLY_ACCESS_ENDPOINT`.
- Once `main` exists upstream, `bun run sync` will read it automatically; until then it logs the 404 and uses `develop`.
