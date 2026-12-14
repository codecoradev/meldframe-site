# BRIEF: Meldframe Landing Page & Docs Site (v2 — keputusan diskusi 14 Des)

> Brief untuk agent builder. Owner: ajianaz. Disusun CTO 14 Des 2026.
> Status: **DISKUSI SELESAI, MENUNGGU GAS** — jangan eksekusi sebelum owner bilang gas.
> Gas = 1 agent omp glm-5.4 (fallback glm-5.3-flash jika loop, lapor owner).

## 0. Keputusan owner (14 Des, thread #engineering)

1. **Delegasi**: 1 omp saja, model **glm-5.4**. Catatan CTO: 11 Des glm-5.4 pernah
   loop (proses hidup, zero output) → kalau terlihat loop lagi (>5 menit tanpa
   output), fallback ke glm-5.3-flash dan laporkan.
2. **Stack**: **Astro 5 + Starlight (docs) + React islands + Tailwind v4** —
   pilihan owner (Astro+React) disetujui CTO; VitePress dibuang.
3. **Domain (verifikasi harga 14 Des)**: meldframe.com TAKEN (reg 7 Des 2026).
   `meldframe.dev` = **$8.20/th** (Cloudflare at-cost) vs `meldframe.design` =
   **$45.20/th** (5,5×) → **DEV MENANG**: SEO Google netral utk semua gTLD
   (konten/backlink yang menentukan), .dev = sinyal developer + HSTS, audiens
   kita developer. Pembelian = akun owner, registrar Cloudflare.
4. **H1 = opsi B**; opsi C menjadi subhead.

## 1. Konteks & positioning

Meldframe = agent-first design canvas (Rust core + web editor Rune + MCP).
Repo: codecoradev/meldframe (public). Landing + docs publik belum ada.

Pembeda yang harus terasa (urutan):
1. Token TER-RENDER di canvas + ekspor CSS variables dua arah
2. Kontrak tulis disiplin: atomic batch 1–100, idempotencyKey, ifSeq,
   batch_status/approval, revert/checkpoints — semua aksi agent ter-audit
3. MCP paling reliable: 13 tools kontraktual, OAuth Gatehouse, connect 2 menit
4. One Command pipeline: UI/WS/MCP/undo satu jalur tulis (Submitter::submit)

LARANGAN: jangan sebut nama kompetitor di repo/landing/copy. Pricing DEFER
(decision 13) → strip "Early access", bukan pricing table.

## 2. Stack (FINAL)

- **Astro 5**, static output (bukan SSR) — SEO maksimal, Lighthouse penuh.
- **Starlight** untuk /docs (sidebar, search, content collections bawaan).
- **React islands** hanya di titik interaktif (mis. tool-table search) —
  JS minimal di halaman lain.
- **Tailwind v4** via @tailwindcss/vite.
- `@astrojs/sitemap` + og/meta per halaman + JSON-LD SoftwareApplication +
  canonical + robots.txt.
- Package manager: **BUN saja**.
- Deploy: Cloudflare Pages (git integration; build `bun run build`, output
  `dist/`). Preview deploy per PR; production dari main.
- Repo baru: `codecoradev/meldframe-site` (public). Domain: meldframe.dev.

## 2b. Monorepo & clean code

- SATU repo `meldframe-site` = monorepo sederhana (landing + docs = satu
  project Astro, satu deploy) — TANPA tooling workspace (turbo/pnpm):
  overkill untuk satu app; pisah workspace baru kalau ada app kedua.
- tokens.css = SATU sumber design tokens; tidak ada magic number hardcoded.
- Komponen kecil (≤~150 baris), satu tanggung jawab per file.
- astro check + ESLint + Prettier jalan di CI.
- Data generated (src/data/tools.json) tidak pernah diedit manual.
- Docs via content collections (typed schema), bukan HTML mentah.

## 3. Struktur folder

```
meldframe-site/
├── astro.config.mjs          # site, sitemap, starlight config
├── package.json              # bun scripts: dev/build/preview/sync
├── public/
│   ├── og/                   # og image per halaman (1200×630)
│   └── fonts/                # self-host subset
├── src/
│   ├── styles/               # tokens.css (brand tokens), global.css
│   ├── layouts/              # BaseLayout.astro, LandingLayout.astro
│   ├── components/
│   │   ├── landing/          # Nav, Hero, HowItWorks, Features,
│   │   │                     # McpSection, EarlyAccess, Footer
│   │   └── react/            # islands: ToolTable (search/filter)
│   ├── pages/
│   │   ├── index.astro       # landing
│   │   └── 404.astro
│   ├── data/                 # tools.json (generated, jangan edit manual)
│   └── content/docs/         # Starlight
│       ├── welcome.mdx
│       ├── quickstart/       # claude-code.mdx, codex-cursor.mdx, rest.mdx
│       ├── concepts/         # one-command-pipeline, tokens, batches,
│       │                     # capture, auth-gatehouse
│       ├── guides/           # import-tokens.mdx, export-two-way.mdx,
│       │                     # make-variant.mdx
│       └── reference/        # mcp-tools.mdx (auto-gen), rest-api.mdx,
│                             # error-codes.mdx
├── scripts/
│   └── sync-mcp-tools.mjs    # fetch docs/mcp-tools.json dari repo
│                             # meldframe (raw GitHub) → src/data/tools.json
│                             # + generate reference/mcp-tools.mdx
└── .github/workflows/        # ci.yml: build + link check; deploy via CF Pages
```

