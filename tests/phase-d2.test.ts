import assert from 'node:assert/strict';
import test from 'node:test';
import { createAmbientParticleField } from '../src/components/visualizations/shared/threeProcedural.ts';
import { getAdaptiveDpr, isWebGLAvailable } from '../src/components/visualizations/shared/webglCapabilities.ts';

test('shared WebGL capabilities return conservative bounds safely in non-DOM environments', () => {
  assert.equal(isWebGLAvailable(), false);
  const dpr = getAdaptiveDpr();
  assert.equal(dpr[0], 1);
  assert.ok(dpr[1] <= 1.75);
});

test('shared ambient particle generator emits bounded non-empty color and position buffers', () => {
  const { geometry, material } = createAmbientParticleField(32, 1.5, 1.1, 0.2);
  const pos = geometry.getAttribute('position');
  const col = geometry.getAttribute('color');
  assert.equal(pos.count, 32);
  assert.equal(col.count, 32);
  geometry.dispose();
  material.dispose();
});
