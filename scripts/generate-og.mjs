#!/usr/bin/env bun
// Renders the static Open Graph image (1200×630) with headless Chrome over the
// DevTools protocol, so the output is exactly the viewport. Colors and swatch
// values are read from src/styles/tokens.css, so the image cannot drift from
// the site. Requires Chrome or Chromium on PATH (or CHROME_BIN).
// NOTE: after regenerating, quantize the PNG to 256 colours (e.g. PIL quantize
// with FLOYDSTEINBERG) — keeps the committed asset ~74KB instead of ~200KB.
//
// Usage: bun run og

import { spawn, spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hexToOklch } from '../src/lib/color.ts';
import { token } from '../src/lib/tokens.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public/og/default.png');
const SIZE = { width: 1200, height: 630 };
const SWATCHES = ['--brand-accent', '--brand-ok', '--brand-warn', '--brand-ink'];

const chrome =
  process.env.CHROME_BIN ??
  spawnSync('sh', [
    '-c',
    'command -v google-chrome || command -v chromium || command -v chromium-browser',
  ])
    .stdout.toString()
    .trim();

if (!chrome) {
  console.error('[og] Chrome or Chromium not found. Set CHROME_BIN.');
  process.exit(1);
}

const font = (family) => `file://${path.join(ROOT, 'public/fonts', family)}`;
const swatches = SWATCHES.map((name) => {
  const value = token(name);
  const oklch = hexToOklch(value);
  if (!oklch) throw new Error(`Token ${name} is not a 6-digit hex colour`);
  return `<div class="swatch">
    <span class="chip" style="background:${value}"></span>
    <span><span class="name">var(${name})</span><span class="value">${oklch}</span></span>
  </div>`;
}).join('');

const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
@font-face { font-family: 'Inter'; src: url('${font('inter-latin.woff2')}'); font-weight: 100 900; }
@font-face { font-family: 'JetBrains Mono'; src: url('${font('jetbrains-mono-latin.woff2')}'); font-weight: 100 800; }
html, body { margin: 0; width: ${SIZE.width}px; height: ${SIZE.height}px; overflow: hidden; }
body {
  box-sizing: border-box; padding: 48px 64px 52px;
  display: flex; flex-direction: column; justify-content: space-between;
  background: radial-gradient(64% 60% at 50% 0%, ${token('--brand-accent-soft')} 0%, ${token('--brand-bg')} 100%), ${token('--brand-bg')};
  color: ${token('--brand-ink')}; font-family: 'Inter', system-ui, sans-serif;
}
.row { display: flex; align-items: center; justify-content: space-between; }
.brand { display: flex; align-items: center; gap: 14px; font-size: 24px; font-weight: 600; letter-spacing: -0.01em; }
.mark { position: relative; width: 40px; height: 40px; border-radius: 9px; background: ${token('--brand-panel')}; border: 1px solid ${token('--brand-accent')}; }
.mark::before { content: ''; position: absolute; left: 8px; top: 9px; width: 11px; height: 22px; border-radius: 3px; background: ${token('--brand-accent')}; }
.mark::after { content: ''; position: absolute; left: 22px; top: 9px; width: 11px; height: 9px; border-radius: 3px; background: ${token('--brand-ok')}; box-shadow: 0 12px 0 ${token('--brand-ink')}; }
.url { font: 500 18px 'JetBrains Mono'; color: ${token('--brand-ink-muted')}; }
.eyebrow { margin: 0 0 18px; font: 500 16px 'JetBrains Mono'; letter-spacing: 0.12em; text-transform: uppercase; color: ${token('--brand-accent-strong')}; }
h1 { margin: 0; max-width: 900px; font-size: 62px; line-height: 1.08; font-weight: 600; letter-spacing: -0.03em; }
h1 span { color: ${token('--brand-accent-strong')}; }
.sub { margin: 22px 0 0; max-width: 760px; font-size: 22px; line-height: 1.5; color: ${token('--brand-ink-secondary')}; }
.swatches { display: flex; gap: 12px; margin-top: 32px; }
.swatch { display: flex; align-items: center; gap: 12px; padding: 8px 14px; border: 1px solid ${token('--brand-border-default')}; border-radius: 8px; background: ${token('--brand-elevated')}; }
.chip { width: 24px; height: 24px; border-radius: 5px; }
.swatch > span:last-child { display: flex; flex-direction: column; line-height: 1.3; }
.name { font-size: 14px; font-weight: 500; color: ${token('--brand-ink')}; }
.value { font: 400 13px 'JetBrains Mono'; color: ${token('--brand-ink-muted')}; white-space: nowrap; }
</style>
</head>
<body>
  <div class="row">
    <div class="brand"><span class="mark"></span>Meldframe</div>
    <div class="url">meldframe.dev</div>
  </div>
  <div>
    <p class="eyebrow">Agent-first design canvas</p>
    <h1>Design that stays code.<br />Agents that stay <span>audited.</span></h1>
    <p class="sub">Atomic, reversible, audited edits, with design tokens that render live and export as CSS variables.</p>
    <div class="swatches">${swatches}</div>
  </div>