## 4. Landing copy (FINAL)

- Eyebrow: "Agent-first design canvas"
- **H1**: "Design that stays code. Agents that stay audited."
- **Subhead**: "Meldframe is an agent-first design canvas: your agent designs,
  you keep the ground truth — atomic, reversible, audited edits, with design
  tokens that render live and export as CSS variables."
- CTA primer: "Connect your agent" → /docs/quickstart/claude-code/
- CTA sekunder: "View on GitHub"
- Features (4 cards, verb-led):
  1. "Tokens that render" — OKLCH values visible on canvas, export as CSS
     variables, two-way sync
  2. "Writes you can audit" — atomic batches, lanes, runs, revert, checkpoints
  3. "One Command pipeline" — UI, WebSocket, MCP, undo: one write path
  4. "MCP-native" — 13 contract tools, annotations, Gatehouse OAuth
- MCP section: connect snippet (dari docs onboarding #255) + tabel 13 tools
  (dari src/data/tools.json, monospace numerals).
- Early access strip (TANPA pricing).
- Footer: GitHub · Docs · Changelog · Roadmap (publik).

## 5. Docs structure (Starlight)

- Welcome: hero screenshot + pintu per intent (quickstart / API / konsep).
- Quickstart: Claude Code 2 menit (isi #255), Codex/Cursor, curl+REST.
- Concepts: One Command pipeline; tokens & variables; batches/lanes/runs;
  capture relay; auth & Gatehouse (E2.2).
- Guides: import tokens.css → variables → export HTML+CSS two-way (#254),
  capture, make_variant.
- Reference: MCP tools (auto-gen), REST API, error codes (repo sudah punya
  docs/error-codes.md).
- Sumber = repo docs (docs-as-code). `scripts/sync-mcp-tools.mjs` menjaga
  reference tetap sinkron; konten konsep manual, jangan double-source.

## 6. Design & motion rules (WAJIB: load skill Emil — sudah terinstall)

Load sebelum build: `emil-design-eng`, `animate`, `choreograph`.
Sebelum PR: `review-animations` (default: flag), `break-ui`, `fix-layout-shift`,
`mobile-native`, `interrupt-ui`.
Rule keras: enter = ease-out (bukan ease-in); semi-transparent shadow > solid
border; semua transisi interruptible; jangan animasi keyboard action; tooltip
tanpa delay berlebihan.
Visual: dark-first (IDE aesthetic), satu accent color, monospace numerals,
serif display opsional. Konsisten dengan editor Rune (Meldframe UI).

## 7. SEO checklist

- Static output + @astrojs/sitemap + robots.txt
- Meta title/description per halaman (unik), canonical, OG + Twitter card
  (og image 1200×630 di /public/og/)
- JSON-LD SoftwareApplication pada landing
- Heading semantic (satu H1 per halaman), alt text semua gambar
- Konten nyata di HTML (bukan client-render) — Astro static menjamin
- LCP < 2.5s, CLS < 0.1, font self-host subset, hero image optimized

## 8. QA gates sebelum PR merge

1. `break-ui`: headline panjang, nama 1 huruf, angka besar, empty state.
2. `fix-layout-shift`: video sebelum/sesudah tiap fix.
3. `mobile-native`: cek 375px (sticky hover, 100vh, input zoom, safe area).
4. Screenshot Playwright desktop+mobile per section sebagai artefak PR.
5. Lighthouse: LCP < 2.5s, CLS < 0.1, SEO ≥ 95.
6. Link validator: semua link internal & ke repo valid.

## 9. Eksekusi (saat owner gas)

- 1 omp glm-5.4, serial, brief file ini passing penuh.
- Urutan PR: (1) scaffold Astro+Starlight+deploy pipeline, (2) docs skeleton +
  quickstart, (3) landing sections, (4) motion polish + QA fixes.
- 1 issue = 1 branch = 1 PR (issue kecil terkait boleh 1 PR, ≤15 file).
- Approval owner per PR. CI hijau + body standard dulu.
- No AI attribution (commit/body/footer). PR body house style:
  What/Why/Changes/Testing.
- Meldframe repo tidak tersentuh — repo terpisah.
