import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const pathOf = (rel: string) =>
  new URL(rel, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

test('F3B archives superseded legacy JPEGs out of public/assets/ into assets-src/legacy-stitch/', () => {
  for (const name of [
    'gateway_collective.jpg',
    'trophy_legacy.jpg',
    'shield-framebreaker.jpg',
  ]) {
    assert.equal(
      existsSync(pathOf(`../public/assets/${name}`)),
      false,
      `${name} should no longer reside in public/assets/`
    );
    assert.equal(
      existsSync(pathOf(`../assets-src/legacy-stitch/${name}`)),
      true,
      `${name} must be preserved in assets-src/legacy-stitch/`
    );
  }

  const gwProto = read('../assets-src/gateway/prototype/GatewayPrototypeStage.tsx');
  assert.ok(gwProto.includes('/assets-src/legacy-stitch/gateway_collective.jpg'));
  assert.equal(gwProto.includes('/assets/gateway_collective.jpg'), false);

  const trophyProto = read('../assets-src/trophy/prototype/TrophyPrototypeApp.tsx');
  assert.ok(trophyProto.includes('/assets-src/legacy-stitch/trophy_legacy.jpg'));
  assert.equal(trophyProto.includes('/assets/trophy_legacy.jpg'), false);
});

test('F3B keeps all active production image assets and shader masks intact', () => {
  for (const rel of [
    'coders-hub-logo.png',
    'shield/developer-core-poster.png',
    'trophy/trophy-sculpture.png',
    'trophy/masks-normals.png',
    'trophy/masks-orbs.png',
    'trophy/masks-zone.png',
    'gateway/gateway-poster.png',
    'gateway/layer-a-armour.png',
    'gateway/layer-b-emerald.png',
    'gateway/layer-c-tunnel.png',
    'gateway/layer-d-void.png',
    'gateway/layer-h-ground.png',
    'gateway/masks-efg.png',
  ]) {
    assert.equal(
      existsSync(pathOf(`../public/assets/${rel}`)),
      true,
      `Active runtime asset missing: public/assets/${rel}`
    );
  }
});

test('F3B disables avoidable R3F scroll-resize listener and keeps adaptive DPR intact', () => {
  const frame = read('../src/components/visualizations/shared/SharedCanvasFrame.tsx');
  assert.ok(frame.includes('resize={{ scroll: false, debounce: { resize: 0, scroll: 50 } }}'));
  assert.ok(frame.includes('getAdaptiveDpr()'));
});

test('F3B confirms valid SPA rewrite configuration in vercel.json', () => {
  const cfg = JSON.parse(read('../vercel.json')) as {
    rewrites?: Array<{ source: string; destination: string }>;
  };
  assert.ok(
    cfg.rewrites?.some(
      (r) =>
        (r.source === '/(.*)' || r.source === '/((?!assets/).*)') &&
        r.destination === '/index.html'
    ),
    'SPA rewrite fallback to /index.html must remain configured'
  );
});
