import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildOrbitFilamentGeometry,
  buildShieldRingGeometry,
  clampUnit,
  computeGatewayEntrance,
  computeParallaxTarget,
  dampFactor,
  GATEWAY_ART_ASPECT,
  GATEWAY_CAM_Z,
  GATEWAY_ENTRANCE_SEC,
  GATEWAY_MAX_CAM_X,
  GATEWAY_MAX_CAM_Y,
  POLY_HOLE_A,
  POLY_OUTER,
} from '../src/components/visualizations/gateway/gatewayGeometry.ts';

test('parallax helper clamps extreme cursor input inside approved ~8.15° / ~4.02° envelope', () => {
  assert.equal(clampUnit(2.5), 1);
  assert.equal(clampUnit(-4.0), -1);
  assert.equal(clampUnit(Number.NaN), 0);

  const maxCorner = computeParallaxTarget(5, -5, true, 0);
  assert.equal(maxCorner.camX, GATEWAY_MAX_CAM_X);
  assert.equal(maxCorner.camY, -GATEWAY_MAX_CAM_Y);

  const yawDeg = (Math.atan2(GATEWAY_MAX_CAM_X, GATEWAY_CAM_Z) * 180) / Math.PI;
  const pitchDeg = (Math.atan2(GATEWAY_MAX_CAM_Y, GATEWAY_CAM_Z) * 180) / Math.PI;
  assert.ok(yawDeg >= 7.8 && yawDeg <= 8.4, `Expected yaw ~8.1°, got ${yawDeg}`);
  assert.ok(pitchDeg >= 3.8 && pitchDeg <= 4.3, `Expected pitch ~4.0°, got ${pitchDeg}`);

  const idleDrift = computeParallaxTarget(0.8, 0.8, false, 1.2);
  assert.ok(Math.abs(idleDrift.camX) <= 0.12);
  assert.ok(Math.abs(idleDrift.camY) <= 0.06);
});

test('ceremonial gateway entrance choreography spans 1.8–2.3s with rich frame-0 baseline', () => {
  assert.ok(GATEWAY_ENTRANCE_SEC >= 1.8 && GATEWAY_ENTRANCE_SEC <= 2.3);

  const t0 = computeGatewayEntrance(0);
  assert.ok(t0.floor >= 0.7 && t0.particleSurge >= 0.55);
  assert.equal(t0.isSettled, false);

  const tMid = computeGatewayEntrance(1.0);
  assert.ok(tMid.armorSweep > 0.9);
  assert.ok(tMid.emeraldArch > 0.5);
  assert.ok(tMid.cyanSweep > 0.7);
  assert.equal(tMid.isSettled, false);

  const tEnd = computeGatewayEntrance(GATEWAY_ENTRANCE_SEC + 0.05);
  assert.equal(tEnd.floor, 1);
  assert.equal(tEnd.armorSweep, 1);
  assert.equal(tEnd.cyanSweep, 1);
  assert.equal(tEnd.particleSurge, 1);
  assert.equal(tEnd.filamentSweep, 0);
  assert.equal(tEnd.isSettled, true);
});

test('extruded shield ring and orbital filament geometries construct cleanly', () => {
  const ring = buildShieldRingGeometry(POLY_OUTER, POLY_HOLE_A, 0.26, 0.032, 0.016, 2);
  assert.ok(ring.attributes.position.count > 0);
  assert.ok(ring.groups.length >= 2);
  ring.dispose();

  const orbit = buildOrbitFilamentGeometry(1.42, 0.64, -0.32, 0.42, 0.02, 0.0044);
  assert.ok(orbit.attributes.position.count > 0);
  orbit.dispose();

  assert.ok(GATEWAY_ART_ASPECT > 1.3 && GATEWAY_ART_ASPECT < 1.35);
  assert.ok(dampFactor(5.4, 0.016) > 0 && dampFactor(5.4, 0.016) < 1);
});
