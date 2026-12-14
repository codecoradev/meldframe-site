/// <reference types="astro/client" />
/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Discord invite URL; the footer shows a Discord link only when set. */
  readonly PUBLIC_DISCORD_URL?: string;
  /** HTTP endpoint that receives the early-access form (POST, `email` field). */
  readonly PUBLIC_EARLY_ACCESS_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
