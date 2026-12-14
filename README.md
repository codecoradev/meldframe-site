# meldframe-site

Landing page + documentation site for [Meldframe](https://github.com/codecoradev/meldframe) — an agent-first design canvas.

- **Stack**: Astro 5 + Starlight (docs) + React islands + Tailwind v4 · static output
- **Package manager**: Bun only
- **Deploy**: Cloudflare Pages (direct upload) — preview: `meldframe-site.pages.dev`; production domain: `meldframe.dev`
- **Brief**: [`docs/brief/landing-brief.md`](docs/brief/landing-brief.md) — positioning, sitemap, copy, QA gates

## Develop

```bash
bun install
bun run dev      # local dev server
bun run build    # static build → dist/
bun run preview  # preview the build
```

## Rules

- See `AGENTS.md` before contributing (any agent, human or AI).
