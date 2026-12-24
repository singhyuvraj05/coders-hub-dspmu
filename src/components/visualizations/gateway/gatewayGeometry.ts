import * as THREE from 'three';

/**
 * Symmetry-calibrated shield contours extracted directly from the approved
 * 1200x896 Digital Gateway reference artwork.
 */
export const GATEWAY_ART_W = 1200;
export const GATEWAY_ART_H = 896;
export const GATEWAY_ART_ASPECT = GATEWAY_ART_W / GATEWAY_ART_H;
export const GATEWAY_WORLD_W = 3.56;
export const GATEWAY_WORLD_H = GATEWAY_WORLD_W / GATEWAY_ART_ASPECT;

export const GATEWAY_CAM_FOV = 38;
export const GATEWAY_CAM_Z = 3.98;

/** Approved perspective envelope (~±8.15° horizontal yaw, ~±4.02° vertical pitch) */
export const GATEWAY_MAX_CAM_X = 0.57;
export const GATEWAY_MAX_CAM_Y = 0.28;

export const GATEWAY_ENTRANCE_SEC = 2.25;

export interface GatewayParallaxTarget {
  camX: number;
  camY: number;
  lookX: number;
  lookY: number;
}

export interface GatewayEntranceValues {
  /** 0.00–0.40s: Grounded floor reflection pulse over resting base */
  floor: number;
  /** 0.15–0.75s: Directional silver reflection sweep across outer titanium armor */
  armorSweep: number;
  /** 0.35–1.05s: Restrained cyan perimeter light trace establishing 3D contour */
  cyanSweep: number;
  /** 0.60–1.40s: Dominant emerald energy activation along Ring B threshold */
  emeraldArch: number;
  /** 0.90–1.70s: Metallic recessed tunnel wall reflection response */
  tunnelDepth: number;
  /** 0.90–1.70s: Inward funnel particle emergence (starts poised at 0.62) */
  particleSurge: number;
  /** 1.20–1.95s: Fine orbital highlight sweep along hairline filaments */
  filamentSweep: number;
  /** True once the 2.25s ceremonial entrance has settled into exhibition idle */
  isSettled: boolean;
}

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
 * Extrudes a beveled metallic shield ring aligned with its front cap at z = 0
 * and projects planar artwork UVs onto group 0 while sidewalls receive group 1.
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

  geo.translate(0, 0, -depth);

  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const uv = geo.getAttribute('uv') as THREE.BufferAttribute;
  const group0 = geo.groups[0];
  if (group0) {
    for (let i = group0.start; i < group0.start + group0.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      uv.setXY(i, x / GATEWAY_WORLD_W + 0.5, y / GATEWAY_WORLD_H + 0.5);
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

export function clampUnit(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(-1, Math.min(1, value));
}

export function dampFactor(speed: number, delta: number): number {
  return 1 - Math.exp(-speed * Math.min(delta, 0.05));
}

export function computeParallaxTarget(
  pointerX: number,
  pointerY: number,
  isInteracting: boolean,
  idleTimeSec: number
): GatewayParallaxTarget {
  const clampedX = clampUnit(pointerX);
  const clampedY = clampUnit(pointerY);

  const idleX = Math.sin(idleTimeSec * 0.48) * 0.11;
  const idleY = Math.cos(idleTimeSec * 0.37) * 0.052;

  const camX = isInteracting ? clampedX * GATEWAY_MAX_CAM_X : idleX;
  const camY = isInteracting ? clampedY * GATEWAY_MAX_CAM_Y : idleY;

  return {
    camX,
    camY,
    lookX: camX * 0.12,
    lookY: camY * 0.12 - 0.04,
  };
}

/**
 * Evaluates the 2.25s ceremonial Gateway activation choreography.
 * All layers start at full resting silhouette/material fidelity at t = 0
 * so the poster-to-WebGL handoff has zero dark flash or scale jump.
 */
export function computeGatewayEntrance(elapsedSec: number): GatewayEntranceValues {
  const t = Math.max(0, elapsedSec);

  const floor = 0.72 + 0.28 * smoothstep(0.0, 0.4, t);
  const armorSweep = smoothstep(0.15, 0.75, t);
  const cyanSweep = smoothstep(0.35, 1.05, t);
  const emeraldArch =
    smoothstep(0.6, 1.02, t) * (1 - 0.72 * smoothstep(1.06, 1.55, t));
  const tunnelDepth =
    smoothstep(0.9, 1.32, t) * (1 - 0.7 * smoothstep(1.36, 1.9, t));
  const particleSurge = 0.62 + 0.38 * smoothstep(0.9, 1.7, t);
  const filamentSweep =
    smoothstep(1.2, 1.58, t) * (1 - smoothstep(1.62, 1.95, t));

  return {
    floor,
    armorSweep,
    cyanSweep,
    emeraldArch,
    tunnelDepth,
    particleSurge,
    filamentSweep,
    isSettled: t >= GATEWAY_ENTRANCE_SEC,
  };
}
