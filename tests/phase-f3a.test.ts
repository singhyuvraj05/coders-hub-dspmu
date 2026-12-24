import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');

function walkTs(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkTs(full));
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

test('F3A constrains WebGL canvas inside its responsive host during rapid resize shrink', () => {
  const shell = read('../src/components/visualizations/shared/SpatialStageShell.tsx');
  assert.ok(shell.includes('spatial-canvas-host absolute inset-0 z-10 overflow-hidden'));

  const css = read('../src/styles/surfaces.css');
  assert.ok(css.includes('.spatial-canvas-host canvas'));
  assert.ok(css.includes('max-width: 100%;'));
  assert.ok(css.includes('max-height: 100%;'));
});

test('F3A preserves zoomable viewport meta and root-scoped poster preload', () => {
  const html = read('../index.html');
  assert.ok(html.includes('content="width=device-width, initial-scale=1.0"'));
  assert.equal(/maximum-scale|user-scalable\s*=\s*no/i.test(html), false);
  assert.ok(html.includes("window.location.pathname === '/'"));
  assert.equal(/<link[^>]*developer-core-poster\.png/.test(html), false);
});

test('F3A confirms zero application-owned THREE.Clock usages in src/', () => {
  const srcDir = path.resolve(new URL('../src', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
  const files = walkTs(srcDir);
  for (const file of files) {
    const content = readFileSync(file, 'utf8');
    assert.equal(
      /THREE\.Clock|\bnew\s+(?:\w+\.)?Clock\b|\bstate\.clock\b/.test(content),
      false,
      `Unexpected Clock reference in ${file}`
    );
  }
});
