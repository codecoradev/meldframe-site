#!/usr/bin/env node
// Syncs the Meldframe MCP tool catalog into the site.
//
// Reads docs/mcp-tools.json from the codecoradev/meldframe repository and writes:
//   - src/data/tools.json                       (normalized catalog, consumed by components)
//   - src/content/docs/reference/mcp-tools.mdx  (Starlight reference page)
//
// Usage: bun run sync   (set MELDFRAME_MCP_TOOLS_URL to override the upstream file)

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const UPSTREAM_URL =
  process.env.MELDFRAME_MCP_TOOLS_URL ??
  'https://raw.githubusercontent.com/codecoradev/meldframe/main/docs/mcp-tools.json';
// `main` does not exist upstream yet (the default branch is `develop`); fall back to it.
const UPSTREAM_FALLBACK_URL =
  'https://raw.githubusercontent.com/codecoradev/meldframe/develop/docs/mcp-tools.json';

const DATA_OUT = path.join(ROOT, 'src/data/tools.json');
const MDX_OUT = path.join(ROOT, 'src/content/docs/reference/mcp-tools.mdx');
const TIERS = ['read', 'change', 'delete'];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** One attempt against `url`; a 404 is final (the file is not on that branch). */
async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    const error = new Error(`HTTP ${response.status} from ${url}`);
    error.notFound = response.status === 404;
    throw error;
  }
  return response.json();
}

/** Fetch with one retry on a network failure, then fall back to the develop branch. */
async function fetchCatalog() {
  for (const url of [UPSTREAM_URL, UPSTREAM_FALLBACK_URL]) {
    try {
      return { raw: await fetchJson(url), sourceUrl: url };
    } catch (error) {
      if (error.notFound) {
        console.warn(`[sync-mcp-tools] ${url} returned 404, trying the next source.`);
        continue;
      }
      console.warn(`[sync-mcp-tools] ${error.message}; retrying once.`);
      await sleep(1500);
      try {
        return { raw: await fetchJson(url), sourceUrl: url };
      } catch (retryError) {
        console.warn(`[sync-mcp-tools] retry failed: ${retryError.message}`);
      }
    }
  }
  throw new Error(
    'Could not fetch docs/mcp-tools.json from any upstream branch. ' +
      'Check the network or set MELDFRAME_MCP_TOOLS_URL. TODO(sync): re-run `bun run sync`.'
  );
}

/** Accept `{ batchLimit, tools: [...] }`, a bare tools array, or `{ tools: [...] }`. */
function normalizeCatalog(raw) {
  const list = Array.isArray(raw) ? raw : raw?.tools;
  if (!Array.isArray(list) || list.length === 0) {
    throw new Error('Unexpected upstream shape: no non-empty `tools` array.');
  }
  const tools = list.map((tool, index) => {
    if (typeof tool?.name !== 'string' || !tool.name) {
      throw new Error(`Unexpected upstream shape: tool #${index} has no name.`);
    }
    return {
      name: tool.name,
      tier: TIERS.includes(tool.tier) ? tool.tier : 'read',
      description: String(tool.description ?? '').trim(),
      inputSchema:
        tool.inputSchema && typeof tool.inputSchema === 'object'
          ? tool.inputSchema
          : { type: 'object', properties: {} },
    };
  });
  return { batchLimit: Number(raw?.batchLimit) || 100, tools };
}

/** MDX-safe text: a JS string expression, so `{`, `<` and `*` need no escaping. */
const mdxText = (text) => `{${JSON.stringify(text)}}`;

function renderMdx(catalog, sourceUrl) {
  const { batchLimit, tools } = catalog;
  const counts = TIERS.map((tier) => {
    const count = tools.filter((tool) => tool.tier === tier).length;
    return `${count} ${tier}`;
  }).join(', ');

  const sections = tools
    .map((tool) => {
      const required = tool.inputSchema.required ?? [];
      const params = Object.entries(tool.inputSchema.properties ?? {}).map(
        ([name, schema]) =>
          `- \`${name}\` (${schema.type ?? 'value'}${required.includes(name) ? ', required' : ''})`
      );
      return [
        `### ${tool.name}`,
        '',
        `**Tier:** \`${tool.tier}\``,
        '',
        mdxText(tool.description),
        '',
        params.length > 0 ? 'Parameters:' : 'Takes no parameters.',
        ...params,
      ].join('\n');
    })
    .join('\n\n');

  return `---
title: MCP tools reference
description: Contract reference for all ${tools.length} Meldframe MCP tools, with risk tiers, batch limits, and full tool text synced from upstream.
---

import ToolTable from '../../../components/react/ToolTable';

{/* Written by scripts/sync-mcp-tools.mjs from ${sourceUrl}. Do not edit by hand. */}

Meldframe serves **${tools.length} contract MCP tools** over streamable HTTP at \`/mcp\` (${counts}). One \`apply_commands\` call writes at most **${batchLimit} commands** as a single atomic batch.

Every tool carries a risk tier: \`read\`, \`change\` or \`delete\`. A credential decides which tiers a caller may reach, and a call above it is refused as \`forbidden\`.

<ToolTable client:load />

## Full tool text

${sections}
`;
}

async function main() {
  const { raw, sourceUrl } = await fetchCatalog();
  const catalog = normalizeCatalog(raw);

  await mkdir(path.dirname(DATA_OUT), { recursive: true });
  await mkdir(path.dirname(MDX_OUT), { recursive: true });
  await writeFile(DATA_OUT, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8');
  await writeFile(MDX_OUT, renderMdx(catalog, sourceUrl), 'utf8');

  console.log(
    `[sync-mcp-tools] wrote ${catalog.tools.length} tools (batchLimit ${catalog.batchLimit}) from ${sourceUrl}`
  );
}

main().catch((error) => {
  console.error(`[sync-mcp-tools] ${error.message}`);
  process.exit(1);
});
