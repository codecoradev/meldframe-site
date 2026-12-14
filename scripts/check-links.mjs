#!/usr/bin/env node
// Checks the built site in dist/: every internal link, asset reference and
// fragment must resolve to a file in dist/ (and, for fragments, to an id in it).
// External links are not fetched. No dependencies.
//
// Usage: bun run check:links   (after bun run build)

import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const DIST = path.resolve('dist');
const ORIGIN = 'https://meldframe.dev';
const ATTR = /\b(?:href|src)="([^"]*)"/g;
const SRCSET = /\bsrcset="([^"]*)"/g;
const ID = /\sid="([^"]*)"/g;

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const full = path.join(dir, entry.name);
      return entry.isDirectory() ? walk(full) : [full];
    })
  );
  return files.flat();
}

const exists = async (file) =>
  stat(file).then(
    (s) => s.isFile(),
    () => false
  );

/** The public URL of a built file: `/docs/x/` for `docs/x/index.html`. */
function pageUrl(file) {
  const relative = path.relative(DIST, file).split(path.sep).join('/');
  return relative.endsWith('index.html')
    ? `/${relative.slice(0, -'index.html'.length)}`
    : `/${relative}`;
}

async function fileForUrl(url) {
  const pathname = decodeURIComponent(url.pathname);
  const exact = path.join(DIST, pathname);
  if (pathname.endsWith('/'))
    return (await exists(path.join(exact, 'index.html'))) ? path.join(exact, 'index.html') : null;
  if (await exists(exact)) return exact;
  const pretty = path.join(exact, 'index.html');
  return (await exists(pretty)) ? pretty : null;
}

const ids = new Map();
async function hasId(file, id) {
  if (!ids.has(file)) {
    const html = await readFile(file, 'utf8');
    ids.set(file, new Set([...html.matchAll(ID)].map((match) => match[1])));
  }
  return ids.get(file).has(id);
}

/** Resolves one attribute value. Returns null for external or non-http links. */
async function checkReference(raw, source) {
  const value = raw.replace(/&amp;/g, '&');
  if (!value || value.startsWith('//')) return null;
  if (/^(?:mailto|tel|data|javascript|blob):/i.test(value)) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value) && !value.startsWith(ORIGIN)) return null;

  const url = new URL(value, `${ORIGIN}${pageUrl(source)}`);
  if (url.origin !== ORIGIN) return null;

  const target = await fileForUrl(url);
  if (!target) return { ok: false, reason: 'missing file' };
  const fragment = decodeURIComponent(url.hash.slice(1));
  if (fragment && target.endsWith('.html') && !(await hasId(target, fragment))) {
    return { ok: false, reason: `no id "${fragment}" in ${path.relative(DIST, target)}` };
  }
  return { ok: true };
}

async function main() {
  const files = await walk(DIST);
  const pages = files.filter((file) => file.endsWith('.html'));
  const broken = [];
  let checked = 0;

  for (const page of pages) {
    const html = await readFile(page, 'utf8');
    const references = [
      ...[...html.matchAll(ATTR)].map((match) => match[1]),
      ...[...html.matchAll(SRCSET)].flatMap((match) =>
        match[1].split(',').map((candidate) => candidate.trim().split(/\s+/)[0])
      ),
    ];
    for (const reference of references) {
      const result = await checkReference(reference, page);
      if (result === null) continue;
      checked += 1;
      if (!result.ok) broken.push(`${path.relative(DIST, page)} → ${reference} (${result.reason})`);
    }
  }

  // The sitemap and robots.txt must point at pages that exist.
  const sitemap = files.find((file) => file.endsWith('sitemap-0.xml'));
  if (!sitemap) {
    broken.push('sitemap-0.xml is missing from dist/');
  } else {
    for (const [, loc] of (await readFile(sitemap, 'utf8')).matchAll(/<loc>([^<]+)<\/loc>/g)) {
      const url = new URL(loc);
      checked += 1;
      if (url.origin === ORIGIN && !(await fileForUrl(url)))
        broken.push(`sitemap → ${loc} (missing file)`);
    }
  }
  const robots = files.find((file) => file.endsWith('robots.txt'));
  if (!robots) broken.push('robots.txt is missing from dist/');

  if (broken.length > 0) {
    console.error(`[check-links] ${broken.length} broken reference(s) of ${checked} checked:`);
    for (const entry of broken) console.error(`  ${entry}`);
    process.exit(1);
  }
  console.log(`[check-links] ${checked} internal references across ${pages.length} pages resolve.`);
}

main().catch((error) => {
  console.error(`[check-links] ${error.message}`);
  process.exit(1);
});
