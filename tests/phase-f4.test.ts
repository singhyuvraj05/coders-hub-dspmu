import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const pathOf = (rel: string) =>
  new URL(rel, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

type HeaderRule = {
  source: string;
  headers: Array<{ key: string; value: string }>;
};

type VercelConfig = {
  $schema?: string;
  rewrites?: Array<{ source: string; destination: string }>;
  headers?: HeaderRule[];
};

const collectFiles = (dir: string, root = dir): string[] => {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      results.push(...collectFiles(full, root));
    } else {
      results.push(full.slice(root.length).replace(/\\/g, '/'));
    }
  }
  return results;
};

test('F4 .gitignore covers local secrets, deployment metadata, caches, venvs, and diagnostics', () => {
  const lines = read('../.gitignore')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));

  for (const required of [
    'node_modules/',
    'dist/',
    '.env',
    '.env.*',
    '!.env.example',
    '.vercel/',
    '*.log',
    '*.tmp',
    '*.tsbuildinfo',
    '.venv/',
    'venv/',
    '__pycache__/',
    '.playwright/',
    'browser_sandbox/',
    '*.har',
  ]) {
    assert.ok(lines.includes(required), `.gitignore missing required entry: ${required}`);
  }
  assert.equal(
    lines.some((entry) => entry === 'assets-src/' || entry === 'assets-src'),
    false,
    'assets-src/ must not be blindly ignored'
  );
});

test('F4 vercel.json scopes immutable caching strictly to hashed JS/CSS and excludes /assets/ from SPA rewrite', () => {
  const cfg = JSON.parse(read('../vercel.json')) as VercelConfig;
  assert.equal(cfg.$schema, 'https://openapi.vercel.sh/vercel.json');

  const spaRewrite = cfg.rewrites?.find((r) => r.destination === '/index.html');
  assert.ok(spaRewrite, 'Missing SPA rewrite to /index.html');
  assert.equal(spaRewrite.source, '/((?!assets/).*)');

  const rewriteRe = new RegExp(`^${spaRewrite.source}$`);
  for (const route of [
    '/',
    '/about',
    '/events',
    '/projects',
    '/team',
    '/achievements',
    '/gallery',
    '/join',
    '/unknown-route',
  ]) {
    assert.ok(rewriteRe.test(route), `SPA rewrite failed to match route: ${route}`);
  }
  for (const assetPath of [
    '/assets/missing.png',
    '/assets/gateway/missing.png',
    '/assets/old-chunk-00000000.js',
  ]) {
    assert.equal(
      rewriteRe.test(assetPath),
      false,
      `SPA rewrite must not swallow missing asset path: ${assetPath}`
    );
  }

  const headers = cfg.headers ?? [];
  const headerFor = (source: string) =>
    headers
      .find((rule) => rule.source === source)
      ?.headers.find((h) => h.key.toLowerCase() === 'cache-control')?.value;

  assert.equal(headerFor('/'), 'public, max-age=0, must-revalidate');
  assert.equal(headerFor('/index.html'), 'public, max-age=0, must-revalidate');
  assert.equal(headerFor('/assets/(.*)'), 'public, max-age=3600, must-revalidate');
  assert.equal(headerFor('/assets/(.*)\\.(js|css)'), 'public, max-age=31536000, immutable');

  // Ensure the immutable rule appears after the /assets/(.*) fallback rule so it overrides it.
  const fallbackIdx = headers.findIndex((rule) => rule.source === '/assets/(.*)');
  const immutableIdx = headers.findIndex((rule) => rule.source === '/assets/(.*)\\.(js|css)');
  assert.ok(fallbackIdx >= 0 && immutableIdx > fallbackIdx);

  // Verify against actual built assets in dist/assets/.
  const distAssetsDir = pathOf('../dist/assets');
  const distAssets = collectFiles(distAssetsDir).map((rel) => `/assets${rel}`);
  const immutableRe = new RegExp(`^${headers[immutableIdx]!.source}$`);
  for (const asset of distAssets) {
    if (/\.(js|css)$/.test(asset)) {
      assert.ok(immutableRe.test(asset), `Hashed bundle missed immutable rule: ${asset}`);
      assert.match(
        asset,
        /^\/assets\/[^/]+-[A-Za-z0-9_-]{8}\.(js|css)$/,
        `Non-hashed JS/CSS detected in /assets/: ${asset}`
      );
    } else {
      assert.equal(
        immutableRe.test(asset),
        false,
        `Unhashed static asset must not match immutable rule: ${asset}`
      );
    }
  }
});

test('F4 index.html preserves future Phase H SEO (no permanent noindex meta tag)', () => {
  const html = read('../index.html');
  assert.equal(
    /name=["']robots["'][^>]*noindex/i.test(html),
    false,
    'index.html must not hardcode a permanent noindex directive'
  );
  assert.ok(html.includes('href="/assets/coders-hub-logo.png"'));
});