</body>
</html>`;

const withTimeout = (promise, ms, message) =>
  Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(message)), ms)),
  ]);

/** Minimal DevTools protocol client over the WebSocket Bun provides. */
function connect(endpoint) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(endpoint);
    const pending = new Map();
    const waiters = new Map();
    let nextId = 1;

    socket.addEventListener('open', () =>
      resolve({
        send(method, params = {}, sessionId) {
          const id = nextId++;
          socket.send(JSON.stringify({ id, method, params, sessionId }));
          return new Promise((res, rej) => pending.set(id, { res, rej }));
        },
        once(method) {
          return new Promise((res) => waiters.set(method, res));
        },
        close: () => socket.close(),
      })
    );
    socket.addEventListener('error', reject);
    socket.addEventListener('message', ({ data }) => {
      const message = JSON.parse(data);
      if (message.id) {
        const entry = pending.get(message.id);
        pending.delete(message.id);
        if (message.error) entry.rej(new Error(message.error.message));
        else entry.res(message.result);
      } else if (waiters.has(message.method)) {
        waiters.get(message.method)(message.params);
        waiters.delete(message.method);
      }
    });
  });
}

const profile = await mkdtemp(path.join(tmpdir(), 'meldframe-og-'));
const page = path.join(profile, 'og.html');
await writeFile(page, html, 'utf8');
await mkdir(path.dirname(OUT), { recursive: true });

const browser = spawn(
  chrome,
  [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--hide-scrollbars',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    'about:blank',
  ],
  { stdio: ['ignore', 'ignore', 'pipe'] }
);

try {
  const endpoint = await new Promise((resolve, reject) => {
    let log = '';
    browser.stderr.on('data', (chunk) => {
      log += chunk;
      const match = /DevTools listening on (ws:\S+)/.exec(log);
      if (match) resolve(match[1]);
    });
    browser.on('exit', (code) => reject(new Error(`Chrome exited with code ${code}`)));
    setTimeout(() => reject(new Error(`Chrome did not open a DevTools endpoint: ${log}`)), 20_000);
  });

  const cdp = await connect(endpoint);
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
  await cdp.send(
    'Emulation.setDeviceMetricsOverride',
    { width: SIZE.width, height: SIZE.height, deviceScaleFactor: 1, mobile: false },
    sessionId
  );
  await cdp.send('Page.enable', {}, sessionId);
  const loaded = cdp.once('Page.loadEventFired');
  await cdp.send('Page.navigate', { url: `file://${page}` }, sessionId);
  await withTimeout(loaded, 20_000, 'The page did not load');
  await cdp.send(
    'Runtime.evaluate',
    { expression: 'document.fonts.ready.then(() => true)', awaitPromise: true },
    sessionId
  );
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' }, sessionId);
  await writeFile(OUT, Buffer.from(data, 'base64'));
  cdp.close();
  console.log(`[og] wrote ${path.relative(ROOT, OUT)} (${SIZE.width}×${SIZE.height})`);
} finally {
  browser.kill();
  await rm(profile, { recursive: true, force: true });
}
