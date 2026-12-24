import * as THREE from 'three';

/**
 * Exact symmetry-calibrated shield contours extracted directly from the
 * 1200x896 artwork (`assets-src/gateway/extract-gateway-assets.ps1`).
 */
export const GATEWAY_ART_W = 1200;
export const GATEWAY_ART_H = 896;
export const GATEWAY_ART_ASPECT = GATEWAY_ART_W / GATEWAY_ART_H;
export const GATEWAY_WORLD_W = 3.56;
export const GATEWAY_WORLD_H = GATEWAY_WORLD_W / GATEWAY_ART_ASPECT;

export const GATEWAY_3D_CAM_FOV = 38;
/** Tuned to match Original Reference & D3.3 optical scale (~97% frustum height) */
export const GATEWAY_3D_CAM_Z = 3.98;

/** Tuned horizontal (~8.2°) and vertical (~4.0°) camera parallax envelope */
export const GATEWAY_3D_MAX_CAM_X = 0.57;
export const GATEWAY_3D_MAX_CAM_Y = 0.28;

export const GATEWAY_3D_ENTRANCE_SEC = 2.08;

function buildSymPoly(leftXY: readonly number[]): Array<[number, number]> {
  const count = leftXY.length / 2;
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < count; i++) {
    pts.push([leftXY[i * 2]!, leftXY[i * 2 + 1]!]);
  }
  for (let i = count - 2; i >= 1; i--) {
    pts.push([1199 - leftXY[i * 2]!, leftXY[i * 2 + 1]!]);
  }
  return pts;
}

export function pxToWorld(px: number, py: number): [number, number] {
  return [
    (px / GATEWAY_ART_W - 0.5) * GATEWAY_WORLD_W,
    (0.5 - py / GATEWAY_ART_H) * GATEWAY_WORLD_H,
  ];
}

export const POLY_OUTER = buildSymPoly([
  599.5, 72, 311, 173, 302, 398, 333, 542, 496, 818, 599.5, 821,
]);
export const POLY_HOLE_A = buildSymPoly([
  599.5, 146, 374, 227, 371, 412, 408, 544, 454, 622, 599.5, 738,
]);
export const POLY_HOLE_B = buildSymPoly([
  599.5, 274, 454, 324, 454, 444, 486, 540, 520, 594, 599.5, 650,
]);
export const POLY_HOLE_C = buildSymPoly([
  599.5, 336, 506, 372, 506, 480, 534, 558, 599.5, 610,
]);
export const POLY_HOLE_D = buildSymPoly([
  599.5, 374, 534, 400, 534, 474, 556, 534, 599.5, 574,
]);

export function polyToShape(pts: Array<[number, number]>): THREE.Shape {
  const shape = new THREE.Shape();
  pts.forEach(([px, py], i) => {
    const [wx, wy] = pxToWorld(px, py);
    if (i === 0) shape.moveTo(wx, wy);
    else shape.lineTo(wx, wy);
  });
  shape.closePath();
  return shape;
}

export function polyToPath(pts: Array<[number, number]>): THREE.Path {
  const path = new THREE.Path();
  pts.forEach(([px, py], i) => {
    const [wx, wy] = pxToWorld(px, py);
    if (i === 0) path.moveTo(wx, wy);
    else path.lineTo(wx, wy);
  });
  path.closePath();
  return path;
}

/**
 * Projects planar artwork UVs onto front/back faces of an extruded shield ring
 * so the original brushed-titanium and emerald artwork maps pixel-for-pixel at
 * rest while real 3D bevels and inner sidewalls carry the sidewall shader.
 */
export function buildShieldRingGeometry(
  outerPts: Array<[number, number]>,
  holePts: Array<[number, number]>,
  depth: number,
  bevelThickness: number,
  bevelSize: number,
  bevelSegments: number
): THREE.ExtrudeGeometry {
  const shape = polyToShape(outerPts);
  shape.holes.push(polyToPath(holePts));

  const bevelEnabled = bevelThickness > 0 && bevelSize > 0;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled,
    bevelThickness,
    bevelSize,
    bevelSegments,
    curveSegments: 1,
  });

  // Shift so front cap aligns at z = 0 and depth recedes cleanly into -Z.
  geo.translate(0, 0, -depth);

  // Project front/back artwork UVs (group 0) using exact world bounds
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const uv = geo.getAttribute('uv') as THREE.BufferAttribute;
  const group0 = geo.groups[0];
  if (group0) {
    for (let i = group0.start; i < group0.start + group0.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const u = x / GATEWAY_WORLD_W + 0.5;
      const v = y / GATEWAY_WORLD_H + 0.5;
      uv.setXY(i, u, v);
    }
    uv.needsUpdate = true;
  }

  geo.computeVertexNormals();
  return geo;
}

export function buildVoidShapeGeometry(
  contourPts: Array<[number, number]> = POLY_HOLE_B
): THREE.ShapeGeometry {
  const shape = polyToShape(contourPts);
  const geo = new THREE.ShapeGeometry(shape);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const uv = geo.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(
      i,
      pos.getX(i) / GATEWAY_WORLD_W + 0.5,
      pos.getY(i) / GATEWAY_WORLD_H + 0.5
    );
  }
  uv.needsUpdate = true;
  return geo;
}

export function buildOrbitFilamentGeometry(
  rx: number,
  ry: number,
  rotZ: number,
  tiltX: number,
  centerY: number,
  tubeRadius: number
): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  const segs = 96;
  const cosZ = Math.cos(rotZ);
  const sinZ = Math.sin(rotZ);
  const cosT = Math.cos(tiltX);
  const sinT = Math.sin(tiltX);

  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const lx = Math.cos(a) * rx;
    const ly = Math.sin(a) * ry;
    const rx1 = lx * cosZ - ly * sinZ;
    const ry1 = lx * sinZ + ly * cosZ;
    const rz1 = ry1 * sinT;
    const ry2 = ry1 * cosT;
    pts.push(new THREE.Vector3(rx1, ry2 + centerY, rz1 - 0.16));
  }

  const curve = new THREE.CatmullRomCurve3(pts, true);
  return new THREE.TubeGeometry(curve, 128, tubeRadius, 6, true);
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export interface Gateway3DEntrance {
  ground: number;
  cyanSweep: number;
  emeraldArch: number;
  tunnelCascade: number;
  particleSurge: number;
  specSweep: number;
  settled: boolean;
}

export function computeGateway3DEntrance(elapsedSec: number): Gateway3DEntrance {
  const t = Math.max(0, elapsedSec);
  // 0.00-0.35s ground & silhouette
  const ground = smoothstep(0.0, 0.35, t);
  // 0.15-0.75s cyan perimeter wave
  const cyanSweep = smoothstep(0.15, 0.75, t);
  // 0.35-1.10s primary emerald archway
  const emeraldArch = smoothstep(0.35, 0.78, t) * (1 - 0.65 * smoothstep(0.88, 1.45, t));
  // 0.60-1.50s inward recessed frame cascade
  const tunnelCascade = smoothstep(0.6, 1.05, t) * (1 - 0.65 * smoothstep(1.12, 1.72, t));
  // 0.90-1.80s particles accelerating into vanishing point
  const particleSurge = 0.45 + 0.55 * smoothstep(0.9, 1.7, t);
  // 1.40-2.10s directional brushed-titanium specular finish
  const specSweep = smoothstep(1.4, 2.08, t);

  return {
    ground,
    cyanSweep,
    emeraldArch,
    tunnelCascade,
    particleSurge,
    specSweep,
    settled: t >= GATEWAY_3D_ENTRANCE_SEC,
  };
}
