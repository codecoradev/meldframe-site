# meldframe-site

Landing page + documentation site for [Meldframe](https://github.com/codecoradev/meldframe): an agent-first design canvas.

- **Stack**: Astro 5 + Starlight (docs at `/docs`) + React islands + Tailwind v4, static output
- **Package manager**: Bun only
- **Deploy**: Cloudflare Pages (direct upload). Preview: `meldframe-site.pages.dev`; production domain: `meldframe.dev`
- **Brief**: [`docs/brief/landing-brief.md`](docs/brief/landing-brief.md) — positioning, sitemap, copy, QA gates

## Develop

```bash
bun install
bun run dev      # local dev server
bun run build    # static build -> dist/
bun run preview  # serve the build locally
```

## Checks

```bash
bun run check         # astro check (TypeScript, .astro and .tsx)
bun run lint          # ESLint
bun run format        # Prettier (write); format:check verifies
bun run build && bun run check:links   # every internal link, asset and fragment in dist/
```

CI (`.github/workflows/ci.yml`) runs install, build, check, lint, format and the link checker.

## Generated content

- `bun run sync` fetches `docs/mcp-tools.json` from the
  [codecoradev/meldframe](https://github.com/codecoradev/meldframe) repository (raw GitHub) and regenerates
  `src/data/tools.json` and `src/content/docs/reference/mcp-tools.mdx`. Re-run it after the MCP tool surface
  changes upstream. Neither file is edited by hand.
- `bun run og` re-renders `public/og/default.png` (1200×630) with headless Chrome or Chromium
  (`CHROME_BIN` overrides the binary). Colors come from `src/styles/tokens.css`.

## Design tokens

`src/styles/tokens.css` is the single source of color, type, spacing, radius and motion tokens.
`src/styles/theme.css` maps them onto Tailwind utilities; `src/styles/components.css` holds the shared
component classes. Components use those utilities and classes, never literal values.

## Optional configuration

| Variable                       | Purpose                                                                                                                                                                               |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PUBLIC_EARLY_ACCESS_ENDPOINT` | HTTP endpoint that receives the early-access form (`POST`, field `email`). Without it, the early-access section shows call-to-action buttons instead of a form that could not submit. |
| `PUBLIC_DISCORD_URL`           | Discord invite for the footer. Without it, no Discord link is shown.                                                                                                                  |

## Rules

- See [`AGENTS.md`](AGENTS.md) before contributing (any agent, human or AI).

## License

This site is licensed under the [GNU Affero General Public License v3.0](LICENSE).
