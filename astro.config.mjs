import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://meldframe.dev',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'Meldframe',
      description:
        'Documentation for Meldframe — an agent-first design canvas with live rendered tokens, atomic batches, and a contract MCP surface.',
      disable404Route: true,
      favicon: '/favicon.svg',
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/codecoradev/meldframe',
        },
      ],
      customCss: ['./src/styles/starlight.css'],
      head: [
        {
          tag: 'meta',
          attrs: {
            property: 'og:image',
            content: 'https://meldframe.dev/og/default.png',
          },
        },
        {
          tag: 'meta',
          attrs: { property: 'og:image:width', content: '1200' },
        },
        {
          tag: 'meta',
          attrs: { property: 'og:image:height', content: '630' },
        },
        {
          tag: 'meta',
          attrs: {
            property: 'og:image:alt',
            content: 'Meldframe — Agent-first design canvas',
          },
        },
        {
          tag: 'meta',
          attrs: {
            name: 'twitter:image',
            content: 'https://meldframe.dev/og/default.png',
          },
        },
      ],
      sidebar: [
        { label: 'Welcome', slug: 'docs' },
        {
          label: 'Quickstart',
          items: [
            { label: 'Claude Code', slug: 'docs/quickstart/claude-code' },
            { label: 'Codex & Cursor', slug: 'docs/quickstart/codex-cursor' },
            { label: 'REST & curl', slug: 'docs/quickstart/rest' },
          ],
        },
        {
          label: 'Concepts',
          items: [
            {
              label: 'One Command pipeline',
              slug: 'docs/concepts/one-command-pipeline',
            },
            { label: 'Tokens & variables', slug: 'docs/concepts/tokens' },
            { label: 'Batches, lanes & runs', slug: 'docs/concepts/batches' },
            { label: 'Capture relay', slug: 'docs/concepts/capture' },
            { label: 'Auth & Gatehouse', slug: 'docs/concepts/auth-gatehouse' },
          ],
        },
        {
          label: 'Guides',
          items: [
            { label: 'Import CSS tokens', slug: 'docs/guides/import-tokens' },
            { label: 'Two-way CSS export', slug: 'docs/guides/export-two-way' },
            { label: 'Make variants safely', slug: 'docs/guides/make-variant' },
          ],
        },
        {
          label: 'Reference',
          items: [
            { label: 'MCP tools', slug: 'docs/reference/mcp-tools' },
            { label: 'REST API', slug: 'docs/reference/rest-api' },
            { label: 'Error codes', slug: 'docs/reference/error-codes' },
          ],
        },
      ],
    }),
    react(),
    sitemap(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
